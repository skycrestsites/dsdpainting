# DSD Paintings — www.dsdpaintings.com

Hand-coded rebuild of the DSD Paintings Squarespace site. It is plain HTML, CSS and JavaScript with no frameworks and no npm dependencies. A small Node script assembles the pages.

```
node build.mjs          # builds everything into dist/
npm run dev             # build + preview at http://localhost:8080
```

Deploys on Vercel with no extra setup: `vercel.json` runs `node build.mjs` and serves `dist/`.

## Pages

| URL | Source |
| --- | --- |
| `/` | `_src/pages/home.html` |
| `/get-your-floor` | `_src/pages/get-your-floor.html` |
| `/terms-of-service-1` | `_src/pages/terms-of-service-1.html` |
| `/privacy-policy-1` | `_src/pages/privacy-policy-1.html` |

The URLs match the old Squarespace site, so existing links and ads keep working. `/home`, `/cart`, `/terms` and `/privacy` redirect.

## Where to edit

| What | File |
| --- | --- |
| Page titles, meta descriptions, structured data (business info, service area, phone) | `build.mjs` (`BIZ`, `pages`) |
| `<head>`, social tags, fonts | `_src/layout.html` |
| Menu bar | `_src/partials/header.html` |
| Footer | `_src/partials/footer.html` |
| “As seen on” logo strip | `_src/partials/press.html` |
| “Your home wasn’t built to blend in” banner (home) | `_src/partials/cta-band.html` |
| Consultation quiz form (GHL webhook + booking calendar) | `_src/partials/quote-quiz.html` |
| Meta Pixel + ad attribution capture | `_src/partials/tracking-head.html` |
| LeadConnector chat widget | `_src/partials/tracking-body.html` |
| Styles | `assets/css/styles.css` |
| Menu, scroll effects, carousel, lazy video | `assets/js/main.js` |

Images live in `assets/images/` (WebP) and videos in `assets/video/` (MP4 + poster). If you add an image, use `{{img:folder/file.webp}}` inside the `<img>` tag. The build fills in its width and height.

## Tracking (unchanged from the old site)

- **Meta Pixel** `1248842606614853`: PageView on every page, and Lead when the quiz posts `form-submitted`.
- **Ad attribution**: `ad_*`, `utm_*`, `fbclid`, `gclid` and `msclkid` are kept for the whole visit and sent with the quiz.
- **Quiz**: posts to the same LeadConnector webhook and opens the same booking calendar.
- **LeadConnector chat widget**: `6a395b7c5755e5e7c23feb9c`.

## SEO

- Each page has a unique title and description targeting luxury metallic epoxy flooring in Maryland, DC and Virginia.
- Each page also has canonical, Open Graph and Twitter tags, plus geo meta for Severn, MD.
- JSON-LD covers `HomeAndConstructionBusiness`/`LocalBusiness` (service area, founder, services), `Person` (Derwin Scott), `Service` (from $15K) and breadcrumbs.
- The build generates `sitemap.xml` and `robots.txt`.
- All headings are real text (the old hero was an image), and every image has descriptive alt text.

## Before going live

1. **Confirm the business location and service area.** Severn, MD 21144 comes from the public Houzz listing. Update `BIZ` in `build.mjs` and the footer/service-area text if it should be different.
2. Point the `dsdpaintings.com` domain at Vercel, then submit `https://www.dsdpaintings.com/sitemap.xml` in Google Search Console.
3. Make sure the Google Business Profile uses the same name, phone and area as the site.
