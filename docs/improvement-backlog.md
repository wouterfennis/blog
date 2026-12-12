# Improvement backlog: SEO, GEO, accessibility and UX

Analysis from 2026-12-12 on branch `design/visual-refresh`, split into pull requests.
Start after `design/visual-refresh` is merged, because most PRs touch the same templates and styles.
Each PR branches from `main`, passes `site-checks.yml` and can be merged on its own unless "Depends on" says otherwise.
Priority: **P1** high impact or low effort, **P2** worthwhile, **P3** polish.

## Suggested order

| PR | Title | Priority | Depends on |
| --- | --- | --- | --- |
| 1 | Quick template fixes | P1 | none |
| 2 | Descriptive image alt text | P1 | none |
| 3 | Privacy-friendly analytics | P1 | none |
| 4 | Accessible navigation and post controls | P1 | none |
| 5 | Build-time Mermaid diagrams | P1 | none |
| 6 | Header restructure (no search) | P1 | 4 |
| 7 | Linked structured data | P1 | none |
| 8 | AI and Bing discovery | P2 | none |
| 9 | Image formats and icons | P2 | 2 |
| 10 | Category and tag page content | P2 | 1 |
| 11 | End-of-post actions | P2 | none |
| 12 | Tile and modern CSS polish | P3 | 4 |
| 13 | Stricter quality gates in CI | P2 | 1 to 6 |

## PR 1: Quick template fixes

Branch `fix/template-quick-wins`, commit type `fix:`. Small, low risk, a good first PR.

- [x] **P1** Show "CI/CD" as the visible label (H1, title, badge, breadcrumb); keep the `CI CD` front matter value and the
  `/category/ci-cd/` URL. Drop the "Category: " prefix from the category H1.
- [x] **P1** Home page: replace the visually hidden H1 in `_layouts/home.html` with a visible, descriptive H1; give the
  banner `alt=""`.
- [x] **P1** Add `html { scroll-padding-top: 4.5rem; }` so focused elements are not hidden under the sticky header (WCAG 2.4.11).
- [x] **P3** Remove the `X-UA-Compatible` meta from `_includes/head.html`.
- [x] **P3** Fix `rel="author"` on the site-title link in `_includes/header.html`.
- [x] **P3** Remove the duplicate `google_analytics` key in `_config.yml` (keep the one the include reads).

Done when: no URL changes, `check:site` passes, the CI/CD label reads correctly on home, category, post and 404 pages.

## PR 2: Descriptive image alt text

Branch `fix/image-alt-text`, commit type `fix:`. Touches all posts, so keep it separate from template work.

- [x] **P1** Replace the `Featured image for <slug>` alt text in every post with a description of the image.
- [x] **P1** Use `alt=""` for the tile image in `_includes/post-tile.html` (its link is already `aria-hidden`).
- [x] **P1** Update the rule in `docs/seo-geo.md`, `.claude/skills/new-post`, the `pre-publish-reviewer` agent and
  `.claude/scripts/check-post.mjs` (flag alt text that starts with "Featured image for").

Done when: `npm run check:post` passes for every post and `npm run lint:md` is clean.

## PR 3: Privacy-friendly analytics

