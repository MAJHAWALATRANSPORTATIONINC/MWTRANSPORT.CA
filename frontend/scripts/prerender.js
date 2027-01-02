const fs = require("fs");
const path = require("path");

const buildDir = path.join(__dirname, "..", "build");
const template = fs.readFileSync(path.join(buildDir, "index.html"), "utf8");
const originMatch = template.match(/rel="canonical" href="(https:\/\/[^/"]+)/);
const origin = originMatch ? originMatch[1] : "https://mwtransport.ca";

const credentials =
  "Majha Wala Transportation Inc. USDOT 4163476, MC 1600290, CTPAT-approved carrier, $750,000 BIPD insurance, Canada–USA cross-border authority.";

const pages = [
  {
    route: "/",
    title: "Cross-Border Freight Canada and USA",
    description: "Majha Wala Transportation Inc. dry van and cross-border freight across Canada and the USA. USDOT 4163476. MC 1600290.",
    h1: "Cross-border freight across Canada and the USA",
    body: [
      credentials,
      "Head office: Unit 401, 2624 Mill Woods Road East NW, Edmonton, AB T6L 5K7, Canada.",
      "Dispatch: (269) 325-1241 and (647) 375-6899. Email dispatch@mwtransport.ca.",
      "Services include dry van, flatbed and oversize, reefer, and chassis and container moves.",
    ],
  },
  {
    route: "/services",
    title: "Trucking Services",
    description: "Dry van, flatbed, reefer, and container services with Canada–USA cross-border authority. USDOT 4163476. MC 1600290.",
    h1: "Trucking services",
    body: [
      credentials,
      "Dry van and general freight, flatbed and oversize, reefer loads, and chassis and container moves.",
      "Coverage includes coast-to-coast Canada and the United States, including cross-border lanes.",
    ],
  },
  {
    route: "/faq",
    title: "Frequently Asked Questions",
    description: "FAQ for quotes, dispatch, authority, insurance, offices, payments, careers, and driver training.",
    h1: "Frequently asked questions",
    faq: true,
    body: [
      "How do I get a freight quote? Use /quote or email dispatch@mwtransport.ca. Call (269) 325-1241 or (647) 375-6899.",
      "What authority and insurance does the carrier hold? USDOT 4163476, MC 1600290, Canada–USA cross-border authority, $750,000 BIPD insurance, CTPAT-approved carrier.",
      "Where are the offices? Unit 401, 2624 Mill Woods Road East NW, Edmonton, AB T6L 5K7. Ontario terminals: 11339 Albion Vaughan Rd, Vaughan, ON L0J 1C0 and 12151 Airport Rd, Caledon, ON L7C 2X3.",
      "How can an invoice be paid? See /pay. Remittances go to accounts@mwtransport.ca. Interac e-Transfer goes to Acc@mwtransport.ca.",
    ],
  },
  {
    route: "/about",
    title: "About Majha Wala Transportation",
    description: "Majha Wala Transportation Inc. is an Edmonton carrier serving Canada and the USA.",
    h1: "About MW Transport",
    body: [credentials, "Head office: Unit 401, 2624 Mill Woods Road East NW, Edmonton, AB T6L 5K7, Canada."],
  },
  {
    route: "/contact",
    title: "Contact Dispatch",
    description: "Call MW Transport dispatch at (269) 325-1241 or (647) 375-6899.",
    h1: "Contact dispatch",
    body: [
      "Dispatch 24/7: (269) 325-1241. Ontario line: (647) 375-6899.",
      "Email dispatch@mwtransport.ca.",
      "Head office: Unit 401, 2624 Mill Woods Road East NW, Edmonton, AB T6L 5K7, Canada.",
      "Ontario terminal: 11339 Albion Vaughan Rd, Vaughan, ON L0J 1C0.",
    ],
  },
  {
    route: "/carrier-packet",
    title: "Carrier Packet",
    description: "Request the carrier packet for Majha Wala Transportation Inc. USDOT 4163476. MC 1600290.",
    h1: "Carrier packet",
    body: [credentials, "Request the packet on this page or call (269) 325-1241."],
  },
  {
    route: "/safety",
    title: "Safety and Compliance",
    description: "Safety and compliance information for USDOT 4163476 and MC 1600290.",
    h1: "Safety and compliance",
    body: [credentials],
  },
  {
    route: "/quote",
    title: "Request a Freight Quote",
    description: "Request a freight quote from MW Transport dispatch.",
    h1: "Request a freight quote",
    body: ["Use the quote form or call (269) 325-1241. Email dispatch@mwtransport.ca."],
  },
  {
    route: "/pay",
    title: "Payment Options",
    description: "Payment options for Majha Wala Transportation Inc. invoices.",
    h1: "Payment options",
    body: ["Invoice payment options are listed on this page. Accounts email: accounts@mwtransport.ca."],
  },
  {
    route: "/careers",
    title: "Careers",
    description: "Driver and carrier careers at Majha Wala Transportation Inc.",
    h1: "Careers",
    body: ["Apply at /careers. Driver applications are at /careers/driver."],
  },
  {
    route: "/training",
    title: "Driver Training",
    description: "Driver training portal for Majha Wala Transportation Inc.",
    h1: "Driver training",
    body: ["Chapter training, quizzes, and a printable completion record."],
  },
  {
    route: "/driver-app",
    title: "MW Drivers App",
    description: "Install the MW Drivers app for training and driver tools.",
    h1: "MW Drivers app",
    body: ["Training, trip envelopes, expenses, photos, videos, and the driver application."],
  },
  {
    route: "/terms",
    title: "Terms and Conditions",
    description: "Terms and conditions of carriage for Majha Wala Transportation Inc.",
    h1: "Terms and conditions of carriage",
    body: ["Terms and conditions of carriage for Majha Wala Transportation Inc."],
  },
  {
    route: "/privacy",
    title: "Privacy Policy",
    description: "Privacy policy for Majha Wala Transportation Inc.",
    h1: "Privacy policy",
    body: ["How Majha Wala Transportation Inc. handles personal information on this website."],
  },
  {
    route: "/equipment",
    title: "53-Foot Dry Van Equipment",
    description: "Majha Wala Transportation 53-foot dry van fleet, power-only and drop-and-hook, ELD, CTPAT, USDOT 4163476, MC 1600290.",
    h1: "53-foot dry van equipment",
    body: [
      credentials,
      "Majha Wala Transportation Inc. runs 53-foot dry van trailers for palletized, boxed, and floor-loaded general freight.",
      "Standard 53-foot dry van interior dimensions are about 52 ft 6 in long, 98 to 100 in wide, and 108 to 110 in high, with typical capacity of about 26 standard pallets.",
      "Power-only and drop-and-hook capability. ELD-equipped power units. Temperature-controlled capacity is available on selected loads.",
    ],
  },
  {
    route: "/lanes",
    title: "Freight Lanes",
    description: "Recurring MW Transport corridors across Ontario, Pennsylvania, the US Midwest, Alberta, Quebec, and Atlantic Canada.",
    h1: "Freight lanes",
    body: [
      "Ontario to Pennsylvania, cross-border.",
      "Ontario to the US Midwest: Ohio, Indiana, Illinois, Minnesota, Nebraska, and Missouri.",
      "Ontario and Quebec to Alberta: GTA and Vaughan, and Montreal, to Calgary and Edmonton.",
      "Ontario to Atlantic Canada and Quebec: New Brunswick, Nova Scotia, and Quebec, including cross-border connections.",
    ],
  },
];

