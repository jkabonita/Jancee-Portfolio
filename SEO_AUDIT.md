# Portfolio SEO production audit — December 8, 2026

## Follow-up: professional profile and AI search source clarity

Latest production deployment: dpl_FXa3NHoNGjR6P2VRfV3M411P53SN — READY.

- Added `/about`, a static professional profile with education, location, development experience, project documentation, community-service references and exact personal profile links. Its text is available in the initial HTTP response.
- Added `scripts/profile.mjs` and `assets/css/profile.css`; updated `scripts/build.mjs` to render the page. Updated navigation in `index.html`, `projects.html`, `experience.html` and `404.html`, plus an explicit profile link in the homepage About section.
- Updated `scripts/seo.mjs` with shared Person/WebSite entities, a ProfilePage for the visible biography, the owner's name as the site-name signal, known aliases, case-study author links and CreativeWork references to each project's actual repository. Community-project attribution remains in the articles; the new author property identifies authorship of the case study, not sole authorship of every underlying project.
- Expanded `scripts/seo.test.mjs` to check that visible profile facts and identity/project references agree with structured data. All five checks pass. The public sitemap contains 13 canonical pages, including `/about`.
- Desktop and 390px mobile profile renders were visually checked; no horizontal overflow or browser errors were detected. Live HTTP checks passed for all 13 public pages, sitemap, robots and both favicon formats. A bounded runtime error query for the deployment returned zero records.
- Updated README.md with profile maintenance and indexing information. The earlier favicon follow-up added public `favicon.ico`, `favicon-96x96.png` and `apple-touch-icon.png` files, root-relative icon links on all pages and build copying for these files.
- Search Console was not changed. An attempt to inspect its existing Chrome tab was stopped by browser control because it could not verify whether the current URL was allowed. No Search Console indexing request or AI visibility setting change is claimed.

Next owner action: request indexing for the homepage and `/about` in Search Console and resubmit the sitemap. Keep the portfolio URL on the public GitHub and LinkedIn profiles consistent. AI Mode citations and search-result labels remain Google's decisions; this audit verifies the deployed source, not a ranking or citation outcome.

The sections below record the initial SEO deployment and its verification.

Production: https://jancee.vercel.app

Deployment: dpl_DWCvVq767tqwVFG8BxNogBCJLt7b — READY, production.

The canonical domain was confirmed by the owner as https://jancee.vercel.app. The shared https://vercel.app domain from the initial request was replaced with this confirmed portfolio domain. Person.image points to the actual public portrait, and Person.sameAs contains the owner's exact GitHub, LinkedIn, Facebook, Instagram and TikTok profiles rather than organization profiles or a generic GitHub homepage.

## File-by-file changelog

| File | Change |
| --- | --- |
| index.html | Descriptive alt text for character selector thumbnails, technology icons, project logos and DEJAVOTE screenshot; native case-study permalinks; clean internal navigation; removed the unpopulated lightbox image. |
| projects.html | Native case-study permalinks, descriptive project-image alt text, clean internal navigation, and no unpopulated lightbox image. |
| experience.html | Native project permalinks, clean internal navigation, and no unpopulated lightbox image. |
| 404.html | Updated internal navigation to canonical clean routes. The noindex policy is retained. |
| assets/js/index-interactions.js | Mounts a photo image only after a nonempty URL is selected, supplies meaningful alt text and dimensions, and removes the image on close. Native case-study links navigate to static pages. |
| assets/js/projects-interactions.js | Same conditional image lifecycle and native link behavior; enhances static case-study photo links with the existing accessible viewer. |
| assets/js/experience-interactions.js | Same conditional image lifecycle and native link behavior, including certificate and experience photo viewers. |
| assets/js/project-data.js | Resolves project gallery and organization-image URLs from the site root so nested case studies load their assets correctly. |
| assets/js/project-sharing.js | Shares dedicated case-study URLs; prevents legacy query parameters from opening a redundant modal over a static article. |
| assets/css/case-study.css | Responsive, theme-aware styles for the generated case-study articles. |
| scripts/seo.mjs | Central canonical domain; exact homepage title; 157-character description; Open Graph and Twitter metadata; optional escaped Google verification token; Person/WebSite JSON-LD; static project rendering; preview indexing rules; sitemap and robots generation. Replaces old structured data in rendered pages to avoid duplicate Person entities. |
| scripts/build.mjs | Integrates SEO rendering into the existing dependency-free build; generates nine case studies, robots.txt and sitemap.xml in dist/ while retaining asset fingerprinting. |
| scripts/seo.test.mjs | Four regression checks covering built HTML, canonical URLs, static project content, image attributes and files, JSON-LD, sitemap, robots, preview blocking, and Google token escaping. |
| vercel.json | Permanent redirects from the nine known legacy project query URLs to dedicated case-study routes. |
| .env.example | Documents the optional GOOGLE_SITE_VERIFICATION build variable. |
| README.md | Documents the SEO build, static case studies, preview policy, checks and Search Console setup. |
| SEO_AUDIT.md | This change and verification record. |

