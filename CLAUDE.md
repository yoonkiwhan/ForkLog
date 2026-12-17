# ForkLog

Personal recipe app with an AI cooking guide, for one user (John). A Django REST
backend stores recipes, versions and meals in SQLite; a React frontend shows them;
a local Ollama model does recipe import, the cooking guide and voice commands.

## Layout

| Path | What it is |
|------|------------|
| `backend/forklog/` | Django settings and root URLs. The API lives under `/api/`. |
| `backend/recipes/models.py` | `Recipe`, `RecipeVersion` (each edit is a new version with a semver), `Meal` (one cooking session), `ParsedRecipeCache`. |
| `backend/recipes/views.py` | API views; `urls.py` lists the routes. |
| `backend/recipes/services.py` | AI features: import, cooking guide, voice commands, version bumps. |
| `backend/recipes/llm.py` | The only place that talks to Ollama. |
| `backend/recipes/taurus_auth.py` | Sign-in check and the one local user. |
| `backend/recipes/*_prompts.py` | Prompts for the model. |
| `schemas/recipe.json` | The recipe shape the model is asked to return. |
| `frontend/` | React + Vite on port 5174. Pages in `src/pages/`, all API calls in `src/api.js`, shared icons in `src/components/icons.jsx`. Cook mode's pieces are in `src/cook/`; the recipe page's and the recipe editor's are in `src/recipe/`. |

## Commands

```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 8010
python manage.py test recipes     # tests; no gateway, Ollama or network needed
cd frontend && npm test           # frontend tests for the pure .js helpers, with Node's own runner

cd frontend && npm install && npm run dev   # frontend on 5174
```

## Rules for changes

- **Sign-in:** there is no login here. `TaurusGatewayAuthentication` asks the Taurus gateway who a token belongs to, only lets the `admin` role in, and every request runs as one Django user (`FORKLOG_USERNAME`, or the only user). Don't add a login, registration or another auth backend.
- **AI calls:** go through `recipes.llm.chat`. Don't call Ollama or another model API from anywhere else. Ask for `json_output=True` when the reply is parsed as JSON.
- **Recipes are versioned:** a change to a recipe's content makes a new `RecipeVersion` with `bump_version`; don't edit an old version in place.
- **API calls in the frontend:** go through `frontend/src/api.js`, which adds the sign-in token. Never write `localhost:8010` into a page.
- **Heavy imports:** docling is large and slow to load, so it is imported inside the function that uses it. Keep it that way so the server and tests start quickly.
- **Secrets:** settings live in `backend/.env`. Never commit it or paste its values into code.
- **Views:** split a page into a data hook (`useCookSession.js`), pure helpers in a plain `.js` file with a `.test.js` beside it (`cookSession.js`), and small components that only draw. The page wires them together. Pure helpers import with the `.js` extension so Node can run their tests.
- **Tests:** backend tests go in `backend/recipes/tests/`. Use `SimpleTestCase` for code without the database and `TestCase` with `APIClient` for the API. Patch `recipes.taurus_auth.gateway_user` or `requests.get` instead of calling the gateway, and `recipes.llm.requests.post` instead of calling Ollama.

## Known rough spots

`RecipeDetail.jsx` (about 500 lines) and `RecipeEditor.jsx` (about 430) mix fetching, state and drawing; split them the way `CookMode.jsx` is split. `services.py` mixes prompts, parsing and database writes. When you touch one of these, pull pure logic into small functions with tests rather than adding to the large file.

## Look

ForkLog matches Market and Health: dark Tailwind grays (`bg-gray-900` page, `bg-gray-800` cards, `border-gray-700`, `text-white`/`text-gray-400`), Inter, and indigo for main actions (`bg-indigo-600 hover:bg-indigo-500`). Notes and the cook timer use dark amber tints. Don't add light backgrounds such as `bg-white`.
