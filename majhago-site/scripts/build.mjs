import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const site = JSON.parse(readFileSync(join(root, "content/site.json"), "utf8"));
const { company: c, copy, seo, nav } = site;

const esc = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const abs = (path) => `${c.canonicalOrigin}${path === "/" ? "/" : path}`;

const mailboxById = Object.fromEntries(c.mailboxes.map((box) => [box.id, box]));
const mailboxAddress = (id) => `${mailboxById[id].local}@${c.emailDomainDefault}`;
const dispatchEmail = mailboxAddress("dispatch");

function mailLink(id) {
  const box = mailboxById[id];
  const address = mailboxAddress(id);
  return `<a href="mailto:${esc(address)}" data-mailbox="${esc(box.local)}">${esc(address)}</a>`;
}

function mailList() {
  return `<ul class="mail-list">
    ${c.mailboxes
      .map(
        (box) => `<li>
          <span class="mail-label">${esc(box.label)}</span>
          ${mailLink(box.id)}
        </li>`,
      )
      .join("")}
  </ul>`;
}

const mailConfigJson = JSON.stringify({
  emailDomainDefault: c.emailDomainDefault,
  emailDomainByHost: c.emailDomainByHost,
  mailboxes: c.mailboxes,
});

function layout({ pageId, seoKey, body, currentPath }) {
  const meta = seo[seoKey];
  const canonical = abs(meta.path === "/404.html" ? "/" : meta.path);
  const navLinks = nav
    .map((item) => {
      const current = item.id === pageId ? ' aria-current="page"' : "";
      return `<a href="${esc(item.href)}"${current}>${esc(item.label)}</a>`;
    })
    .join("");
  const phoneLinks = c.phones
    .map((p) => `<a href="${esc(p.href)}">${esc(p.display)}</a>`)
    .join("");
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
  <meta name="theme-color" content="#143328">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(c.shortName)}">
  <meta property="og:title" content="${esc(meta.title)}">
  <meta property="og:description" content="${esc(meta.description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${esc(c.canonicalOrigin)}/images/og-image.jpg">
  <meta property="og:locale" content="en_CA">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(meta.title)}">
  <meta name="twitter:description" content="${esc(meta.description)}">
  <meta name="twitter:image" content="${esc(c.canonicalOrigin)}/images/og-image.jpg">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/images/apple-touch-icon.png">
  <link rel="preload" href="/fonts/fraunces-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/outfit-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/site.css">
  <script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "MovingCompany",
    name: c.legalName,
    alternateName: c.shortName,
    url: `${c.canonicalOrigin}/`,
    logo: `${c.canonicalOrigin}/images/logo-trimmed.png`,
    image: `${c.canonicalOrigin}/images/og-image.jpg`,
    email: dispatchEmail,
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
<body>
  <a class="skip" href="#content">${esc(copy.skip)}</a>
  <header class="site-header">
    <div class="wrap header-bar">
      <a class="brand" href="/">
        <img src="/images/logo-trimmed.png" width="48" height="48" alt="${esc(c.legalName)} logo">
        <span class="brand-text">
          <span class="brand-short">${esc(c.shortName)}</span>
          <span class="brand-legal">${esc(c.legalName)}</span>
        </span>
      </a>
      <nav class="nav-desktop" aria-label="Primary">${navLinks}</nav>
      <div class="header-cta">
        <a class="btn btn-ghost" href="${esc(c.phones[0].href)}">${esc(copy.callPrimary)}</a>
        <a class="btn btn-primary" href="/quote/">${esc(copy.requestQuote)}</a>
      </div>
      <button class="menu-toggle" type="button" data-menu-toggle aria-expanded="false" aria-controls="mobile-menu">${esc(copy.menuOpen)}</button>
    </div>
    <nav class="wrap menu-panel" id="mobile-menu" data-menu-panel hidden aria-label="Mobile">${navLinks}</nav>
  </header>
  <main id="content">
    ${body}
  </main>
  <footer class="site-footer">
    <div class="wrap footer-grid">
      <div>
        <div class="footer-brand">
          <img src="/images/logo-trimmed.png" width="52" height="52" alt="">
          <div>
            <strong>${esc(c.legalName)}</strong>
            <p>${esc(c.shortName)} · <span data-site-domain>${esc(c.primaryDomain)}</span></p>
          </div>
        </div>
        <p>${esc(copy.footerNote)}</p>
      </div>
      <div>
        <h2>Contact</h2>
        <ul>
          ${c.phones.map((p) => `<li><a href="${esc(p.href)}">${esc(p.display)}</a></li>`).join("")}
        </ul>
        ${mailList()}
      </div>
      <div>
        <h2>Office</h2>
        <p>${esc(c.address.full)}</p>
        <p>USDOT ${esc(c.usdot)} · MC ${esc(c.mc)}</p>
        <p><a href="${esc(c.mainSite)}">${esc(copy.mainSiteLabel)}</a> · <a href="${esc(c.mainSiteCareers)}">Careers</a> · <a href="${esc(c.mainSiteTraining)}">Driver training</a></p>
        <p><a href="/terms/">${esc(copy.termsLink)}</a></p>
      </div>
    </div>
    <div class="wrap legal-line">© ${year} ${esc(c.legalName)} · <span data-site-domain>${esc(c.primaryDomain)}</span></div>
  </footer>
  <div class="mobile-cta">
    <a href="${esc(c.phones[0].href)}">Call</a>
    <a href="mailto:${esc(dispatchEmail)}" data-mailbox="${esc(mailboxById.dispatch.local)}">Email</a>
    <a class="quote" href="/quote/">Quote</a>
  </div>
  <script type="application/json" id="majhago-mail-config">${mailConfigJson}</script>
  <script src="/js/site.js" defer></script>