The existing google2edc9d3a34204773.html verification file appeared in the shared workspace during the audit. It was preserved, included by the HTML build, and verified publicly. Other pre-existing edits were preserved; no Git commit or push was made.

## Build and browser verification

- node scripts/build.mjs — passed.
- node --test scripts/seo.test.mjs — 4 passed, 0 failed.
- Syntax checks for the three edited interaction scripts — passed.
- Desktop homepage and case study, plus 390px mobile case study — rendered without horizontal overflow or detected browser errors.
- EcoPrint photo viewer — mounts exactly one image with its source description and dimensions; Escape closes the viewer and removes the image.
- Built images across all public pages have nonempty source/alt attributes and explicit width/height. Case-study article content is present in the HTTP response before JavaScript runs.
- Explicit preview/development environment checks produce Disallow: / and noindex, nofollow. Production produces Allow: / and index, follow, max-image-preview:large.
- vercel build --prod on Windows encountered EPERM while creating symlinks in Vercel's CLI builder cache. The project's own local production build passed. vercel --prod --yes then succeeded using Vercel's remote build; its build logs confirm output generation and deployment completion.
- Post-deployment runtime error query for this deployment returned zero records in the 15-minute query window. This is a bounded observation, not a guarantee about future traffic.

## Live HTTP verification

| Endpoint | Result |
| --- | --- |
| / | 200; exact title, 157-character description, canonical, OG/Twitter metadata, one JSON-LD graph containing Person and WebSite; no empty lightbox image. |
| /robots.txt | 200; User-agent: *, Allow: /, and absolute sitemap URL. |
| /sitemap.xml | 200; valid XML with 12 canonical public URLs, lastmod and priority values. |
| /projects | 200; unique metadata and native case-study links. |
| /experience | 200; unique metadata. |
| /projects/dejavote | 200; static article and unique metadata. |
| /projects/prodaxsys | 200; static article and unique metadata. |
| /projects/ecoprint | 200; static article and unique metadata. |
| /projects/gramatecha | 200; static article and unique metadata. |
| /projects/masroplan | 200; static article and unique metadata. |
| /projects/buyo-leaf | 200; static article and unique metadata. |
| /projects/sk-management | 200; static article and unique metadata. |
| /projects/ssc-website | 200; static article and unique metadata. |
| /projects/mtk-toolkit | 200; static article and unique metadata. |
| /google2edc9d3a34204773.html | 200 after clean-URL redirect; expected Google verification content. |
| /projects?project=ecoprint | Redirects to the static EcoPrint route. Vercel preserves the legacy query parameter; canonical excludes it. |
| /projects.html?project=dejavote | Redirects to the static DEJAVOTE route. Canonical excludes the preserved legacy query parameter; no redundant dialog opens. |
| /seo-audit-missing-page | 404. |

## Search Console follow-up

GOOGLE_SITE_VERIFICATION is supported but was not set in the project's production environment during this audit. The already-deployed HTML verification file provides an alternative verification method. Complete verification in Google Search Console, then submit https://jancee.vercel.app/sitemap.xml and request indexing of the homepage. Search indexing and appearance in Google's AI experiences are determined by Google and were not established by this deployment audit.
