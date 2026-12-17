"""Small pure helpers in services.py."""

from django.test import SimpleTestCase

from recipes.services import (
    _normalize_import_result,
    _normalize_url_for_cache,
    _parse_recipe_response_text,
    bump_version,
    determine_version_bump,
)


class VersionTests(SimpleTestCase):
    def test_scaling_is_a_major_change(self):
        self.assertEqual(determine_version_bump('scale_recipe', 'ADD'), 'major')

    def test_adding_or_removing_is_a_minor_change(self):
        for intent in ('ADD', 'REMOVE', 'REPLACE', 'ADD_STEP', 'REMOVE_STEP', 'REORDER_STEPS'):
            self.assertEqual(determine_version_bump('modify', intent), 'minor', intent)

    def test_small_adjustments_are_a_patch(self):
        self.assertEqual(determine_version_bump('modify', 'ADJUST'), 'patch')

    def test_bump_version(self):
        self.assertEqual(bump_version('1.2.3', 'major'), '2.0.0')
        self.assertEqual(bump_version('1.2.3', 'minor'), '1.3.0')
        self.assertEqual(bump_version('1.2.3', 'patch'), '1.2.4')

    def test_bump_version_fills_in_short_or_missing_versions(self):
        self.assertEqual(bump_version('v1', 'patch'), '1.0.1')
        self.assertEqual(bump_version('', 'minor'), '1.1.0')
        self.assertEqual(bump_version(None, 'major'), '2.0.0')


class ImportHelperTests(SimpleTestCase):
    def test_same_page_gets_the_same_cache_key(self):
        a = _normalize_url_for_cache('HTTPS://Example.com/Recipes/Soup/#comments')
        b = _normalize_url_for_cache('  https://example.com/Recipes/Soup  ')
        self.assertEqual(a, 'https://example.com/Recipes/Soup')
        self.assertEqual(a, b)

    def test_query_string_is_kept_in_the_cache_key(self):
        self.assertEqual(
            _normalize_url_for_cache('https://example.com/r?id=4'),
            'https://example.com/r?id=4',
        )

    def test_blank_url_has_no_cache_key(self):
        self.assertEqual(_normalize_url_for_cache('   '), '')

    def test_model_reply_in_a_code_fence_is_parsed(self):
        text = '```json\n{"name": "Soup"}\n```'
        self.assertEqual(_parse_recipe_response_text(text), {'name': 'Soup'})

    def test_import_result_gets_a_name_and_title(self):
        result = _normalize_import_result({'metadata': {'title': 'Lentil soup'}, 'steps': ['Boil']})
        self.assertEqual(result['name'], 'Lentil soup')
        self.assertEqual(result['title'], 'Lentil soup')
        self.assertEqual(result['steps'], ['Boil'])
        self.assertEqual(result['ingredients'], [])

    def test_import_result_without_a_name_is_called_imported_recipe(self):
        result = _normalize_import_result({})
        self.assertEqual(result['name'], 'Imported Recipe')
        self.assertEqual(result['metadata']['title'], 'Imported Recipe')
