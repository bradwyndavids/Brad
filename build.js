#!/usr/bin/env node
/* Static site builder — no external dependencies.
 * Assembles src/layout.html + src/partials/{header,footer}.html + src/content/{slug}.html
 * into public/{file}.html for each page in src/data/pages.js.
 * Also emits public/sitemap.xml and public/robots.txt.
 */
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const SRC = path.join(ROOT, "src");
const PUBLIC = path.join(ROOT, "public");

const { pages, SITE_URL } = require(path.join(SRC, "data", "pages.js"));

function read(p){ return fs.readFileSync(p, "utf8"); }

const layout = read(path.join(SRC, "layout.html"));
const headerPartial = read(path.join(SRC, "partials", "header.html"));
const footerPartial = read(path.join(SRC, "partials", "footer.html"));

function setActiveNav(headerHtml, navSlug){
  // Add aria-current="page" to the nav-link whose data-nav matches, in both desktop and mobile nav.
  const re = new RegExp(`(data-nav="${navSlug}"[^>]*)(>)`, "g");
  return headerHtml.replace(re, (m, p1, p2) => {
    if(p1.includes("aria-current")) return m;
    return p1 + ' aria-current="page"' + p2;
  });
}

let sitemapEntries = [];
let built = 0;

for(const page of pages){
  const contentPath = path.join(SRC, "content", `${page.slug}.html`);
  if(!fs.existsSync(contentPath)){
    console.error(`✗ Missing content file: src/content/${page.slug}.html`);
    process.exitCode = 1;
    continue;
  }
  const content = read(contentPath);
  const headerHtml = setActiveNav(headerPartial, page.nav);

  let html = layout
    .replace(/{{TITLE}}/g, page.title)
    .replace(/{{OG_TITLE}}/g, page.ogTitle || page.title)
    .replace(/{{DESCRIPTION}}/g, page.description)
    .replace(/{{KEYWORDS}}/g, page.keywords)
    .replace(/{{CANONICAL}}/g, SITE_URL + page.path)
    .replace(/{{OG_IMAGE}}/g, SITE_URL + "/assets/img/brand/icon-512.png")
    .replace(/{{SCHEMA}}/g, page.schema || "")
    .replace("{{HEADER}}", headerHtml)
    .replace("{{CONTENT}}", content)
    .replace("{{FOOTER}}", footerPartial);

  fs.writeFileSync(path.join(PUBLIC, page.file), html);
  built++;
  sitemapEntries.push(`  <url>\n    <loc>${SITE_URL}${page.path}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${page.slug === "home" ? "1.0" : "0.7"}</priority>\n  </url>`);
}

// sitemap.xml
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries.join("\n")}\n</urlset>\n`;
fs.writeFileSync(path.join(PUBLIC, "sitemap.xml"), sitemap);

// robots.txt
const robots = `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
fs.writeFileSync(path.join(PUBLIC, "robots.txt"), robots);

console.log(`✓ Built ${built}/${pages.length} pages → public/`);
console.log(`✓ sitemap.xml (${sitemapEntries.length} urls)`);
console.log(`✓ robots.txt`);
