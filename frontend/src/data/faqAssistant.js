const fold = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9+/@.\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const GREETINGS = [
  "hi",
  "hello",
  "hey",
  "good morning",
  "good afternoon",
  "good evening",
  "bonjour",
  "salut",
  "bonsoir",
  "allo",
];

const TOPICS = [
  {
    id: "quote",
    keywords: [
      "quote",
      "quotes",
      "rate",
      "rates",
      "price",
      "pricing",
      "cost",
      "freight quote",
      "get a freight quote",
      "soumission",
      "soumissions",
      "tarif",
      "tarifs",
      "prix",
      "obtenir une soumission",
    ],
    reply: {
      en: "I cannot invent rates, ETAs, or availability. For a freight quote, use the form at /quote or email dispatch@mwtransport.ca. Dispatch is available 24/7 at (269) 325-1241, and the Ontario line is (647) 375-6899.",
      fr: "Je ne peux pas inventer de tarifs, d'ETA ou de disponibilité. Pour une soumission, utilisez le formulaire /quote ou écrivez à dispatch@mwtransport.ca. La répartition est disponible 24/7 au (269) 325-1241, et la ligne Ontario est le (647) 375-6899.",
    },
  },
  {
    id: "dispatch",
    keywords: [
      "dispatch",
      "dispatcher",
      "talk to dispatch",
      "phone",
      "call",
      "contact",
      "email",
      "repartition",
      "parler a la repartition",
      "telephone",
      "appeler",
      "courriel",
    ],
    reply: {
      en: "Dispatch is on duty 24/7. Call (269) 325-1241 or the Ontario line at (647) 375-6899. Email dispatch@mwtransport.ca for quotes and loads, accounts@mwtransport.ca for remittances and invoice copies, Acc@mwtransport.ca for Interac e-Transfer, Tj@mwtransport.ca, safety@mwtransport.ca for compliance, hr@mwtransport.ca for careers, or info@mwtransport.ca. You can also use /contact.",
      fr: "La répartition est en service 24/7. Appelez le (269) 325-1241 ou la ligne Ontario au (647) 375-6899. Écrivez à dispatch@mwtransport.ca pour les soumissions et chargements, accounts@mwtransport.ca pour les remises et copies de facture, Acc@mwtransport.ca pour le virement Interac, Tj@mwtransport.ca, safety@mwtransport.ca pour la conformité, hr@mwtransport.ca pour les carrières, ou info@mwtransport.ca. Vous pouvez aussi utiliser /contact.",
    },
  },
  {
    id: "careers",
    keywords: [
      "career",
      "careers",
      "job",
      "jobs",
      "hiring",
      "apply",
      "driver",
      "class 1",
      "az",
      "mechanic",
      "shunter",
      "yard manager",
      "apply as a driver",
      "carriere",
      "carrieres",
      "emploi",
      "postuler",
      "chauffeur",
      "mecanicien",
      "postuler comme chauffeur",
    ],
    reply: {
      en: "We hire Professional Drivers (Class 1/AZ), Dispatchers, Mechanics, and Yard Managers/Shunters. Start at /careers — each role has its own application page, such as /careers/driver. Applications go to hr@mwtransport.ca. The driver application includes screening questions, document uploads, and a transportation knowledge test.",
      fr: "Nous recrutons des chauffeurs professionnels (classe 1/AZ), des répartiteurs, des mécaniciens et des chefs de cour/manœuvres. Commencez à /careers — chaque poste a sa page, par exemple /careers/driver. Les candidatures vont à hr@mwtransport.ca. La demande chauffeur comprend des questions de sélection, le téléversement de documents et un test de connaissances en transport.",
    },
  },
  {
    id: "training",
    keywords: [
      "training",
      "winter training",
      "winter training program",
      "winter test",
      "black ice",
      "chain",
      "formation",
      "formation hivernale",
      "programme de formation hivernale",
      "glace noire",
    ],
    reply: {
      en: "The Driver Training Portal is at /training. It has 8 compliance chapters (inspections, HOS/ELD, cargo, customs, defensive driving, winter, emergencies, fatigue), end-of-chapter quizzes with a 4/5 pass mark, and a printable completion record.",
      fr: "Le portail de formation des chauffeurs est à /training. Il compte 8 chapitres de conformité (inspections, HOS/ELD, arrimage, douanes, conduite défensive, hiver, urgences, fatigue), des quiz de fin de chapitre avec note de passage 4/5, et un dossier d'achèvement imprimable.",
    },
  },
  {
    id: "safety",
    keywords: [
      "safety",
      "safety rules",
      "hos",
      "eld",
      "inspection",
      "securement",
      "compliance",
      "securite",
      "regles de securite",
      "arrimage",
      "conformite",
    ],
    reply: {
      en: "Driver Safety Rules are at /safety-rules. The program has 8 chapters: HOS/ELD, inspections, load securement, defensive driving, winter, border, incident protocol, and equipment care, plus a rules quiz and a printable signed PDF. Compliance questions can go to safety@mwtransport.ca.",
      fr: "Les règles de sécurité des chauffeurs sont à /safety-rules. Le programme compte 8 chapitres : HOS/ELD, inspections, arrimage, conduite défensive, hiver, frontière, protocole d'incident et entretien de l'équipement, plus un quiz et un PDF signé imprimable. Les questions de conformité peuvent aller à safety@mwtransport.ca.",
    },
  },
  {
    id: "authority",
    keywords: [
      "usdot",
      "dot",
      "mc",
      "mc number",
      "authority",
      "insurance",
      "bipd",
      "ctpat",
      "fmcsa",
      "oos",
      "out of service",
      "carrier packet",
      "compliance packet",
      "4163476",
      "1600290",
      "assurance",
      "autorite",
      "approuve ctpat",
    ],
    reply: {
      en: "Majha Wala Transportation Inc. operates under USDOT 4163476 and MC 1600290, with interstate and Canada–USA cross-border authority. We carry $750,000 BIPD insurance, are FMCSA compliant, and have a 0% vehicle out-of-service rate (national average about 22%). We are a CTPAT-approved carrier. Brokers can request the carrier packet from the site or by contacting dispatch.",
      fr: "Majha Wala Transportation Inc. opère sous USDOT 4163476 et MC 1600290, avec autorité inter-États et transfrontalière Canada–USA. Nous avons une assurance BIPD de 750 000 $, sommes conformes FMCSA, et avons un taux de mise hors service des véhicules de 0 % (moyenne nationale d'environ 22 %). Nous sommes un transporteur approuvé CTPAT. Les courtiers peuvent demander le dossier transporteur sur le site ou auprès de la répartition.",
    },
  },
  {
    id: "offices",
    keywords: [
      "office",
      "offices",
      "hq",
      "head office",
      "edmonton",
      "vaughan",
      "winnipeg",
      "caledon",
      "yard",
      "address",
      "location",
      "where are you",
      "bureau",
      "bureaux",
      "siege",
      "cour",
      "adresse",
    ],
    reply: {
      en: "Head office is Unit 401, 2624 Mill Woods Road East NW, Edmonton, AB T6L 5K7. Ontario terminals are 11339 Albion Vaughan Rd, Vaughan, ON L0J 1C0 and 12151 Airport Rd, Caledon, ON L7C 2X3. We also operate in Winnipeg, MB. Majha Wala Transportation has been serving customers since 2020.",
      fr: "Le siège social est au Unit 401, 2624 Mill Woods Road East NW, Edmonton, AB T6L 5K7. Les terminaux de l'Ontario sont au 11339 Albion Vaughan Rd, Vaughan, ON L0J 1C0 et au 12151 Airport Rd, Caledon, ON L7C 2X3. Nous opérons aussi à Winnipeg, MB. Majha Wala Transportation sert ses clients depuis 2020.",
    },
  },
  {
    id: "services",
    keywords: [
      "service",
      "services",
      "dry van",
      "flatbed",
      "oversize",
      "reefer",
      "chassis",
      "container",
      "cross border",
      "cross-border",
      "canada usa",
      "tracking",
      "satellite",
      "coverage",
      "lane",
      "lanes",
      "fourgon",
      "plateforme",
      "surdimensionne",
      "refrigere",
      "conteneur",
      "transfrontalier",
      "suivi",
    ],
    reply: {
      en: "MW Transport runs dry van, flatbed and oversize (permits/escorts), reefer, and chassis and container moves. We cover coast-to-coast Canada and full USA interstate lanes, including cross-border Canada–USA freight, with dedicated and spot capacity, 24/7 dispatch, and satellite load tracking on every load.",
      fr: "MW Transport offre le fourgon sec, la plateforme et le surdimensionné (permis/escortes), le réfrigéré, ainsi que les châssis et conteneurs. Nous couvrons le Canada d'un océan à l'autre et les voies inter-États aux USA, y compris le fret transfrontalier Canada–USA, avec capacité dédiée et spot, répartition 24/7 et suivi satellite sur chaque chargement.",
    },
  },
  {
    id: "payments",
    keywords: [
      "pay",
      "payment",
      "payments",
      "invoice",
      "invoices",
      "billing",
      "interac",
      "e-transfer",
      "etransfer",
      "eft",
      "direct deposit",
      "ach",
      "wire",
      "credit card",
      "visa",
      "mastercard",
      "amex",
      "cheque",
      "check",
      "net 15",
      "net 30",
      "net 60",
      "cad",
      "usd",
      "remittance",
      "accounts",
      "paiement",
      "facture",
      "factures",
      "virement",
      "depot direct",
      "carte de credit",
      "cheque",
    ],
    reply: {
      en: "We accept 5 payment methods: Interac e-Transfer (CAD) to Acc@mwtransport.ca; Canadian EFT / Direct Deposit (CAD) via RBC Canada; ACH and wire transfers (USD) for US brokers and shippers; credit card (Visa / Mastercard / Amex) with a 3% Credit Card Fee if payment is made using Credit Cards; and company cheque (CAD & USD) payable to Majha Wala Transportation Inc., mailed to Unit 401, 2624 Mill Woods Road East NW, Edmonton, AB T6L 5K7, Canada. Invoices are in CAD or USD. Terms are Net 15, Net 30 (standard broker default), Net 60 (select accounts), and Due on Receipt (select local/service loads). Cross-border Canada–US freight is generally 0% tax-exempt; local Ontario pickup and delivery carries 13% HST where applicable. Remittances, invoice copies and EFT/ACH setup: accounts@mwtransport.ca. Bank account, transit and routing numbers are printed on the invoice or sent on request — they are never published on the website. Details: /pay.",
      fr: "Nous acceptons 5 modes de paiement : virement Interac (CAD) vers Acc@mwtransport.ca; TEF canadien / dépôt direct (CAD) via RBC Canada; ACH et virements (USD) pour les courtiers et expéditeurs américains; carte de crédit (Visa / Mastercard / Amex) avec des frais de 3 % si le paiement est fait par carte de crédit; et chèque d'entreprise (CAD et USD) payable à Majha Wala Transportation Inc., posté au Unit 401, 2624 Mill Woods Road East NW, Edmonton, AB T6L 5K7, Canada. Les factures sont en CAD ou USD. Modalités : Net 15, Net 30 (défaut courtier), Net 60 (comptes sélectionnés) et payable sur réception (certains chargements locaux/services). Le fret transfrontalier Canada–USA est généralement exonéré à 0 %; la cueillette et livraison locales en Ontario comportent la TVH de 13 % le cas échéant. Remises, copies de facture et configuration TEF/ACH : accounts@mwtransport.ca. Les numéros de compte, de transit et d'acheminement sont imprimés sur la facture ou envoyés sur demande — ils ne sont jamais publiés sur le site. Détails : /pay.",
    },
  },
];

