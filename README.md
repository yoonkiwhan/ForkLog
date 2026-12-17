# ForkLog

Recipe logging and version control with a local AI model (Ollama) for cooking guidance, recipe import, and voice-style modifications.

## Automated tests

```bash
cd backend
python manage.py test recipes

cd frontend
npm test
```

The backend tests cover the Taurus sign-in, the Ollama client, the version helpers and the recipe API, and need no gateway, Ollama or network. The frontend tests cover cook mode's helpers and need nothing installed beyond Node. `CLAUDE.md` has the conventions for changes.

## Quick start – testing the application

### 1. Backend (Django)

From the project root:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 8010
```

**Important:** Use the **venv’s** `pip` (e.g. `./.venv/bin/pip install -r requirements.txt`) so packages are installed for the same Python that runs the app. If the IDE reports “could not resolve” for imports (e.g. `docling`), select the interpreter **backend/.venv/bin/python** (Command Palette → “Python: Select Interpreter”) so the type checker uses this environment.

Backend runs at **http://127.0.0.1:8010** (port 8000 is left for CallLogger). Leave this terminal open.

### 2. Frontend (React + Vite)

Open a **second terminal**:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5174** (port 5173 is left for Taurus Holdings), listening on this Mac only. The dev server proxies `/api` to the backend. Other devices open it over Tailscale Serve: run `tailscale serve --bg --https=5174 http://127.0.0.1:5174` once, then use `https://<mac>.<tailnet>.ts.net:5174`.

### 3. Sign in through Taurus Holdings

ForkLog has no login of its own. Sign in to the Taurus Holdings workspace as the admin, then open ForkLog from it.
Taurus Holdings opens ForkLog with your session token, and the backend checks that token with the taurus-gateway
and lets in only the admin role.

- Set `TAURUS_GATEWAY_URL` in `backend/.env` if the gateway isn't at `http://localhost:8080`.
- Opening **http://localhost:5174** directly sends you to Taurus Holdings to sign in (port 5173 of the same host, `/ctl/ui` on the
  Mac's https address over Tailscale, or `VITE_TAURUS_URL` in `frontend/.env`).
- Everything belongs to one local user: the one named by `FORKLOG_USERNAME` in `backend/.env`, or the only user
  in the database, created on first sign-in if there is none. If you kept an old database with several users, set
  `FORKLOG_USERNAME` to the one that owns your recipes.
- If the frontend is served from another address than `localhost:5174`, add it to `CORS_EXTRA_ORIGINS`.

### 4. Test the main flows

- **My recipes** – Empty at first. Use **Create recipe** or **Import from webpage**.
- **Create recipe** – Enter a name (e.g. “Pasta”), submit. You’re taken to the recipe; add ingredients/steps there or create a new version.
- **Import from webpage** – Paste recipe text or a URL and click **Import with AI** (requires Ollama running with a model pulled, see step 6).
- **Recipe detail** – Open a recipe, switch versions if there are several, use **Start cooking (with AI)** for cook mode.
- **Taurus Holdings** – The header link takes you back to the Taurus Holdings workspace.

### 5. Calling the API by hand

Send your Taurus Holdings session token (from the workspace's sign-in) as a Bearer token:
`curl http://127.0.0.1:8010/api/recipes/ -H "Authorization: Bearer YOUR_TAURUS_TOKEN"`

### 6. Optional: AI features (local model via Ollama)

Recipe import, cook-mode guidance and voice commands run on a local model through [Ollama](https://ollama.com).

1. Install Ollama and start it (`ollama serve`, or open the Ollama app).
2. Pull a model: `ollama pull qwen2.5:7b`
3. Optionally set in `backend/.env`:
   - `OLLAMA_MODEL=qwen2.5:7b` (any model you've pulled)
   - `OLLAMA_BASE_URL=http://localhost:11434`
   - `OLLAMA_NUM_CTX=32768` (context window; lower it if the model runs out of memory)
   - `OLLAMA_TIMEOUT=300` (seconds to wait for a reply)

Import and voice commands ask Ollama for JSON output, so test **Import from webpage** first. If a model keeps returning broken recipes, try a larger one (for example `qwen2.5:14b`).

If Ollama isn't running, import and the AI guide return a "Could not reach Ollama" error; the rest of the app works.

---

## Running a copy on another Mac (your laptop)

The copy on your laptop signs in through the workspace on the Mac mini, over Tailscale, and keeps its own data. Your real data stays on the Mac mini. The laptop needs Tailscale signed in to the same account as the Mac mini. Below, `<mac>.<tailnet>.ts.net` is the Mac mini's Tailscale address.

1. Install Python 3, Node.js 22 and Tailscale. Ollama is optional, for the AI features.
2. Clone this repo. Set up the backend as in step 1 above, then `cp backend/.env.example backend/.env` and set `TAURUS_GATEWAY_URL=https://<mac>.<tailnet>.ts.net`.
3. `cd frontend && npm install`, then `cp .env.example .env` and set `VITE_TAURUS_URL=https://<mac>.<tailnet>.ts.net/ctl/ui`.
4. Run the backend and the frontend as above, then open `http://localhost:5174`. It sends you to the workspace on the Mac mini to sign in and back. The laptop's recipes live in its own `backend/db.sqlite3`.

## Project layout

- **backend/** – Django + DRF, recipe/version/session models, AI (import, guide, voice command), sign-in through the Taurus gateway (`recipes/taurus_auth.py`).
- **frontend/** – React, Tailwind, Vite; recipe list/detail, cook mode, import.
- **schemas/** – `recipe.json` schema for recipe structure.

## Commands reference

| Command                            | Where    | Purpose                         |
| ---------------------------------- | -------- | ------------------------------- |
| `python manage.py runserver 8010`  | backend  | Run Django (port 8010)          |
| `npm run dev`                      | frontend | Run Vite dev server (port 5174) |
| `npm run build`                    | frontend | Production build                |
| `python manage.py migrate`         | backend  | Apply migrations                |
| `python manage.py createsuperuser` | backend  | Django admin user               |

Django admin: **http://127.0.0.1:8010/admin/** (use a superuser created with `createsuperuser`).

---

## Running the backend debugger (Cursor / VS Code)

1. **Select the backend Python interpreter**  
   Command Palette (`Cmd+Shift+P` / `Ctrl+Shift+P`) → **Python: Select Interpreter** → choose `./backend/.venv/bin/python`.

2. **Start the debugger**

   - Open the **Run and Debug** view (sidebar or `Cmd+Shift+D` / `Ctrl+Shift+D`).
   - Pick **Django: runserver** (or **Django: runserver (no reload)** to avoid restarts on file changes).
   - Press the green play button or press **F5**.

3. **Set breakpoints**  
   Click in the gutter next to a line number in any backend file (e.g. `recipes/views.py`, `recipes/services.py`). When that code runs, execution will pause so you can inspect variables and step through.

If **Django: runserver** doesn’t appear or you get “debugpy” errors, install the **Python** extension (and ensure it’s using the workspace interpreter above). On some setups you may need to change `"type": "debugpy"` to `"type": "python"` in `.vscode/launch.json`.
