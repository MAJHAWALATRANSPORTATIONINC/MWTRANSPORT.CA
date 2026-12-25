# mwtransport.ca

Source for the Majha Wala Transportation website at [mwtransport.ca](https://mwtransport.ca).

The frontend is a Create React App (CRACO) site for Majha Wala Transportation Inc. It covers freight services, safety, training, careers, quotes, contact, and related pages in English and French. The on-site MW Assistant uses a FastAPI chat backend on Google Gemini's free tier, with a built-in bilingual FAQ fallback in the chat widget.

## Layout

- `frontend/` — React static site
  - `frontend/package.json` — dependencies and scripts
  - `frontend/public/` — static assets, SEO files, images, intro videos, the combined fleet and checkpoint shipper reel, and smart-logistics showcase media
  - `frontend/src/` — React pages, components, i18n, and site data
  - `frontend/src/data/faqAssistant.js` — bilingual keyword FAQ used when the chat API is unavailable
- `backend/` — Gemini chat API
  - `backend/server.py` — FastAPI app (`POST /api/chat`, health checks)
  - `backend/requirements.txt` — runtime dependencies

## Local development

```bash
cd frontend
yarn install --production=false
yarn start
```

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
export GEMINI_API_KEY=your_gemini_key
uvicorn server:app --host 0.0.0.0 --port 8000
```

Set `REACT_APP_BACKEND_URL=http://localhost:8000` when running the frontend against the local API. If that variable is empty, or the API fails, the chat widget answers from the built-in FAQ.

## Tests

```bash
cd backend
pip install -r requirements-dev.txt
pytest
```

## Production build

```bash
cd frontend
yarn install --production=false
yarn build
```

The production files are written to `frontend/build/`. Set `REACT_APP_BACKEND_URL` at build time so the site can reach its API.

## Render static site

- Root directory: `frontend`
- Build command: `yarn install --production=false && yarn build`
- Publish directory: `build`
- Environment: `REACT_APP_BACKEND_URL` pointing at the chat API origin (no trailing slash required)

## Render Python web service

- Root directory: `backend`
- Runtime: `python`
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn server:app --host 0.0.0.0 --port $PORT`
- Health check path: `/healthz`
- Environment:
  - `GEMINI_API_KEY` (required secret)
  - `GEMINI_MODEL` (optional, default `gemini-3.5-flash-lite`)
  - `GEMINI_BASE_URL` (optional, default `https://generativelanguage.googleapis.com/v1beta/openai`)
  - `CORS_ORIGINS` (optional extra comma-separated origins)
