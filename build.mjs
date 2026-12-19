// Builds the static site from _src/ with no dependencies.
//   node build.mjs
//
// Shared pieces (head tags, header, footer, quiz…) live in _src/partials and are
// pulled in with {{> name}}. Page bodies live in _src/pages/<slug>.html.
// Everything deployable is written to dist/: index.html, <slug>/index.html (URLs
// match the original Squarespace site), assets/, sitemap.xml and robots.txt.
//
// Tokens available anywhere:
//   {{img:<path>}}   width="…" height="…" for assets/images/<path>
//   {{title}} {{description}} {{canonical}} {{site}} {{slug}} {{schema}} {{robots}}

import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = dirname(fileURLToPath(import.meta.url));
const SRC = join(DIR, "_src");
const IMG = join(DIR, "assets", "images");
const OUT = join(DIR, "dist");

/* ---------- business details: edit here, used by the structured data ---------- */
const SITE = "https://www.dsdpaintings.com";
const BIZ = {
  name: "DSD Paintings",
  phone: "+1-919-752-7250",
  email: "dsdpaintings@gmail.com",
  locality: "Severn",
  region: "MD",
  postalCode: "21144",
  geo: { lat: 39.1371, lng: -76.6983 },
  areaServed: [
    { type: "City", name: "Severn, MD" },
    { type: "City", name: "Annapolis, MD" },
    { type: "City", name: "Baltimore, MD" },
    { type: "City", name: "Columbia, MD" },
    { type: "City", name: "Bowie, MD" },
    { type: "City", name: "Glen Burnie, MD" },
    { type: "City", name: "Silver Spring, MD" },
    { type: "City", name: "Washington, DC" },
    { type: "AdministrativeArea", name: "Anne Arundel County, MD" },
    { type: "AdministrativeArea", name: "Howard County, MD" },
    { type: "AdministrativeArea", name: "Prince George's County, MD" },
    { type: "AdministrativeArea", name: "Montgomery County, MD" },
    { type: "AdministrativeArea", name: "Northern Virginia" },
    { type: "State", name: "Maryland" },
    { type: "Country", name: "United States" },
  ],
  sameAs: [
    "https://www.houzz.com/professionals/countertop/dsd-paintings-pfvwus-pf~597470874",
    "https://www.skool.com/school-of-dsd/about",
  ],
};

const founder = {
  "@type": "Person",
  "@id": `${SITE}/#derwin-scott`,
  name: "Derwin Scott",
  jobTitle: "Founder, CEO & Artist",
  worksFor: { "@id": `${SITE}/#business` },
  image: `${SITE}/assets/images/people/derwin-scott.webp`,
  description:
    "Metallic epoxy artist and founder of DSD Paintings. Creating custom floors, countertops and abstract art since 2016 under the motto “Doing Something Different.”",
};

const business = {
  "@type": ["HomeAndConstructionBusiness", "LocalBusiness"],
  "@id": `${SITE}/#business`,
  name: BIZ.name,
  alternateName: "DSD Paintings – Luxury Metallic Epoxy Floors",
  slogan: "Doing Something Different",
  description:
    "Luxury metallic epoxy floors, countertops and custom abstract art by artist Derwin Scott. Serving Maryland, Washington DC and Northern Virginia.",
  url: `${SITE}/`,
  logo: `${SITE}/assets/images/icons/icon-512.png`,
  image: [`${SITE}/assets/images/og-image.jpg`, `${SITE}/assets/images/work/01.webp`, `${SITE}/assets/images/work/05.webp`],
  telephone: BIZ.phone,
  email: BIZ.email,
  priceRange: "$$$$",
  address: {
    "@type": "PostalAddress",
    addressLocality: BIZ.locality,
    addressRegion: BIZ.region,
    postalCode: BIZ.postalCode,
    addressCountry: "US",
  },
  geo: { "@type": "GeoCoordinates", latitude: BIZ.geo.lat, longitude: BIZ.geo.lng },
  areaServed: BIZ.areaServed.map((a) => ({ "@type": a.type, name: a.name })),
  founder: { "@id": founder["@id"] },
  knowsAbout: [
    "Metallic epoxy flooring",
    "Epoxy countertops",
    "Decorative concrete coatings",
    "Custom abstract art",
    "Luxury interior design",
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "DSD Paintings services",
    itemListElement: [
      "Custom metallic epoxy floors",
      "Premiere mansion epoxy floors",
      "Commercial epoxy floors",
      "Epoxy countertops",
    ].map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
  },
  sameAs: BIZ.sameAs,
};

const website = {
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  url: `${SITE}/`,
  name: BIZ.name,
  publisher: { "@id": business["@id"] },
};

const crumbs = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: SITE + path,
  })),
});

