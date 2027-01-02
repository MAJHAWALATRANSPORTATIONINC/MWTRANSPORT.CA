export const SITE = {
  name: "Majha Wala Transportation Inc.",
  shortName: "MW Transport",
  domain: "majhawalatransport.com",
  usdot: "4163476",
  mc: "1600290",
  phone: "(269) 325-1241",
  phoneHref: "tel:+12693251241",
  phone2: "(647) 375-6899",
  phone2Href: "tel:+16473756899",
  email: "dispatch@mwtransport.ca",
  infoEmail: "info@mwtransport.ca",
  safetyEmail: "safety@mwtransport.ca",
  hrEmail: "hr@mwtransport.ca",
  remittanceEmail: "accounts@mwtransport.ca",
  accountsEmail: "Acc@mwtransport.ca",
  executiveEmail: "Tj@mwtransport.ca",
  chequePayee: "Majha Wala Transportation Inc.",
  chequeAddress: "Unit 401, 2624 Mill Woods Road East NW, Edmonton, AB T6L 5K7, Canada",
  yard: {
    name: "Caledon Yard",
    address: "12151 Airport Rd, Caledon, ON L7C 2X3",
    mapsUrl: "https://maps.app.goo.gl/ki2oo7qihcKa3t1V9",
    embedUrl: "https://www.google.com/maps?q=12151+Airport+Rd,+Caledon,+ON+L7C+2X3,+Canada&output=embed",
  },
  address: "Unit 401, 2624 Mill Woods Road East NW, Edmonton, AB T6L 5K7, Canada",
  addressShort: "Edmonton, Alberta, Canada",
  insurance: "$750,000 BIPD Liability Insurance",
  fleet: "Dry Van & Flatbed Fleet",
  logo: "/images/logo-trimmed.png",
};

export const TERMINALS = [
  {
    id: "edmonton",
    name: "Edmonton AB HQ",
    address: "Unit 401, 2624 Mill Woods Road East NW, Edmonton, AB T6L 5K7",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Unit+401,+2624+Mill+Woods+Road+East+NW,+Edmonton,+AB+T6L+5K7",
    embedUrl: "https://maps.google.com/maps?q=2624%20Mill%20Woods%20Road%20East%20NW%2C%20Edmonton%2C%20AB%20T6L%205K7&z=13&output=embed",
  },
  {
    id: "vaughan",
    name: "Vaughan ON",
    address: "11339 Albion Vaughan Rd, Vaughan, ON L0J 1C0",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=11339+Albion+Vaughan+Rd,+Vaughan,+ON+L0J+1C0",
    embedUrl: "https://maps.google.com/maps?q=11339%20Albion%20Vaughan%20Rd%2C%20Vaughan%2C%20ON%20L0J%201C0&z=13&output=embed",
  },
  {
    id: "caledon",
    name: "Caledon ON",
    address: "12151 Airport Rd, Caledon, ON L7C 2X3",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=12151+Airport+Rd,+Caledon,+ON+L7C+2X3",
    embedUrl: "https://www.google.com/maps?q=12151+Airport+Rd,+Caledon,+ON+L7C+2X3,+Canada&output=embed",
  },
];

export const DEPARTMENTS = [
  { id: "dispatch", email: SITE.email, key: "dispatch" },
  { id: "accounts", email: SITE.remittanceEmail, key: "accounts" },
  { id: "etransfer", email: SITE.accountsEmail, key: "etransfer" },
  { id: "management", email: SITE.executiveEmail, key: "management" },
  { id: "safety", email: SITE.safetyEmail, key: "safety" },
  { id: "hr", email: SITE.hrEmail, key: "hr" },
  { id: "general", email: SITE.infoEmail, key: "general" },
];

export const IMAGES = {
  hero: "https://images.unsplash.com/photo-1592805144716-feeccccef5ac?crop=entropy&cs=srgb&fm=jpg&q=85",
  fleet: "https://images.unsplash.com/photo-1616432043562-3671ea2e5242?crop=entropy&cs=srgb&fm=jpg&q=85",
  highway: "https://images.unsplash.com/photo-1485575301924-6891ef935dcd?crop=entropy&cs=srgb&fm=jpg&q=85",
  warehouse: "https://images.unsplash.com/photo-1779517225996-d5b751f80f48?crop=entropy&cs=srgb&fm=jpg&q=85",
  crossborder: "https://images.unsplash.com/photo-1591768793355-74d04bb6608f?crop=entropy&cs=srgb&fm=jpg&q=85",
  fleetFront: "/images/fleet-front.jpg",
  fleetSide: "/images/fleet-side.jpg",
  oversize: "/images/oversize.jpg",
  fleetWinter: "/images/fleet-winter.jpg",
  fleetNight: "/images/fleet-night.jpg",
  fleetLowboy: "/images/fleet-lowboy.jpg",
  fleetForest: "/images/fleet-forest.jpg",
  fleetPair: "/images/fleet-pair.jpg",
  aiBorder: "/images/ai-border.jpg",
  aiDock: "/images/ai-dock.jpg",
  aiSatellite: "/images/ai-satellite.jpg",
  aiHighway: "/images/ai-highway.jpg",
  aiFlatbed: "/images/ai-flatbed.jpg",
  aiReefer: "/images/ai-reefer.jpg",
  aiChassis: "/images/ai-chassis.jpg",
  aiConvoy: "/images/ai-convoy.jpg",
  promoPoster: "/images/mw-promo-poster.jpg",
};

export const BACKEND_URL = String(process.env.REACT_APP_BACKEND_URL || "").trim().replace(/\/+$/, "");
export const API = `${BACKEND_URL}/api`;

export const NAV_LINKS = [
  { to: "/", key: "home" },
  { to: "/services", key: "services" },
  { to: "/safety", key: "safety" },
  { to: "/training", key: "training" },
  { to: "/driver-app", key: "driverApp" },
  { to: "/about", key: "about" },
  { to: "/careers", key: "careers" },
  { to: "/pay", key: "pay" },
  { to: "/contact", key: "contact" },
  { to: "/faq", key: "faq" },
];
