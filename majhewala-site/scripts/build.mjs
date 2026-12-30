import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const site = JSON.parse(readFileSync(join(root, "content/site.json"), "utf8"));
const { company: c, copy, seo } = site;

const esc = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const abs = (path) => `${c.canonicalOrigin}${path === "/" ? "/" : path}`;
const mailbox = (id) => c.mailboxes.find((box) => box.id === id);
const dispatch = mailbox("dispatch");

function mailLink(id) {
  const box = mailbox(id);
  return `<a href="mailto:${esc(box.address)}" data-mailbox="${esc(box.id)}">${esc(box.address)}</a>`;
}

function phoneLinks() {
  return c.phones
    .map((p) => `<a href="${esc(p.href)}">${esc(p.display)}</a>`)
    .join(" · ");
}

function mailList() {
  return `<ul class="mail-list">
    ${c.mailboxes
      .map(
        (box) => `<li>
          <span>${esc(box.label)}</span>
          ${mailLink(box.id)}
        </li>`,
      )
      .join("")}
  </ul>`;
}

function layout({ pageId, seoKey, body, extraHead = "", bodyClass = "" }) {
  const meta = seo[seoKey];
  const canonical = abs(meta.path === "/404.html" ? "/" : meta.path);
  const year = new Date().getFullYear();

  return `<!doctype html>
<html lang="en-CA">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(meta.title)}</title>
  <meta name="description" content="${esc(meta.description)}">
  <link rel="canonical" href="${esc(canonical)}">
  <meta name="robots" content="${pageId === "notFound" ? "noindex, follow" : "index, follow"}">
  <meta name="theme-color" content="#03060e">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(c.siteName)}">
  <meta property="og:title" content="${esc(meta.title)}">
  <meta property="og:description" content="${esc(meta.description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${esc(c.canonicalOrigin)}/images/og-image.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:locale" content="en_CA">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(meta.title)}">
  <meta name="twitter:description" content="${esc(meta.description)}">
  <meta name="twitter:image" content="${esc(c.canonicalOrigin)}/images/og-image.jpg">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/images/apple-touch-icon.png">
  <link rel="preload" href="/fonts/barlow-condensed-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/source-sans-3-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/site.css">
  ${extraHead}
  <script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "MovingCompany",
    name: c.legalName,
    url: `${c.canonicalOrigin}/`,
    logo: `${c.canonicalOrigin}/images/logo-cutout.png`,
    image: `${c.canonicalOrigin}/images/og-image.jpg`,
    email: dispatch.address,
    telephone: c.phones.map((p) => p.href.replace("tel:", "")),
    address: {
      "@type": "PostalAddress",
      streetAddress: c.address.line1,
      addressLocality: c.address.city,
      addressRegion: c.address.region,
      postalCode: c.address.postal,
      addressCountry: "CA",
    },
    areaServed: ["Canada", "United States"],
    identifier: [
      { "@type": "PropertyValue", name: "USDOT", value: c.usdot },
      { "@type": "PropertyValue", name: "MC", value: c.mc },
    ],
  })}</script>
</head>
<body class="${esc(bodyClass)}" data-page="${esc(pageId)}">
  <a class="skip" href="#content">${esc(copy.skip)}</a>
  ${body}
  <footer class="site-footer">
    <div class="wrap footer-grid">
      <div>
        <img class="footer-logo" src="/images/logo-cutout.png" width="72" height="70" alt="${esc(c.legalName)} logo">
        <p class="footer-legal">${esc(c.legalName)}</p>
        <p>USDOT ${esc(c.usdot)} · MC ${esc(c.mc)}</p>
      </div>
      <div>
        <h2>Contact</h2>
        <p>${phoneLinks()}</p>
        ${mailList()}
      </div>
      <div>
        <h2>Office</h2>
        <p>${esc(c.address.full)}</p>
        <p><a href="${esc(c.mapsUrl)}">Open in Google Maps</a></p>
        <p><a href="/terms/">${esc(copy.termsLink)}</a> · <a href="${esc(c.privacyHref)}">${esc(copy.privacyLink)}</a></p>
        <p><a href="/terms/#promotion-terms">${esc(copy.promotionTermsLink)}</a></p>
      </div>
    </div>
    <p class="legal-line">© ${year} ${esc(c.legalName)} · ${esc(c.siteName)}</p>
  </footer>
  <div class="dock" role="navigation" aria-label="Call or get a quote">
    <a href="${esc(c.phones[0].href)}">${esc(copy.call)} ${esc(c.phones[0].display)}</a>
    <a class="dock-quote" href="${pageId === "home" ? "#quote" : "/#quote"}">${esc(copy.quote)}</a>
  </div>
  <script src="/js/site.js" defer></script>
</body>
</html>
`;
}

