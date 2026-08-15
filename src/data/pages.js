const SITE_URL = "https://www.mtanzaniedd.co.za";

const orgSchema = {
  "@context": "https://schema.org",
  "@type": "MiningCompany",
  "name": "Mtanzani Excavating Diamond Dealer (Pty) Ltd",
  "alternateName": "Mtanzani Excavating Diamond Dealer",
  "url": SITE_URL,
  "logo": SITE_URL + "/assets/img/brand/logo-full.png",
  "foundingDate": "2005",
  "founder": { "@type": "Person", "name": "Sonnyboy Matlaila" },
  "description": "South African mining and mineral trading company established in 2005, operating across chrome mining, mineral sourcing, trading, logistics, security services and diamond dealing.",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Plot 156B Horensneck, R513 Brits Road",
    "addressLocality": "Pretoria",
    "postalCode": "0182",
    "addressCountry": "ZA"
  },
  "telephone": "+27-82-746-8422",
  "email": "info@mtanzaniedd.co.za",
  "sameAs": ["https://www.linkedin.com/", "https://x.com/", "https://facebook.com/"]
};

function ldjson(obj){
  return `<script type="application/ld+json">${JSON.stringify(obj)}</script>`;
}

function breadcrumb(name, path){
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL + "/index.html" },
      { "@type": "ListItem", "position": 2, "name": name, "item": SITE_URL + path }
    ]
  };
}

const KEYWORDS_BASE = "mining company, diamond mining, diamond dealer, excavation services, mining contractors, earthmoving services, mining operations, surface mining, mining solutions, mining consultants, mining equipment, chrome mining, mineral trading South Africa";

const jobHiringOrg = {
  "@type": "Organization",
  "name": "Mtanzani Excavating Diamond Dealer (Pty) Ltd",
  "sameAs": SITE_URL,
  "logo": SITE_URL + "/assets/img/brand/logo-full.png"
};
const jobBaseLocation = {
  "@type": "Place",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Plot 156B Horensneck, R513 Brits Road",
    "addressLocality": "Pretoria",
    "postalCode": "0182",
    "addressCountry": "ZA"
  }
};
function jobPosting({ title, description, category, datePosted, validThrough }){
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title, description,
    identifier: { "@type": "PropertyValue", name: "Mtanzani Excavating Diamond Dealer", value: title.replace(/\s+/g, "-").toUpperCase() },
    datePosted, validThrough,
    employmentType: "FULL_TIME",
    hiringOrganization: jobHiringOrg,
    jobLocation: jobBaseLocation,
    industry: "Mining",
    occupationalCategory: category,
    directApply: false
  };
}
const JOB_POSTINGS = [
  jobPosting({
    title: "Mining Operations Supervisor",
    description: "Supervise day-to-day mining operations at Mtanzani's fully owned Chrome Ore Mine, ensuring adherence to SHEQ standards, production targets and site safety protocols.",
    category: "Mining Operations",
    datePosted: "2026-08-01", validThrough: "2026-11-01"
  }),
  jobPosting({
    title: "Logistics Coordinator",
    description: "Coordinate commodity transport, scheduling and delivery reliability across Mtanzani's logistics and transport network.",
    category: "Logistics & Transport",
    datePosted: "2026-08-01", validThrough: "2026-11-01"
  }),
  jobPosting({
    title: "Security Officer",
    description: "Provide operational risk management and site security coordination protecting Mtanzani's people, product and assets.",
    category: "Security Services",
    datePosted: "2026-08-01", validThrough: "2026-11-01"
  }),
  jobPosting({
    title: "Junior Geologist",
    description: "Support geological assessment and resource planning at Mtanzani's Chrome Ore Mine under the Chief Geologist.",
    category: "Mining & Geology",
    datePosted: "2026-08-01", validThrough: "2026-11-01"
  }),
  jobPosting({
    title: "Mineral Trading Assistant",
    description: "Support mineral trading and dealer operations, assisting with supply facilitation and commercial transaction coordination.",
    category: "Trading & Dealer Operations",
    datePosted: "2026-08-01", validThrough: "2026-11-01"
  })
];