const GREETING_REPLY = {
  en: "Hi! I'm the MW Transport assistant. I can help with services, authority and insurance, offices, quotes, payment options, careers, winter training, and safety rules. What would you like to know?",
  fr: "Bonjour! Je suis l'assistant MW Transport. Je peux vous aider avec les services, l'autorité et l'assurance, les bureaux, les soumissions, les options de paiement, les carrières, la formation hivernale et les règles de sécurité. Que voulez-vous savoir?",
};

const FALLBACK_REPLY = {
  en: "I can help with MW Transport services, USDOT/MC authority, offices and terminals, quotes, payment options (/pay), careers, winter training, and safety rules. Try asking about a freight quote (/quote), how to pay an invoice, applying as a driver (/careers), or calling dispatch 24/7 at (269) 325-1241.",
  fr: "Je peux vous aider avec les services MW Transport, l'autorité USDOT/MC, les bureaux et terminaux, les soumissions, les options de paiement (/pay), les carrières, la formation hivernale et les règles de sécurité. Demandez une soumission (/quote), comment payer une facture, une candidature chauffeur (/careers), ou appelez la répartition 24/7 au (269) 325-1241.",
};

const scoreTopic = (text, topic) => {
  let score = 0;
  for (const keyword of topic.keywords) {
    const needle = fold(keyword);
    if (!needle) continue;
    if (text === needle) score += 8;
    else if (text.includes(needle)) score += needle.includes(" ") ? 5 : 3;
  }
  return score;
};

const isGreetingOnly = (text) => GREETINGS.some((greeting) => text === greeting || text === `${greeting} there`);

export function getFaqReply(message, lang = "en") {
  const locale = lang === "fr" ? "fr" : "en";
  const text = fold(message);
  if (!text) return FALLBACK_REPLY[locale];
  if (isGreetingOnly(text)) return GREETING_REPLY[locale];

  let best = null;
  let bestScore = 0;
  for (const topic of TOPICS) {
    const score = scoreTopic(text, topic);
    if (score > bestScore) {
      best = topic;
      bestScore = score;
    }
  }

  if (best && bestScore > 0) return best.reply[locale];
  return FALLBACK_REPLY[locale];
}
