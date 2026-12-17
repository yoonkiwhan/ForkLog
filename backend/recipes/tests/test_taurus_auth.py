"""Sign-in through Taurus Holdings: who gets in, and which local user they become."""

from unittest import mock

import requests
from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from recipes import taurus_auth

GATEWAY_ANSWERS = {
    'admin-token': (200, {'username': 'john', 'role': 'admin'}),
    'viewer-token': (200, {'username': 'guest', 'role': 'viewer'}),
    'expired-token': (401, {}),
    'broken-token': (500, {}),
}


def fake_gateway(url, headers, timeout):
    token = headers['Authorization'].split(' ', 1)[1]
    status, body = GATEWAY_ANSWERS.get(token, (401, {}))
    res = mock.Mock(status_code=status, ok=200 <= status < 300)
    res.json.return_value = body
    return res


@override_settings(FORKLOG_USERNAME='')
class TaurusSignInTests(TestCase):
    def setUp(self):
        taurus_auth._cache.clear()
        taurus_auth._local_user_id = None
        patcher = mock.patch('recipes.taurus_auth.requests.get', side_effect=fake_gateway)
        self.gateway = patcher.start()
        self.addCleanup(patcher.stop)
        self.client = APIClient()

    def me(self, token=None):
        if token:
            self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        return self.client.get('/api/auth/me/')

    def test_no_token_asks_for_sign_in(self):
        self.assertEqual(self.me().status_code, 401)
        self.gateway.assert_not_called()

    def test_admin_gets_in_and_becomes_the_one_local_user(self):
        res = self.me('admin-token')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()['username'], 'john')
        self.assertEqual(get_user_model().objects.count(), 1)

    def test_admin_uses_the_existing_user_whatever_its_name(self):
        get_user_model().objects.create(username='old-name')
        res = self.me('admin-token')
        self.assertEqual(res.json()['username'], 'old-name')
        self.assertEqual(get_user_model().objects.count(), 1)

    def test_several_users_need_forklog_username(self):
        get_user_model().objects.create(username='a')
        get_user_model().objects.create(username='b')
        res = self.me('admin-token')
        self.assertEqual(res.status_code, 500)
        self.assertIn('FORKLOG_USERNAME', res.json()['detail'])

    def test_forklog_username_picks_the_user(self):
        get_user_model().objects.create(username='a')
        get_user_model().objects.create(username='b')
        with self.settings(FORKLOG_USERNAME='b'):
            res = self.me('admin-token')
        self.assertEqual(res.json()['username'], 'b')

    def test_signed_in_user_who_is_not_admin_is_kept_out(self):
        res = self.me('viewer-token')
        self.assertEqual(res.status_code, 403)
        self.assertEqual(res.json()['detail'], 'admin_only')

    def test_expired_token_asks_for_sign_in(self):
        self.assertEqual(self.me('expired-token').status_code, 401)

    def test_gateway_error_is_reported_as_unavailable(self):
        self.assertEqual(self.me('broken-token').status_code, 503)

    def test_gateway_down_is_reported_as_unavailable(self):
        self.gateway.side_effect = requests.ConnectionError('refused')
        self.assertEqual(self.me('admin-token').status_code, 503)

    def test_gateway_is_asked_once_per_token_per_minute(self):
        self.me('admin-token')
        self.me('admin-token')
        self.assertEqual(self.gateway.call_count, 1)