const jsonLd = (page) => {
  const org = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "Majha Wala Transportation Inc.",
    url: origin + "/",
    telephone: ["+1-269-325-1241", "+1-647-375-6899"],
    email: "dispatch@mwtransport.ca",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Unit 401, 2624 Mill Woods Road East NW",
      addressLocality: "Edmonton",
      addressRegion: "AB",
      postalCode: "T6L 5K7",
      addressCountry: "CA",
    },
    areaServed: ["Canada", "United States"],
    department: {
      "@type": "LocalBusiness",
      name: "Majha Wala Transportation Inc. Vaughan Terminal",
      address: {
        "@type": "PostalAddress",
        streetAddress: "11339 Albion Vaughan Rd",
        addressLocality: "Vaughan",
        addressRegion: "ON",
        postalCode: "L0J 1C0",
        addressCountry: "CA",
      },
    },
    identifier: [
      { "@type": "PropertyValue", name: "USDOT", value: "4163476" },
      { "@type": "PropertyValue", name: "MC", value: "1600290" },
    ],
  };
  const blocks = [org];
  if (page.faq) {
    blocks.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: page.body.map((line) => {
        const split = line.indexOf("?");
        return {
          "@type": "Question",
          name: split >= 0 ? line.slice(0, split + 1) : line,
          acceptedAnswer: { "@type": "Answer", text: split >= 0 ? line.slice(split + 1).trim() : line },
        };
      }),
    });
  }
  return blocks.map((block) => `<script type="application/ld+json">${JSON.stringify(block)}</script>`).join("");
};

const escapeHtml = (value) =>
  String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const render = (page) => {
  const url = origin + (page.route === "/" ? "/" : page.route);
  let html = template;
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(page.title)}</title>`);
  html = html.replace(/<meta name="description" content="[^"]*"\/>/, `<meta name="description" content="${escapeHtml(page.description)}"/>`);
  html = html.replace(/<link rel="canonical" href="[^"]*"\/>/, `<link rel="canonical" href="${url}"/>`);
  const article = `<article id="prerender">${`<h1>${escapeHtml(page.h1)}</h1>`}${page.body.map((line) => `<p>${escapeHtml(line)}</p>`).join("")}</article>`;
  html = html.replace(/<noscript>[\s\S]*?<\/noscript>/, "");
  html = html.replace('<div id="root"></div>', `<div id="root">${article}</div>`);
  html = html.replace("</head>", `${jsonLd(page)}</head>`);
  return html;
};

for (const page of pages) {
  const html = render(page);
  if (page.route === "/") {
    fs.writeFileSync(path.join(buildDir, "index.html"), html);
  } else {
    const slug = page.route.slice(1);
    const dir = path.join(buildDir, slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), html);
    fs.writeFileSync(path.join(buildDir, `${slug}.html`), html);
  }
}

console.log(`Prerendered ${pages.length} routes for ${origin}`);