const pages = [
  {
    slug: "home", file: "index.html", nav: "home",
    title: "Mtanzani Excavating Diamond Dealer | Mining, Mineral Trading & Diamond Dealer | South Africa",
    ogTitle: "Mtanzani Excavating Diamond Dealer (Pty) Ltd",
    description: "Mtanzani Excavating Diamond Dealer is a South African mining and mineral trading company founded in 2005 — chrome mining, mineral trading, logistics, security services and licensed diamond dealing.",
    keywords: KEYWORDS_BASE,
    path: "/index.html",
    schema: ldjson(orgSchema) + ldjson({
      "@context":"https://schema.org","@type":"WebSite","name":"Mtanzani Excavating Diamond Dealer",
      "url": SITE_URL, "potentialAction": { "@type":"SearchAction", "target": SITE_URL+"/contact.html?q={search_term_string}", "query-input":"required name=search_term_string" }
    })
  },
  {
    slug: "about", file: "about.html", nav: "about",
    title: "About Us | Mtanzani Excavating Diamond Dealer — Company History, Vision & Mission",
    ogTitle: "About Mtanzani Excavating Diamond Dealer",
    description: "Founded in 2005 by Sonnyboy Matlaila, Mtanzani Excavating Diamond Dealer has grown into a diversified mining, mineral trading and dealer operation anchored by a fully owned chrome ore mine.",
    keywords: "mining company history, mining company vision mission, founder-led mining business, " + KEYWORDS_BASE,
    path: "/about.html",
    schema: ldjson({ "@context":"https://schema.org","@type":"AboutPage","name":"About Mtanzani Excavating Diamond Dealer","url":SITE_URL+"/about.html" }) + ldjson(breadcrumb("About Us","/about.html"))
  },
  {
    slug: "leadership", file: "leadership.html", nav: "about",
    title: "Leadership Team | Mtanzani Excavating Diamond Dealer Executive Management",
    ogTitle: "Leadership Team — Mtanzani Excavating Diamond Dealer",
    description: "Meet the executive leadership team guiding Mtanzani Excavating Diamond Dealer's mining, trading, logistics and dealer operations, led by Founder Sonnyboy Matlaila.",
    keywords: "mining company leadership, mining executive team, mining consultants, " + KEYWORDS_BASE,
    path: "/leadership.html",
    schema: ldjson(breadcrumb("Leadership Team","/leadership.html"))
  },
  {
    slug: "operations", file: "operations.html", nav: "operations",
    title: "Mining Operations | Chrome Ore Mining & Extraction — Mtanzani",
    ogTitle: "Mining Operations — Mtanzani Excavating Diamond Dealer",
    description: "Explore Mtanzani's fully owned Chrome Ore Mine and integrated mining operations across South Africa — extraction, sourcing, trading and market delivery.",
    keywords: "chrome mining, surface mining, mining operations, mining equipment, excavation services, " + KEYWORDS_BASE,
    path: "/operations.html",
    schema: ldjson(breadcrumb("Mining Operations","/operations.html"))
  },
  {
    slug: "services", file: "services.html", nav: "operations",
    title: "Mining Services | Trading, Logistics, Security & Diamond Dealing — Mtanzani",
    ogTitle: "Mining Services — Mtanzani Excavating Diamond Dealer",
    description: "Mtanzani offers integrated mining services: mineral trading, logistics and transport, security coordination, dealer operations and licensed diamond trading.",
    keywords: "mining contractors, excavation services, earthmoving services, mining consultants, mineral trading services, logistics services, " + KEYWORDS_BASE,
    path: "/services.html",
    schema: ldjson(breadcrumb("Mining Services","/services.html"))
  },
  {
    slug: "projects", file: "projects.html", nav: "projects",
    title: "Projects | Mining & Mineral Trading Projects — Mtanzani",
    ogTitle: "Projects — Mtanzani Excavating Diamond Dealer",
    description: "A look at Mtanzani's mining assets, operational footprint and growth projects across South Africa's mineral value chain.",
    keywords: "mining projects, mining operations footprint, mining solutions, " + KEYWORDS_BASE,
    path: "/projects.html",
    schema: ldjson(breadcrumb("Projects","/projects.html"))
  },
  {
    slug: "sustainability", file: "sustainability.html", nav: "sustainability",
    title: "Sustainability & ESG | Responsible Mining — Mtanzani",
    ogTitle: "Sustainability & ESG — Mtanzani Excavating Diamond Dealer",
    description: "Mtanzani's approach to responsible mining: environmental stewardship, regulatory compliance, community consideration and long-term sustainable growth.",
    keywords: "responsible mining, mining ESG, mining sustainability, environmental stewardship mining, " + KEYWORDS_BASE,
    path: "/sustainability.html",
    schema: ldjson(breadcrumb("Sustainability & ESG","/sustainability.html"))
  },
  {
    slug: "safety", file: "safety.html", nav: "operations",
    title: "Safety & Compliance | SHEQ Standards — Mtanzani",
    ogTitle: "Safety & Compliance — Mtanzani Excavating Diamond Dealer",
    description: "Mtanzani's safety, health, environment and quality (SHEQ) standards protect our people, our operations and our communities.",
    keywords: "mining safety standards, SHEQ compliance, mining regulatory compliance, " + KEYWORDS_BASE,
    path: "/safety.html",
    schema: ldjson(breadcrumb("Safety & Compliance","/safety.html"))
  },
  {
    slug: "community", file: "community.html", nav: "sustainability",
    title: "Community Development | Employment & Skills — Mtanzani",
    ogTitle: "Community Development — Mtanzani Excavating Diamond Dealer",
    description: "Mtanzani invests in community upliftment, employment creation and skills development across the regions where we operate.",
    keywords: "mining community development, mining employment creation, mining skills development, " + KEYWORDS_BASE,
    path: "/community.html",
    schema: ldjson(breadcrumb("Community Development","/community.html"))
  },
  {
    slug: "investors", file: "investors.html", nav: "about",
    title: "Investor Relations | Investment Highlights — Mtanzani",
    ogTitle: "Investors — Mtanzani Excavating Diamond Dealer",
    description: "Investment highlights, growth pipeline and corporate governance information for Mtanzani Excavating Diamond Dealer stakeholders and prospective partners.",
    keywords: "mining investor relations, mining investment opportunities, mining corporate governance, " + KEYWORDS_BASE,
    path: "/investors.html",
    schema: ldjson(breadcrumb("Investors","/investors.html"))
  },
  {
    slug: "careers", file: "careers.html", nav: "careers",
    title: "Careers | Join Our Mining Team — Mtanzani",
    ogTitle: "Careers — Mtanzani Excavating Diamond Dealer",
    description: "Explore career opportunities at Mtanzani Excavating Diamond Dealer — mining, logistics, security, trading and corporate roles across South Africa.",
    keywords: "mining jobs South Africa, mining careers, mining vacancies, " + KEYWORDS_BASE,
    path: "/careers.html",
    schema: ldjson(breadcrumb("Careers","/careers.html")) + JOB_POSTINGS.map(ldjson).join("\n")
  },
  {
    slug: "news", file: "news.html", nav: "news",
    title: "News & Media | Company Updates — Mtanzani",
    ogTitle: "News & Media — Mtanzani Excavating Diamond Dealer",
    description: "Latest news, announcements and media coverage from Mtanzani Excavating Diamond Dealer.",
    keywords: "mining news, mining company press releases, " + KEYWORDS_BASE,
    path: "/news.html",
    schema: ldjson(breadcrumb("News & Media","/news.html"))
  },
  {
    slug: "contact", file: "contact.html", nav: "contact",
    title: "Contact Us | Request a Quote — Mtanzani Excavating Diamond Dealer",
    ogTitle: "Contact Mtanzani Excavating Diamond Dealer",
    description: "Contact Mtanzani Excavating Diamond Dealer for quotes, consultations, supplier registration, investor enquiries and career applications. Pretoria, South Africa.",
    keywords: "contact mining company, request a quote mining, mining consultation, become a supplier, " + KEYWORDS_BASE,
    path: "/contact.html",
    schema: ldjson({
      "@context":"https://schema.org","@type":"ContactPage","url":SITE_URL+"/contact.html"
    }) + ldjson(breadcrumb("Contact Us","/contact.html"))
  }
];

module.exports = { pages, SITE_URL, orgSchema };
