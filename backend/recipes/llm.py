"""
Local model client for ForkLog's AI features.

Talks to an Ollama server over its HTTP chat API. Configure it with
OLLAMA_BASE_URL and OLLAMA_MODEL (see settings.py and the README).
"""

import requests
from django.conf import settings


class LLMError(Exception):
    """Raised when the local model can't be reached or returns an error."""


def _base_url():
    return (getattr(settings, 'OLLAMA_BASE_URL', '') or 'http://localhost:11434').rstrip('/')


def _model():
    return getattr(settings, 'OLLAMA_MODEL', '') or 'qwen2.5:7b'


def _content_text(content):
    """Flatten Anthropic-style content parts into one string."""
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        return ''.join(
            part.get('text', '') if isinstance(part, dict) else str(part)
            for part in content
        )
    return str(content or '')


def chat(messages, system=None, max_tokens=1024, json_output=False):
    """
    Send a chat to the local model and return its reply text.

    messages: list of {'role': 'user'|'assistant', 'content': str or list of text parts}.
    json_output: ask Ollama to constrain the reply to valid JSON.
    Raises LLMError when Ollama can't be reached or answers with an error.
    """
    payload_messages = []
    if system:
        payload_messages.append({'role': 'system', 'content': system})
    for m in messages:
        payload_messages.append({
            'role': m.get('role', 'user'),
            'content': _content_text(m.get('content', '')),
        })

    payload = {
        'model': _model(),
        'messages': payload_messages,
        'stream': False,
        'options': {
            'num_predict': max_tokens,
            'num_ctx': int(getattr(settings, 'OLLAMA_NUM_CTX', 32768) or 32768),
            'temperature': 0.2 if json_output else 0.7,
        },
    }
    if json_output:
        payload['format'] = 'json'

    url = f'{_base_url()}/api/chat'
    timeout = float(getattr(settings, 'OLLAMA_TIMEOUT', 300) or 300)
    try:
        resp = requests.post(url, json=payload, timeout=timeout)
    except requests.exceptions.ConnectionError:
        raise LLMError(f'Could not reach Ollama at {_base_url()}. Is it running?')
    except requests.exceptions.Timeout:
        raise LLMError(f'Ollama took longer than {int(timeout)} seconds to answer.')

    if resp.status_code != 200:
        try:
            detail = resp.json().get('error') or resp.text
        except ValueError:
            detail = resp.text
        if resp.status_code == 404 and 'not found' in str(detail).lower():
            raise LLMError(f'Ollama has no model "{_model()}". Run: ollama pull {_model()}')
        raise LLMError(f'Ollama error ({resp.status_code}): {detail}')

    try:
        data = resp.json()
    except ValueError:
        raise LLMError('Ollama returned a response that was not JSON.')
    return ((data.get('message') or {}).get('content') or '').strip()
