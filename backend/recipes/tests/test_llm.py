"""The Ollama client: what it sends, and the errors it turns failures into."""

from unittest import mock

import requests
from django.test import SimpleTestCase, override_settings

from recipes.llm import LLMError, chat


def ollama_reply(status=200, body=None, text=''):
    res = mock.Mock(status_code=status, text=text)
    if body is None:
        res.json.side_effect = ValueError('not JSON')
    else:
        res.json.return_value = body
    return res


@override_settings(OLLAMA_BASE_URL='http://ollama.test:11434/', OLLAMA_MODEL='test-model')
class ChatTests(SimpleTestCase):
    def test_sends_system_and_flattened_messages(self):
        reply = ollama_reply(body={'message': {'content': '  Stir it.  '}})
        with mock.patch('recipes.llm.requests.post', return_value=reply) as post:
            text = chat(
                [{'role': 'user', 'content': [{'type': 'text', 'text': 'What '}, {'type': 'text', 'text': 'next?'}]}],
                system='You are a cooking guide.',
            )
        self.assertEqual(text, 'Stir it.')
        url = post.call_args.args[0]
        payload = post.call_args.kwargs['json']
        self.assertEqual(url, 'http://ollama.test:11434/api/chat')
        self.assertEqual(payload['model'], 'test-model')
        self.assertFalse(payload['stream'])
        self.assertEqual(payload['messages'][0], {'role': 'system', 'content': 'You are a cooking guide.'})
        self.assertEqual(payload['messages'][1], {'role': 'user', 'content': 'What next?'})
        self.assertNotIn('format', payload)

    def test_json_output_asks_ollama_for_json(self):
        reply = ollama_reply(body={'message': {'content': '{}'}})
        with mock.patch('recipes.llm.requests.post', return_value=reply) as post:
            chat([{'role': 'user', 'content': 'x'}], json_output=True)
        payload = post.call_args.kwargs['json']
        self.assertEqual(payload['format'], 'json')
        self.assertEqual(payload['options']['temperature'], 0.2)

    def test_ollama_not_running(self):
        with mock.patch('recipes.llm.requests.post', side_effect=requests.exceptions.ConnectionError()):
            with self.assertRaisesRegex(LLMError, 'Could not reach Ollama'):
                chat([{'role': 'user', 'content': 'x'}])

    def test_ollama_too_slow(self):
        with mock.patch('recipes.llm.requests.post', side_effect=requests.exceptions.Timeout()):
            with self.assertRaisesRegex(LLMError, 'took longer'):
                chat([{'role': 'user', 'content': 'x'}])

    def test_missing_model_says_how_to_pull_it(self):
        reply = ollama_reply(status=404, body={'error': 'model "test-model" not found'})
        with mock.patch('recipes.llm.requests.post', return_value=reply):
            with self.assertRaisesRegex(LLMError, 'ollama pull test-model'):
                chat([{'role': 'user', 'content': 'x'}])

    def test_other_errors_carry_ollamas_message(self):
        reply = ollama_reply(status=500, body=None, text='out of memory')
        with mock.patch('recipes.llm.requests.post', return_value=reply):
            with self.assertRaisesRegex(LLMError, r'Ollama error \(500\): out of memory'):
                chat([{'role': 'user', 'content': 'x'}])
