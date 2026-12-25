# mwtransport.ca

Frontend source for the Majha Wala Transportation website at [mwtransport.ca](https://mwtransport.ca).

This is a Create React App (CRACO) site for Majha Wala Transportation Inc. It covers freight services, safety, training, careers, quotes, contact, and related pages in English and French.

## Layout

The application lives in `frontend/`:

- `frontend/package.json` — dependencies and scripts
- `frontend/public/` — static assets, SEO files, images, intro videos, and smart-logistics showcase media
- `frontend/src/` — React pages, components, i18n, and site data

## Local development

```bash
cd frontend
yarn install --production=false
yarn start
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