</body>
</html>
`;
}

function contactAside() {
  return `<aside class="card contact-chip">
    <h2>${esc(copy.quote.asideTitle)}</h2>
    <p>${esc(copy.quote.asideText)}</p>
    ${c.phones.map((p) => `<a href="${esc(p.href)}">${esc(p.display)}</a>`).join("")}
    ${mailList()}
    <p>${esc(c.address.full)}</p>
  </aside>`;
}

const pages = {
  home: {
    file: "index.html",
    seoKey: "home",
    body: `
    <section class="hero">
      <div class="wrap hero-grid">
        <div>
          <p class="eyebrow">${esc(copy.home.eyebrow)}</p>
          <h1>${esc(copy.home.headline)}</h1>
          <p class="lede">${esc(copy.home.lede)}</p>
          <div class="actions">
            <a class="btn btn-primary" href="/quote/">${esc(copy.requestQuote)}</a>
            <a class="btn btn-secondary" href="${esc(c.phones[0].href)}">${esc(c.phones[0].display)}</a>
            <a class="btn btn-ghost" href="mailto:${esc(dispatchEmail)}" data-mailbox="${esc(mailboxById.dispatch.local)}">${esc(copy.emailDispatch)}</a>
          </div>
          <ul class="hero-points">
            ${copy.home.points.map((point) => `<li>${esc(point)}</li>`).join("")}
          </ul>
        </div>
        <figure class="photo-frame hero-photo">
          <img src="/images/fleet-pair.jpg" width="1200" height="900" alt="${esc(copy.about.photoAlt)}">
          <figcaption>${esc(copy.about.photoCaption)}</figcaption>
        </figure>
      </div>
    </section>
    <section class="band band-alt">
      <div class="wrap">
        <h2>${esc(copy.home.whyTitle)}</h2>
        <div class="cards-3">
          ${copy.home.why
            .map(
              (item) => `<article class="card"><h3>${esc(item.title)}</h3><p>${esc(item.text)}</p></article>`,
            )
            .join("")}
        </div>
      </div>
    </section>
    <section class="band">
      <div class="wrap split">
        <div>
          <h2>${esc(copy.home.haulTitle)}</h2>
          <p class="section-lede">${esc(copy.home.haulLede)}</p>
          <div class="actions">
            <a class="btn btn-secondary" href="/freight/">See freight types</a>
          </div>
        </div>
        <figure class="photo-frame wide">
          <img src="/images/oversize.jpg" width="900" height="560" alt="${esc(copy.freight.photoOversizeAlt)}">
          <figcaption>${esc(copy.freight.photoOversizeCaption)}</figcaption>
        </figure>
      </div>
    </section>
    <section class="band band-alt">
      <div class="wrap split">
        <figure class="photo-frame wide">
          <img src="/images/fleet-pair.jpg" width="900" height="560" alt="${esc(copy.about.photoAlt)}">
          <figcaption>${esc(copy.about.photoCaption)}</figcaption>
        </figure>
        <div>
          <h2>${esc(copy.home.whereTitle)}</h2>
          <p class="section-lede">${esc(copy.home.whereLede)}</p>
          <div class="actions">
            <a class="btn btn-secondary" href="/coverage/">Where we run</a>
          </div>
        </div>
      </div>
    </section>
    <section class="band">
      <div class="wrap notice-block">
        <h2>${esc(copy.home.discountTitle)}</h2>
        <p>${esc(copy.home.discountText)}</p>
        <p class="notice-link"><a href="/terms/#promotion-terms">${esc(copy.home.promotionTermsLink)}</a></p>
        <h2>${esc(copy.home.shareTitle)}</h2>
        <p>${esc(copy.home.shareText)}</p>
        <div class="actions">
          <button class="btn btn-ghost" type="button" data-share-home>${esc(copy.home.shareButton)}</button>
        </div>
      </div>
    </section>
    <section class="band">
      <div class="wrap">
        <div class="cta-panel">
          <h2>${esc(copy.home.ctaTitle)}</h2>
          <p>${esc(copy.home.ctaText)}</p>
          <div class="actions">
            <a class="btn btn-primary" href="/quote/">${esc(copy.requestQuote)}</a>
            <a class="btn btn-ghost" href="${esc(c.phones[1].href)}">${esc(c.phones[1].display)}</a>
            <a class="btn btn-ghost" href="/contact/">All contacts</a>
          </div>
        </div>
      </div>
    </section>`,
  },
  freight: {
    file: "freight/index.html",
    seoKey: "freight",
    body: `
    <section class="page-hero">
      <div class="wrap">
        <p class="eyebrow">${esc(copy.freight.eyebrow)}</p>
        <h1>${esc(copy.freight.headline)}</h1>
        <p class="lede">${esc(copy.freight.lede)}</p>
      </div>
    </section>
    <section class="band">
      <div class="wrap haul-list">
        ${copy.freight.items
          .map(
            (item, i) => `<article class="haul-item${item.photo ? "" : " no-photo"}" id="${esc(item.id)}">
              ${item.photo ? `<img src="${esc(item.photo)}" width="800" height="500" alt="${esc(item.alt)}">` : ""}
              <div class="haul-copy">
                <span class="index">0${i + 1}</span>
                <h2>${esc(item.title)}</h2>
                <p>${esc(item.text)}</p>
              </div>
            </article>`,
          )
          .join("")}
      </div>
    </section>
    <section class="band band-alt">
      <div class="wrap">
        <div class="note">
          <h2>${esc(copy.freight.noteTitle)}</h2>
          <p>${esc(copy.freight.note)}</p>
        </div>
        <div class="actions">
          <a class="btn btn-primary" href="/quote/">${esc(copy.requestQuote)}</a>
          <a class="btn btn-ghost" href="${esc(c.phones[0].href)}">${esc(copy.callPrimary)}</a>
        </div>
      </div>
    </section>`,
  },
  coverage: {
    file: "coverage/index.html",
    seoKey: "coverage",
    body: `
    <section class="page-hero">
      <div class="wrap">
        <p class="eyebrow">${esc(copy.coverage.eyebrow)}</p>
        <h1>${esc(copy.coverage.headline)}</h1>
        <p class="lede">${esc(copy.coverage.lede)}</p>
      </div>
    </section>
    <section class="band">
      <div class="wrap cover-grid">
        <article class="cover-card"><h2>${esc(copy.coverage.canadaTitle)}</h2><p>${esc(copy.coverage.canadaText)}</p></article>
        <article class="cover-card"><h2>${esc(copy.coverage.usaTitle)}</h2><p>${esc(copy.coverage.usaText)}</p></article>
        <article class="cover-card"><h2>${esc(copy.coverage.borderTitle)}</h2><p>${esc(copy.coverage.borderText)}</p></article>
      </div>
    </section>
    <section class="band band-alt">
      <div class="wrap split">
        <div>
          <h2>${esc(copy.coverage.officeTitle)}</h2>
          <p>${esc(copy.coverage.officeText)}</p>
          <p><a href="${esc(c.mapsUrl)}">${esc(copy.contact.officeLink)}</a></p>
          <h2>${esc(copy.coverage.askTitle)}</h2>
          <p>${esc(copy.coverage.askText)}</p>
          <div class="actions">
            <a class="btn btn-primary" href="/quote/">${esc(copy.requestQuote)}</a>
            <a class="btn btn-secondary" href="mailto:${esc(dispatchEmail)}" data-mailbox="${esc(mailboxById.dispatch.local)}">${esc(copy.emailDispatch)}</a>
          </div>
        </div>
        <figure class="photo-frame">
          <img src="/images/fleet-front.jpg" width="1200" height="900" alt="${esc(copy.coverage.photoAlt)}">
          <figcaption>${esc(copy.coverage.photoCaption)}</figcaption>
        </figure>
      </div>
    </section>`,
  },
  about: {
    file: "about/index.html",
    seoKey: "about",
    body: `
    <section class="page-hero">
      <div class="wrap about-grid">
        <div>
          <p class="eyebrow">${esc(copy.about.eyebrow)}</p>
          <h1>${esc(copy.about.headline)}</h1>
          <p class="lede">${esc(copy.about.lede)}</p>
          <div class="prose">
            ${copy.about.body.map((p) => `<p>${esc(p)}</p>`).join("")}
          </div>
        </div>
        <figure class="photo-frame">
          <img src="/images/fleet-forest.jpg" width="1200" height="900" alt="${esc(copy.home.heroPhotoAlt)}">
          <figcaption>${esc(copy.home.heroPhotoCaption)}</figcaption>
        </figure>
      </div>
    </section>
    <section class="band">
      <div class="wrap">
        <h2>${esc(copy.about.factsTitle)}</h2>
        <div class="fact-grid">
          <article class="fact"><h3>Legal name</h3><p>${esc(c.legalName)}</p></article>
          <article class="fact"><h3>USDOT / MC</h3><p>USDOT ${esc(c.usdot)} · MC ${esc(c.mc)}</p></article>
          <article class="fact"><h3>Office</h3><p>${esc(c.address.full)}</p></article>
        </div>
        <div class="actions">
          <a class="btn btn-primary" href="/contact/">Contact dispatch</a>
          <a class="btn btn-ghost" href="${esc(c.mainSiteCareers)}">Careers on mwtransport.ca</a>
        </div>
      </div>
    </section>`,
  },
  quote: {
    file: "quote/index.html",
    seoKey: "quote",
    body: `
    <section class="page-hero">
      <div class="wrap">
        <p class="eyebrow">${esc(copy.quote.eyebrow)}</p>
        <h1>${esc(copy.quote.headline)}</h1>
        <p class="lede">${esc(copy.quote.lede)}</p>
      </div>
    </section>
    <section class="band">
      <div class="wrap quote-grid">
        <noscript><p class="note">The quote helper needs JavaScript to open your email app. You can still call or email dispatch using the contacts on this page.</p></noscript>
        <form class="form" data-quote-form data-dispatch-email="${esc(dispatchEmail)}" data-mail-subject="${esc(copy.quote.mailSubject)}">
          <h2>${esc(copy.quote.formTitle)}</h2>
          <p class="hint">${esc(copy.quote.requiredHint)}</p>
          <div class="form-grid two">
            <label>${esc(copy.quote.name)} <input name="name" autocomplete="name" required></label>
            <label>${esc(copy.quote.company)} <input name="company" autocomplete="organization"></label>
            <label>${esc(copy.quote.phone)} <input name="phone" type="tel" autocomplete="tel" required></label>
            <label>${esc(copy.quote.email)} <input name="email" type="email" autocomplete="email" required></label>
            <label>${esc(copy.quote.origin)} <input name="origin" required></label>
            <label>${esc(copy.quote.destination)} <input name="destination" required></label>
            <label>${esc(copy.quote.freightType)}
              <select name="freightType">
                ${copy.quote.freightOptions.map((opt) => `<option>${esc(opt)}</option>`).join("")}
              </select>
            </label>
            <label>${esc(copy.quote.weight)} <input name="weight"></label>
            <label>${esc(copy.quote.pickup)} <input name="pickup"></label>
          </div>
          <label style="margin-top:0.9rem">${esc(copy.quote.notes)} <textarea name="notes"></textarea></label>
          <div class="actions">
            <button class="btn btn-primary" type="submit">${esc(copy.quote.submit)}</button>
          </div>
          <div class="quote-result" data-quote-result hidden tabindex="-1">
            <h3>${esc(copy.quote.afterTitle)}</h3>
            <p>${esc(copy.quote.afterText)}</p>
            <pre data-quote-summary></pre>
            <p><a data-quote-mailto href="mailto:${esc(dispatchEmail)}">Open the email again</a></p>
          </div>
        </form>
        ${contactAside()}
      </div>
    </section>`,
  },
  contact: {
    file: "contact/index.html",
    seoKey: "contact",
    body: `
    <section class="page-hero">
      <div class="wrap">
        <p class="eyebrow">${esc(copy.contact.eyebrow)}</p>
        <h1>${esc(copy.contact.headline)}</h1>
        <p class="lede">${esc(copy.contact.lede)}</p>
      </div>
    </section>
    <section class="band">
      <div class="wrap contact-grid">
        <div class="cards-3" style="grid-template-columns:1fr">
          <article class="card contact-chip">
            <h2>${esc(copy.contact.phonesTitle)}</h2>
            ${c.phones.map((p) => `<a href="${esc(p.href)}">${esc(p.display)}</a>`).join("")}
            <p>${esc(copy.contact.hoursNote)}</p>
          </article>
          <article class="card">
            <h2>${esc(copy.contact.emailTitle)}</h2>
            ${mailList()}
          </article>
          <article class="card">
            <h2>${esc(copy.contact.officeTitle)}</h2>
            <p>${esc(c.address.full)}</p>
            <p><a href="${esc(c.mapsUrl)}">${esc(copy.contact.officeLink)}</a></p>
          </article>
        </div>
        <figure class="photo-frame">
          <img src="/images/fleet-side.jpg" width="1200" height="900" alt="${esc(copy.contact.photoAlt)}">
          <figcaption>USDOT ${esc(c.usdot)} · MC ${esc(c.mc)}</figcaption>
        </figure>
      </div>
      <div class="wrap" style="margin-top:1.5rem">
        <p>${esc(copy.contact.quotePrompt)}</p>
        <div class="actions">
          <a class="btn btn-primary" href="/quote/">${esc(copy.requestQuote)}</a>
        </div>
      </div>
    </section>`,
  },
  terms: {
    file: "terms/index.html",
    seoKey: "terms",
    body: `
    <section class="page-hero">
      <div class="wrap">
        <p class="eyebrow">${esc(copy.terms.eyebrow)}</p>
        <h1>${esc(copy.terms.pageTitle)}</h1>
        <p class="lede">${esc(copy.terms.carriageTitle)}</p>
      </div>
    </section>
    <section class="band">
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
        <p><a href="${esc(copy.terms.privacyHref)}">${esc(copy.terms.privacyLink)}</a></p>
        <article class="terms-section" id="promotion-terms">
          <h2>${esc(copy.terms.promotionTitle)}</h2>
          <ol>
            ${copy.terms.promotionItems.map((item) => `<li>${esc(item)}</li>`).join("")}
          </ol>
        </article>
      </div>
    </section>`,
  },
  notFound: {
    file: "404.html",
    seoKey: "notFound",
    body: `
    <section class="page-hero">
      <div class="wrap">
        <h1>${esc(copy.notFound.headline)}</h1>
        <p class="lede">${esc(copy.notFound.lede)}</p>
        <div class="actions">
          <a class="btn btn-primary" href="/">${esc(copy.notFound.home)}</a>
          <a class="btn btn-ghost" href="/contact/">Contact dispatch</a>
        </div>
      </div>
    </section>`,
  },
};

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

for (const [pageId, page] of Object.entries(pages)) {
  const out = join(dist, page.file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(
    out,
    layout({
      pageId,
      seoKey: page.seoKey,
      body: page.body,
      currentPath: seo[page.seoKey].path,
    }),
  );
}

cpSync(join(root, "src/css"), join(dist, "css"), { recursive: true });
cpSync(join(root, "src/js"), join(dist, "js"), { recursive: true });
cpSync(join(root, "src/fonts"), join(dist, "fonts"), { recursive: true });
cpSync(join(root, "src/images"), join(dist, "images"), { recursive: true });
cpSync(join(root, "src/favicon.svg"), join(dist, "favicon.svg"));

const sitemapPaths = ["/", "/freight/", "/coverage/", "/about/", "/quote/", "/contact/", "/terms/"];
writeFileSync(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapPaths.map((path) => `  <url><loc>${abs(path)}</loc></url>`).join("\n")}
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

console.log(`Built MajhaGo site to ${dist}`);
