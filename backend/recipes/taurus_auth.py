"""
Sign-in through Taurus Holdings.

ForkLog has no login of its own. The Taurus Holdings workspace hands the browser
its session token, the frontend sends it as "Authorization: Bearer <token>", and
this class checks it with the taurus-gateway's /api/auth/me. Only the admin role
gets in, and every request runs as one local Django user.
"""

import threading
import time

import requests
from django.conf import settings
from django.contrib.auth import get_user_model
from rest_framework import exceptions
from rest_framework.authentication import BaseAuthentication, get_authorization_header

CACHE_SECONDS = 60
_cache = {}
_cache_lock = threading.Lock()
_local_user_id = None


class GatewayUnavailable(exceptions.APIException):
    status_code = 503
    default_detail = 'gateway_unavailable'
    default_code = 'gateway_unavailable'


def gateway_user(token):
    """The gateway's user for a token ({username, role, permissions}), or None if the token is not valid."""
    now = time.monotonic()
    with _cache_lock:
        hit = _cache.get(token)
        if hit and hit[0] > now:
            return hit[1]
    try:
        res = requests.get(
            f"{settings.TAURUS_GATEWAY_URL.rstrip('/')}/api/auth/me",
            headers={'Authorization': f'Bearer {token}'},
            timeout=5,
        )
    except requests.RequestException as exc:
        raise GatewayUnavailable() from exc
    if res.status_code == 401:
        user = None
    elif res.ok:
        user = res.json()
    else:
        raise GatewayUnavailable()
    with _cache_lock:
        if len(_cache) > 100:
            _cache.clear()
        _cache[token] = (now + CACHE_SECONDS, user)
    return user


def local_user(gateway_username):
    """The one Django user that owns everything in ForkLog."""
    global _local_user_id
    User = get_user_model()
    if _local_user_id is not None:
        user = User.objects.filter(pk=_local_user_id).first()
        if user:
            return user
    wanted = settings.FORKLOG_USERNAME
    if wanted:
        user = User.objects.filter(username=wanted).first()
        if user is None:
            raise exceptions.APIException(f'No user named {wanted!r}: check FORKLOG_USERNAME in .env')
    else:
        users = list(User.objects.order_by('pk')[:2])
        if len(users) > 1:
            raise exceptions.APIException('More than one user in the database: set FORKLOG_USERNAME in .env')
        if users:
            user = users[0]
        else:
            user = User(username=gateway_username[:150])
            user.set_unusable_password()
            user.save()
    _local_user_id = user.pk
    return user


class TaurusGatewayAuthentication(BaseAuthentication):
    def authenticate(self, request):
        auth = get_authorization_header(request).split()
        if not auth or auth[0].lower() != b'bearer':
            return None
        if len(auth) != 2:
            raise exceptions.AuthenticationFailed('sign_in_required')
        token = auth[1].decode('latin-1')
        user = gateway_user(token)
        if not user:
            raise exceptions.AuthenticationFailed('sign_in_required')
        if user.get('role') != 'admin':
            raise exceptions.PermissionDenied('admin_only')
        return (local_user(user.get('username') or 'taurus'), user)

    def authenticate_header(self, request):
        return 'Bearer'
