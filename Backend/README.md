# Secret Santa backend

The React app uses the Django REST Framework API under `/api/`. SQLite stores games, participants, separate assignment records, and wishlists in `db.sqlite3`.

## Run locally

Copy `.env.example` to `.env` once. Put your local development values in `Backend/.env`; it is ignored by Git. Use two terminals. In **Terminal 1**, from the `Backend` folder, install dependencies, create the database tables, and start Django:

```powershell
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Keep that terminal running. In **Terminal 2**, start the React frontend:

```powershell
cd ..\Frontend
npm install
npm run dev
```

Open the local address Vite prints (usually `http://localhost:5173`). Vite proxies `/api` requests to Django at `http://127.0.0.1:8000`.

## Deploy to PythonAnywhere

The frontend build is served by Django at `/`; API paths remain under `/api/`. Vite emits production assets under `/static/`, which can be mapped to the `dist` folder in the PythonAnywhere Web tab. Keep the React build and the API on the same origin so the default `/api` client URL works without CORS.

1. In a PythonAnywhere Bash console, clone the GitHub repo: `git clone https://github.com/Daisy-Siime/secret-santa.git ~/SecretSanta`. Check the account's system image: `innit` supports Python 3.12, while `haggis` supports up to Python 3.10. Create a virtualenv with an available version, for example `mkvirtualenv --python=python3.12 secret-santa-venv`, and use the same version for the Web app.
2. In a Bash console run `cd ~/SecretSanta/Backend`, activate your virtualenv with `workon secret-santa-venv`, and install dependencies with `pip install -r requirements.txt`. Create a production `.env` here with `DJANGO_DEBUG=false`, a fresh `DJANGO_SECRET_KEY` (generate one with `python -c "import secrets; print(secrets.token_urlsafe(64))"`), and `DJANGO_ALLOWED_HOSTS=YOURUSERNAME.pythonanywhere.com`. Do not upload the local `.env`.
3. `Frontend/dist` is included in GitHub, so Node.js is not needed on PythonAnywhere. When frontend code changes later, rebuild locally with `npm run build` from `Frontend` and commit the updated `dist` files along with the source change.
4. Run `python manage.py migrate` from `Backend`.
5. In the PythonAnywhere Web tab, create a **Manual Configuration** web app using the same Python version as the virtualenv and set its virtualenv path. Edit the WSGI file so it adds `/home/YOURUSERNAME/SecretSanta/Backend` to `sys.path`, sets `DJANGO_SETTINGS_MODULE` to `SecretSanta.settings`, then calls `get_wsgi_application()`. The Django settings load `Backend/.env`. PythonAnywhere's WSGI file is separate from the project's `SecretSanta/wsgi.py`.
6. Add a PythonAnywhere static file mapping: URL `/static/` to the absolute path `Frontend/dist`. Enable **Force HTTPS** on PythonAnywhere's Web tab after the app works over HTTPS; leave `DJANGO_SECURE_SSL_REDIRECT=false` to avoid competing redirects. Reload the web app.

The production SQLite database lives at `Backend/db.sqlite3`; keep the project directory persistent and back up that file. For a free account, PythonAnywhere currently lists 100 CPU seconds, 512 MiB disk, one web app/worker, and a one-month expiry; check their current [free account limits](https://help.pythonanywhere.com/pages/FreeAccountsFeatures/) before relying on it for an ongoing team event. Their [Django deployment guide](https://help.pythonanywhere.com/pages/DeployExistingDjangoProject/) describes the WSGI setup, and their [React integration guide](https://help.pythonanywhere.com/pages/React/) describes serving the built frontend and static assets.
