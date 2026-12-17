"""The recipe API as the signed-in user sees it."""

from unittest import mock

from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from recipes import taurus_auth
from recipes.models import Recipe, RecipeVersion


@override_settings(FORKLOG_USERNAME='john')
class RecipeApiTests(TestCase):
    def setUp(self):
        taurus_auth._cache.clear()
        taurus_auth._local_user_id = None
        self.john = get_user_model().objects.create(username='john')
        self.other = get_user_model().objects.create(username='someone-else')
        patcher = mock.patch(
            'recipes.taurus_auth.gateway_user',
            return_value={'username': 'john', 'role': 'admin'},
        )
        patcher.start()
        self.addCleanup(patcher.stop)
        self.client = APIClient()
        self.client.credentials(HTTP_AUTHORIZATION='Bearer admin-token')

    def test_creating_a_recipe_saves_its_first_version(self):
        res = self.client.post(
            '/api/recipes/',
            {
                'metadata': {'title': 'Lentil soup'},
                'ingredients': [{'item': 'lentils', 'quantity': 1, 'unit': 'cup'}],
                'steps': [{'text': 'Boil'}],
            },
            format='json',
        )
        self.assertEqual(res.status_code, 201, res.content)
        recipe = Recipe.objects.get()
        self.assertEqual(recipe.name, 'Lentil soup')
        self.assertEqual(recipe.owner, self.john)
        version = RecipeVersion.objects.get()
        self.assertEqual(version.version_semver, '1.0.0')
        self.assertEqual(version.steps, [{'text': 'Boil'}])

    def test_list_shows_only_the_users_own_recipes(self):
        Recipe.objects.create(owner=self.john, name='Mine')
        Recipe.objects.create(owner=self.other, name='Theirs')
        res = self.client.get('/api/recipes/')
        self.assertEqual(res.status_code, 200)
        body = res.json()
        rows = body['results'] if isinstance(body, dict) else body
        self.assertEqual([r['name'] for r in rows], ['Mine'])