const haulCards = copy.haul
  .map(
    (item) => `<article class="haul-card">
      <h3>${esc(item.title)}</h3>
      <p>${esc(item.text)}</p>
    </article>`,
  )
  .join("");

const sceneLines = copy.scenes
  .map((scene, i) => `<li data-scene="${esc(scene.id)}">${esc(scene.line)}</li>`)
  .join("");

const pages = {
  home: {
    pageId: "home",
    file: "index.html",
    seoKey: "home",
    bodyClass: "page-home",
    extraHead: `<script src="/js/film.js" defer></script>
  <script src="/js/ad.js" defer></script>`,
    body: `
  <section class="ad" id="ad" aria-label="Advertisement film">
    <canvas id="ad-canvas" aria-hidden="true"></canvas>
    <div class="ad-fallback" id="ad-fallback">
      <img src="/images/logo-cutout.png" width="168" height="162" alt="${esc(c.legalName)} logo">
      <h1>${esc(copy.fallbackTitle)}</h1>
      <p>${esc(copy.fallbackText)}</p>
      <p>USDOT ${esc(c.usdot)} · MC ${esc(c.mc)}</p>
      <p>${esc(c.address.full)}</p>
      <p>${phoneLinks()}</p>
      <p>${mailLink("dispatch")}</p>
    </div>
    <div class="ad-ui" id="ad-ui" hidden>
      <div class="ad-progress" aria-hidden="true"><span id="ad-progress-bar"></span></div>
      <div class="ad-controls">
        <button type="button" id="ad-pause">${esc(copy.pause)}</button>
        <button type="button" id="ad-skip">${esc(copy.skipAd)}</button>
        <button type="button" id="ad-replay">${esc(copy.replay)}</button>
        <button type="button" id="ad-sound" aria-pressed="false">${esc(copy.soundOff)}</button>
      </div>
      <p class="ad-kicker">majhewala.com</p>
      <h1 class="visually-hidden">${esc(c.legalName)} — freight across Canada and the United States</h1>
      <p class="ad-line" id="ad-line" aria-live="polite">${esc(copy.scenes[0].line)}</p>
      <ol class="visually-hidden" id="ad-scene-list">${sceneLines}</ol>
      <div class="ad-close" id="ad-close" hidden>
        <h1>${esc(copy.closeTitle)}</h1>
        <p>${esc(copy.closeLede)}</p>
        <div class="ad-close-actions">
          <a class="btn btn-crimson" href="${esc(c.phones[0].href)}">${esc(copy.call)} ${esc(c.phones[0].display)}</a>
          <a class="btn btn-ghost" href="mailto:${esc(dispatch.address)}">${esc(copy.email)} ${esc(dispatch.address)}</a>
          <a class="btn btn-ghost" href="#quote">${esc(copy.quote)}</a>
        </div>
        <p class="ad-phones">${c.phones.map((p) => `<a href="${esc(p.href)}">${esc(p.display)}</a>`).join(" · ")}</p>
      </div>
      <p class="ad-hint">Scroll, swipe or tap to drive the film</p>
    </div>
  </section>

  <main id="content">
    <section class="band" id="haul">
      <div class="wrap">
        <h2>${esc(copy.haulTitle)}</h2>
        <div class="haul-grid">${haulCards}</div>
        <p class="note">${esc(copy.haulNote)}</p>
        <p class="note">${esc(copy.illustrationNote)}</p>
      </div>
    </section>

    <section class="band band-alt" id="contact">
      <div class="wrap contact-grid">
        <div>
          <h2>${esc(copy.contactTitle)}</h2>
          <p class="phones">${phoneLinks()}</p>
          ${mailList()}
          <p>${esc(copy.officeLabel)}: ${esc(c.address.full)}</p>
          <p>USDOT ${esc(c.usdot)} · MC ${esc(c.mc)}</p>
        </div>
        <div class="quote-panel" id="quote">
          <h2>${esc(copy.quoteTitle)}</h2>
          <p>${esc(copy.quoteLede)}</p>
          <form data-quote-form data-dispatch-email="${esc(dispatch.address)}" data-mail-subject="${esc(copy.mailSubject)}">
            <label>Your name <input name="name" required autocomplete="name"></label>
            <label>Company <input name="company" autocomplete="organization"></label>
            <label>Phone <input name="phone" required autocomplete="tel"></label>
            <label>Email <input name="email" type="email" required autocomplete="email"></label>
            <label>Origin city <input name="origin" required></label>
            <label>Destination city <input name="destination" required></label>
            <label>Freight type
              <select name="freightType">
                <option>Dry van / general freight</option>
                <option>Flatbed</option>
                <option>Oversize</option>
                <option>Reefer</option>
                <option>Chassis / container</option>
                <option>Cross-border Canada–USA</option>
                <option>Not sure yet</option>
              </select>
            </label>
            <label>Weight or dimensions (optional) <input name="weight"></label>
            <label>Pickup window (optional) <input name="pickup"></label>
            <label>Anything else dispatch should know <textarea name="notes" rows="3"></textarea></label>
            <p class="hint">${esc(copy.quoteHint)}</p>
            <button class="btn btn-crimson" type="submit">${esc(copy.quoteSubmit)}</button>
          </form>
          <div class="quote-aside">
            <p>${esc(c.address.full)}</p>
            <p>${phoneLinks()}</p>
            <p>${mailLink("dispatch")}</p>
          </div>
          <div class="quote-result" data-quote-result hidden tabindex="-1">
            <p>${esc(copy.quoteAfter)}</p>
            <pre data-quote-summary></pre>
            <a data-quote-mailto href="mailto:${esc(dispatch.address)}">Open the email again</a>
          </div>
        </div>
      </div>
    </section>

    <section class="band" id="discount">
      <div class="wrap notice">
        <h2>${esc(copy.discountTitle)}</h2>
        <p>${esc(copy.discountText)}</p>
        <h2>${esc(copy.shareTitle)}</h2>
        <p>${esc(copy.shareText)}</p>
        <div class="actions">
          <button class="btn btn-ghost" type="button" data-share-home>${esc(copy.shareButton)}</button>
          <a href="/terms/#promotion-terms">${esc(copy.promotionTermsLink)}</a>
        </div>
      </div>
    </section>
  </main>`,
  },
  terms: {
    pageId: "terms",
    file: "terms/index.html",
    seoKey: "terms",
    bodyClass: "page-terms",
    body: `
  <main id="content" class="terms-main">
    <header class="terms-hero wrap">
      <p class="kicker">${esc(copy.terms.eyebrow)}</p>
      <h1>${esc(copy.terms.pageTitle)}</h1>
      <p>${esc(copy.terms.carriageTitle)}</p>
      <p>${esc(c.legalName)} · USDOT ${esc(c.usdot)} · MC ${esc(c.mc)}</p>
    </header>
    <div class="wrap terms-body">
      ${copy.terms.sections
        .map((section, i) => {
          const blocks = section.blocks
            .map((block) => {
              if (block.t === "ul") {
                return `<ul>${block.items.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`;
              }
              if (section.title === "Contact") {
                const marker = "Email: ";
                const at = block.text.lastIndexOf(marker);
                const lead = at === -1 ? block.text : block.text.slice(0, at + marker.length);
                return `<p>${esc(lead)}${mailLink("dispatch")}</p>`;
              }
              return `<p>${esc(block.text)}</p>`;
            })
            .join("");
          return `<article class="terms-section" id="term-${i + 1}">
            <h2>${esc(section.title)}</h2>
            ${blocks}
          </article>`;
        })
        .join("")}
      <p><a href="${esc(c.privacyHref)}">${esc(copy.terms.privacyLink)}</a></p>
      <article class="terms-section" id="promotion-terms">
        <h2>${esc(copy.terms.promotionTitle)}</h2>
        <ol>
          ${copy.terms.promotionItems.map((item) => `<li>${esc(item)}</li>`).join("")}
        </ol>
      </article>
    </div>
  </main>`,
  },
  notFound: {
    pageId: "notFound",
    file: "404.html",
    seoKey: "notFound",
    bodyClass: "page-missing",
    body: `
  <main id="content" class="missing wrap">
    <h1>${esc(copy.notFoundHeadline)}</h1>
    <p>${esc(copy.notFoundLede)}</p>
      <p><a class="btn btn-crimson" href="/">${esc(copy.notFoundHome)}</a></p>
  </main>`,
  },
};

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

for (const page of Object.values(pages)) {
  const out = join(dist, page.file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, layout(page));
}

cpSync(join(root, "src/css"), join(dist, "css"), { recursive: true });
cpSync(join(root, "src/js"), join(dist, "js"), { recursive: true });
cpSync(join(root, "src/fonts"), join(dist, "fonts"), { recursive: true });
cpSync(join(root, "src/images"), join(dist, "images"), { recursive: true });
cpSync(join(root, "src/audio"), join(dist, "audio"), { recursive: true });
cpSync(join(root, "src/favicon.svg"), join(dist, "favicon.svg"));

writeFileSync(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${abs("/")}</loc></url>
  <url><loc>${abs("/terms/")}</loc></url>
</urlset>
`,
);

writeFileSync(
  join(dist, "robots.txt"),
  `User-agent: *
Allow: /

Sitemap: ${c.canonicalOrigin}/sitemap.xml
`,
);

console.log(`Built majhewala.com site to ${dist}`);
