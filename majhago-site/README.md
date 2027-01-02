# MajhaGo promotional site

Static freight site for **Majha Wala Transportation Inc.** Built to be served on `majhago.com` (primary) and `majhewala.com`.

This folder is self-contained. It does not use the `frontend` or `backend` apps.

## Edit company details and copy

All names, phones, mailboxes, email domains, address, page titles and body copy live in:

`content/site.json`

Change that file, then rebuild.

## Build

```bash
cd majhago-site
npm run build
```

Output is written to `majhago-site/dist/`.

Preview locally:

```bash
npm run preview
```

Then open `http://127.0.0.1:4173`.

## Render static site settings

- Root directory: `majhago-site`
- Build command: `npm run build`
- Publish directory: `dist`
- Rewrite rule: none required (multi-page HTML). Optional: `/*` → `/404.html` with action **Rewrite** is not appropriate; use a custom 404 if the host supports it. Render static sites serve `404.html` automatically when that file is in the publish directory.

Canonical URLs and `og:url` always point at `https://majhago.com/`, including when the same files are served on `majhewala.com`.

## Contact behaviour

The quote form does not post to a backend. It opens the visitor’s email app with a message to the dispatch mailbox for the current domain. Static HTML defaults to `@majhago.com`. On `majhewala.com` and `www.majhewala.com`, the same four mailbox names switch to `@majhewala.com`. Preview hosts keep `@majhago.com`. Phone numbers stay visible on the page.

Mailbox names, labels, the default domain, and the host map live in `content/site.json` under `company`.
