# SEO and interface improvements

Verified December 9, 2026 against the local production artifact and deployed to Vercel production the same day.

## Production deployment

- Status: READY, production alias https://jancee.vercel.app.
- Deployment: dpl_DNLS6upRtUEgJMteZ2HgsVRkjWgy.
- Uploaded the current workspace, including the SEO and interface changes, with the linked project's authenticated Vercel CLI.
- Rebuilt successfully and reran all 35 Node tests before deployment.
- Verified all 13 production pages, canonical URLs, indexable robots settings, matching stylesheet fingerprints, 23 stylesheet/script/share-image assets, the sitemap, and the Google verification file.
- The production chat endpoint returned HTTP 200 with a grounded EcoPrint answer. Browser checks confirmed the homepage and case-study contents render without horizontal overflow.
- The deployment's runtime error query returned zero records at verification time.
- Google Search Console submission and Google's indexing status were not verified by this deployment.
- Production verification evidence: tmp/production-deploy-verification.json and tmp/production-home-desktop.png.

## Delivered

Google verification update, December 9, 2026: saved the owner's exact GOOGLE_SITE_VERIFICATION token in Vercel's production configuration and redeployed as dpl_8GVw13ac4X74GrGxYAJ4Gc4ZAKo7 (READY). Confirmed exactly one matching meta tag in the server-rendered head of all 13 live public pages. All 35 Node tests passed. Evidence: tmp/google-meta-production-verification.json. Search Console's Verify action remains with the owner. The supplied CNAME host utaygopp7bsu and destination gv-gzc2mkrzm4646l.dv.googlehosted.com were not added: the project only has jancee.vercel.app attached, and no custom domain was supplied or found in this Vercel team.

- Shortened the introduction and made selected work and the résumé the primary actions. Refined typography, spacing, project cards, navigation, focus outlines and touch controls across desktop, tablet and mobile. Kept the blue blueprint design and portrait selector.
- Added technology/project search, combined categories, matching category counts, a live result announcement, recovery from empty results, shareable query parameters, reload and browser Back support. The complete catalog remains present without JavaScript.
- Added case-study breadcrumbs, section links, sticky/collapsible contents, active-section tracking, reading estimates, related work and contact/résumé actions. Long repository paths wrap on narrow screens.
- Added catalog ItemList/CollectionPage and experience CollectionPage structured data, shorter page titles, consistent descriptions, nine distinct 1200 × 630 project share cards, and image sitemap entries. Canonical URLs and preview noindex rules remain covered by regression tests. Sitemap dates use each route’s source dependencies.
- Combined page styles in cascade order, compacted CSS, kept content hashes for immutable caching, and inlined theme initialization. The homepage loads one stylesheet instead of multiple separate style requests.
- Paused offscreen project animations. Byte remains available immediately and begins roaming after visitor interaction. Removed the unsolicited invitation bubble.
- Added a static production preview with clean routes, Brotli/gzip compression and cache headers; production builds still require only Node.js.

## Verification

Mobile Lighthouse against the compressed local preview:

| Category | Score |
| --- | ---: |
| Performance | 98 |
| Accessibility | 100 |
| Best practices | 100 |
| SEO | 100 |

Largest contentful paint: 1.5 seconds. Total blocking time: 130 milliseconds. Cumulative layout shift: 0. These are local lab measurements, not field data or a guarantee of search placement. The preview supplies compression/cache response features; the original basic local server did not, so its performance score is not a comparable before/after benchmark.

- All 35 Node tests pass, covering SEO output, preview indexing, assets, identity, schemas, sitemap, CSS output, assistant retrieval and provider fallback.
- Automated WCAG A/AA scans report no violations on all 13 public routes, plus the mobile homepage in light and dark themes. This is automated coverage, not a claim of full manual accessibility certification.
- All 13 routes have one H1 and pass overflow checks at 320, 390, 768, 1024 and 1440 pixels: 65 route/viewport checks.
- No browser JavaScript errors or missing local assets in the sweep.
- Search, combined filters, empty-state reset, deep links, reload, Back and Escape work. Tablet navigation opens, closes with Escape and restores focus. The catalog, profile, case-study contents and navigation work with JavaScript disabled.
- Visually checked the homepage, catalog and case-study layouts, and reviewed all nine share cards.

The Lighthouse experimental visible-label check still flags text within four decorative project illustrations and the compound Byte/mood label. Those controls have descriptive accessible names; a manual speech-input review remains appropriate. These flags are outside the scored A/AA result and are retained in the raw report.

## Reproduce

    node scripts/build.mjs
    node --test scripts/seo.test.mjs scripts/chat.test.mjs
    node scripts/preview.mjs 4188

Regenerate social cards locally with Python and Pillow:

    python scripts/generate-social-cards.py

Generated PNGs are source assets; Python is not required to deploy. Temporary browser tooling is isolated under ignored tmp/seo-ux-tools/ and adds no production dependency.

Local evidence:

- tmp/seo-ux-verification.json
- tmp/seo-ux-lighthouse-final.report.json
- tmp/seo-ux-lighthouse-final.report.html
