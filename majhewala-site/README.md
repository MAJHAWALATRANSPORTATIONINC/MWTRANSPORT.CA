# majhewala.com advertisement site

Static advertisement site for **Majha Wala Transportation Inc.**, intended for `majhewala.com`.

This folder is self-contained. It does not use the `frontend` or `backend` apps, and it does not share layout, palette, or type with `mwtransport.ca` or `majhago-site`.

## Edit company details and copy

Names, phones, mailboxes, address, titles and body copy live in:

`content/site.json`

Change that file, then rebuild.

## Build

```bash
cd majhewala-site
npm run build
```

Output is written to `majhewala-site/dist/`.

Preview locally:

```bash
npm run preview
```

Then open `http://127.0.0.1:4174`.

## Render static site settings

- Root directory: `majhewala-site`
- Build command: `npm run build`
- Publish directory: `dist`
- Rewrite rules: none required. The site is multi-page HTML (`index.html`, `terms/index.html`, `404.html`). Render static sites serve `404.html` automatically when that file is in the publish directory.

Canonical URLs and `og:url` point at `https://majhewala.com/`.

## Contact behaviour

The quote form does not post to a backend. It opens the visitor’s email app with a message to `dispatch@majhewala.com`. Phone numbers and the Edmonton address stay visible beside the form.

Mailbox names, labels and addresses live in `content/site.json` under `company.mailboxes`.

## Sound

The film stays silent until a visitor taps **Sound off**, which then reads **Sound on**. The score is one replaceable file: `src/audio/ad-score.mp3`.