const pages = [
  {
    slug: "home",
    out: "index.html",
    path: "/",
    title: "DSD Paintings | Luxury Metallic Epoxy Floors & Custom Art in Maryland",
    description:
      "Custom metallic epoxy floors, countertops and abstract art by artist Derwin Scott. Serving Severn, Annapolis, Baltimore, Washington DC and Northern Virginia. Join the DSD retreat or mentorship.",
    schema: [business, website, founder],
  },
  {
    slug: "get-your-floor",
    out: "get-your-floor/index.html",
    path: "/get-your-floor",
    title: "Get Your Floor | Luxury Metallic Epoxy Flooring in MD, DC & VA — DSD Paintings",
    description:
      "One-of-a-kind luxury metallic epoxy floors, custom poured by artist Derwin Scott. Projects from $15K across Maryland, Washington DC and Northern Virginia. Secure your design consultation.",
    schema: [
      business,
      founder,
      {
        "@type": "Service",
        "@id": `${SITE}/get-your-floor#service`,
        name: "Luxury metallic epoxy flooring",
        serviceType: "Metallic epoxy floor installation",
        description:
          "Custom-poured metallic epoxy floors designed once and never repeated. Each floor is a one-of-a-kind piece of art for homes, mansions and commercial spaces.",
        provider: { "@id": business["@id"] },
        areaServed: business.areaServed,
        offers: {
          "@type": "Offer",
          priceSpecification: { "@type": "PriceSpecification", minPrice: 15000, priceCurrency: "USD" },
        },
      },
      crumbs([["Home", "/"], ["Get Your Floor", "/get-your-floor"]]),
    ],
  },
  {
    slug: "terms-of-service-1",
    out: "terms-of-service-1/index.html",
    path: "/terms-of-service-1",
    title: "Terms of Service — DSD Paintings",
    description: "Terms of Service for dsdpaintings.com, the website of DSD Paintings.",
    schema: [crumbs([["Home", "/"], ["Terms of Service", "/terms-of-service-1"]])],
    priority: "0.3",
  },
  {
    slug: "privacy-policy-1",
    out: "privacy-policy-1/index.html",
    path: "/privacy-policy-1",
    title: "Privacy Policy — DSD Paintings",
    description: "How DSD Paintings collects, uses and protects the information you share on dsdpaintings.com.",
    schema: [crumbs([["Home", "/"], ["Privacy Policy", "/privacy-policy-1"]])],
    priority: "0.3",
  },
];

const read = (p) => readFileSync(join(SRC, p), "utf8");

function includePartials(html, depth = 0) {
  if (depth > 5) throw new Error("Partial include depth exceeded");
  const next = html.replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (_, name) => read(`partials/${name}.html`));
  return next === html ? html : includePartials(next, depth + 1);
}

const escapeAttr = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/* ---------- image sizes (WebP / PNG / JPEG headers, no dependencies) ---------- */
function imageSize(file) {
  const b = readFileSync(file);
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    const chunk = b.toString("ascii", 12, 16);
    if (chunk === "VP8X") return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
    if (chunk === "VP8 ") return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
    if (chunk === "VP8L") {
      const bits = b.readUInt32LE(21);
      return { w: (bits & 0x3fff) + 1, h: ((bits >> 14) & 0x3fff) + 1 };
    }
  }
  if (b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i < b.length) {
      const marker = b[i + 1];
      const len = b.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
        return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
      i += 2 + len;
    }
  }
  throw new Error(`Unknown image format: ${file}`);
}

const dims = (rel) => {
  const { w, h } = imageSize(join(IMG, rel));
  return `width="${w}" height="${h}"`;
};

const schemaTag = (items) =>
  `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": items }).replace(/</g, "\\u003c")}</script>`;

const layout = read("layout.html");

// Empty dist/ (keep the folder itself so a running preview server is not disturbed)
mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) rmSync(join(OUT, f), { recursive: true, force: true });
cpSync(join(DIR, "assets"), join(OUT, "assets"), { recursive: true });

for (const page of pages) {
  let html = layout.replace("{{content}}", () => read(`pages/${page.slug}.html`));
  html = includePartials(html);
  html = html
    .replace(/\{\{img:([\w\/.-]+)\}\}/g, (_, rel) => dims(rel))
    .replaceAll("{{title}}", escapeAttr(page.title))
    .replaceAll("{{description}}", escapeAttr(page.description))
    .replaceAll("{{canonical}}", SITE + page.path)
    .replaceAll("{{site}}", SITE)
    .replaceAll("{{slug}}", page.slug)
    .replaceAll("{{year}}", String(new Date().getFullYear()))
    .replace("{{schema}}", () => schemaTag(page.schema));

  // Mark the current page in the navs
  html = html.replaceAll(`data-nav="${page.slug}"`, `data-nav="${page.slug}" aria-current="page"`);

  const leftover = html.match(/\{\{[^}]*\}\}/);
  if (leftover) throw new Error(`Unreplaced token ${leftover[0]} in ${page.slug}`);

  const outPath = join(OUT, page.out);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, html);
  console.log(`built dist/${page.out}`);
}

// Old Squarespace URLs that people or Google may still have.
for (const [from, to] of [["home", "/"], ["cart", "/"]]) {
  mkdirSync(join(OUT, from), { recursive: true });
  writeFileSync(
    join(OUT, from, "index.html"),
    `<!doctype html><meta charset="utf-8"><title>DSD Paintings</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITE}${to}"><meta http-equiv="refresh" content="0; url=${to}">`
  );
}

// sitemap.xml + robots.txt
const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    (p) =>
      `  <url><loc>${SITE}${p.path}</loc><lastmod>${today}</lastmod><priority>${p.priority || (p.slug === "home" ? "1.0" : "0.9")}</priority></url>`
  )
  .join("\n")}
</urlset>
`;
writeFileSync(join(OUT, "sitemap.xml"), sitemap);
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(
  join(OUT, "site.webmanifest"),
  JSON.stringify(
    {
      name: "DSD Paintings",
      short_name: "DSD",
      start_url: "/",
      display: "browser",
      background_color: "#0b0b0b",
      theme_color: "#0b0b0b",
      icons: [
        { src: "/assets/images/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
        { src: "/assets/images/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
    },
    null,
    2
  )
);
console.log("built sitemap.xml, robots.txt, site.webmanifest, copied assets/");