Branch `feat/privacy-analytics`, commit type `feat:`. Decided: keep GA4 behind an opt-in consent banner (#65).

- [x] **P1** Load GA4 only after opt-in consent (`assets/js/consent.js`, Consent Mode v2); Global Privacy Control
  counts as a refusal, Do Not Track adds a note to the banner.
- [x] **P1** Add a privacy page (`/privacy/`: what is measured, which tools, cookies, retention, rights) and link it
  in the footer together with a "Cookie settings" button.

Done when: no cookies are set on first visit, and the privacy page is in the sitemap.

## PR 4: Accessible navigation and post controls

Branch `fix/a11y-navigation`, commit type `fix:`.

- [x] **P1** Mobile menu: replace the minima checkbox trick in `_includes/header.html` with
  `<button aria-expanded aria-controls>` and give the hamburger an accessible name (small script).
- [x] **P2** Copy button (`assets/js/code-copy.js`): announce "Copied" through an `aria-live="polite"` region; label code
  regions with the language ("C# code sample").
- [x] **P2** Heading anchors (`assets/js/post-enhancements.js`): keep the `#` link out of the heading's accessible name.
- [x] **P2** Table of contents: insert it after the post header in DOM order and show it as `<details>` below 1100px.
- [x] **P2** Check that tag chips, badges and heading anchors are at least 24×24px (WCAG 2.5.8).

Done when: the menu, copy button and contents list work with keyboard only and with a screen reader (NVDA or Narrator).

## PR 5: Build-time Mermaid diagrams

Branch `feat/static-mermaid`, commit type `feat:`.

- [x] **P1** Render Mermaid to SVG at build time with `mermaid-cli` (light and dark variants), using `accTitle`/`accDescr`
  for the text alternative; remove the jsDelivr script and `_data/mermaid.yml` usage from `_layouts/post.html`.
- [x] **P1** Replace the diagram viewer with a native `<dialog>`, make each diagram a `<button>`, return focus on close
  (`assets/js/mermaid-diagrams.js`).
- [x] Update the Mermaid section in `CLAUDE.md` and `docs/seo-geo.md`, and the build steps in `deploy.yml` and `site-checks.yml`.

Done when: the migration post shows diagrams with JavaScript disabled, in both themes, and the diagram text is in the HTML.

## PR 6: Header restructure (no search)

Branch `feat/topics-header`, commit type `feat:`. Depends on PR 4 (same header markup).
Site search (Pagefind) is deliberately left out (decided 2026-12-12).

- [x] **P2** Header: group the four categories under one "Topics" link to a new topics hub (`/topics/`: categories with
  description and post count, popular tags, link to all tags).
- [x] Close the "search link in the header" item in `VISUAL-REFRESH.md` (file deleted; search is not coming).

Done when: the header fits on one line at 768px and Topics is marked as the current section on category, tag and post pages.

## PR 7: Linked structured data

Branch `feat/structured-data-graph`, commit type `feat:`.

- [ ] **P1** Give the JSON-LD entities fixed `@id`s (`/#person`, `/#website`) and reference them from jekyll-seo-tag output,
  the About page and BlogPosting.
- [ ] **P2** Extend BlogPosting in `_plugins/post_structured_data.rb`: `inLanguage`, `keywords` (tags), `wordCount`,
  `isPartOf` (series), `image` as `ImageObject` with dimensions.
- [ ] **P2** Emit `og:image:width` and `og:image:height`.
- [ ] **P2** Project pages: replace the microdata in `_layouts/project.html` with `SoftwareSourceCode` JSON-LD
  (`codeRepository`, `programmingLanguage`, `author`).
- [ ] **P2** Add certification verification links (Credly or Microsoft Learn) to the About page and `hasCredential.url`.
- [ ] **P3** Note in `docs/seo-geo.md` that FAQ rich results only show for government and health sites in Google;
  keep `faq:` for AI extraction. Update the structured data table.

Done when: Google's Rich Results Test and the Schema.org validator report no errors for a post, the About page and a project.

## PR 8: AI and Bing discovery

Branch `feat/ai-discovery`, commit type `feat:`.

- [ ] **P2** Publish a Markdown version of each post (`/…/slug/index.md`, reusing `_plugins/raw_markdown.rb`) and add
  `<link rel="alternate" type="text/markdown">` to the post head.
- [ ] **P2** `llms.txt`: list all posts instead of the latest 10.
- [ ] **P2** Add an IndexNow ping to `deploy.yml` (key file in the site root).
- [ ] **P3** `robots.txt`: consider `DuckAssistBot`, `MistralAI-User` and `Meta-ExternalFetcher`.
- [ ] Manual, no code: verify the site in Bing Webmaster Tools and submit the sitemap.

Done when: `/…/slug/index.md` is served for every post and the IndexNow step succeeds on deploy.

## PR 9: Image formats and icons

Branch `feat/image-formats`, commit type `feat:`. Depends on PR 2 (same post lines).

- [ ] **P2** Social preview images: convert the PNG/WebP `image:` values to JPEG at 1200×630
  (`Sonarqube.webp`, `Azure-SQL-MI.png`, `bicep.png`, `Wheel_of_Fortune_logo-3.png`).
- [ ] **P2** Hero banner: convert to AVIF/WebP; avoid loading the light banner in dark mode.
- [ ] **P2** Favicon set: `apple-touch-icon`, PNG fallback, `site.webmanifest`.

Done when: the LinkedIn Post Inspector shows correct previews and Lighthouse reports no oversized images.

## PR 10: Category and tag page content

Branch `feat/topic-pages`, commit type `feat:`. Mostly writing; depends on PR 1 (CI/CD label).

- [ ] **P2** Category pages: add a 150 to 300 word introduction (pillar content) to each file in `category/`.
- [ ] **P2** Tag pages: `noindex` (and leave out of the sitemap) until a tag has 4 or more posts, in `_plugins/tag_pages.rb`.

Done when: every category page has unique intro text and `check:site` passes.

## PR 11: End-of-post actions

Branch `feat/post-engagement`, commit type `feat:`.
Comments are deliberately left out: no giscus or other comment system (decided 2026-12-12).

- [ ] **P2** End-of-post call to action: RSS link and share links (plain links, no third-party scripts).
- [ ] **P2** Check that the About page does not invite comments on posts; point feedback to the existing contact options.

Done when: every post ends with the RSS and share links, and the About page and the post layout tell the same story
about feedback.

## PR 12: Tile and modern CSS polish

Branch `feat/ui-polish`, commit type `feat:`. Depends on PR 4 (same scripts and styles).

- [ ] **P2** Post tiles: make the whole card clickable (stretched link); use `description` instead of the excerpt.
- [ ] **P3** `@view-transition { navigation: auto; }` for smooth page changes (off for reduced motion).
- [ ] **P3** `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs.
- [ ] **P3** Reading progress bar with a CSS scroll-driven animation, with the script as fallback.
- [ ] **P3** Speculation Rules to prefetch post links.
- [ ] **P3** Theme toggle with three states: light, dark, system.
- [ ] **P3** Truncate the last breadcrumb item (long post titles wrap on mobile).

Done when: no visual regressions in light and dark mode at 375px, 768px and 1280px.

## PR 13: Stricter quality gates in CI

Branch `ci/quality-gates`, commit type `ci:`. Last, after the fixes above, so the new gates pass.

- [ ] **P2** Add `pa11y-ci` or axe to `.github/workflows/site-checks.yml`.
- [ ] **P3** Raise the Lighthouse performance threshold to 0.9 and add LCP/CLS assertions in `lighthouserc.json`.

Done when: the workflow is green on `main` with the new thresholds.

## Not a PR: ongoing content work

- [ ] **P2** Add a dated "Tested with …" version line to technical posts when they are next updated (`last_modified_at`).
- [ ] **P3** Plan series per category with the `content-strategist` agent to build topical authority.
