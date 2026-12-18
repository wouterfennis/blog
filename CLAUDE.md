# Wouter Compiles IT — Blog (Jekyll / GitHub Pages)

## Project overview

Personal blog migrated from WordPress (`woutercompiles.it`) to **Jekyll** hosted on **GitHub Pages**.
Author: Wouter Fennis — Software Engineer and Scrum Master.

## Repository structure

```text
_posts/          # All blog posts as Markdown files
_projects/       # Project pages (collection, layout project.html)
_config.yml      # Jekyll site configuration (theme, plugins, permalink pattern, default_image)
_data/           # theme.yml (page background), version.yml (release-please), authors.yml
_layouts/        # Page templates; each starts with a comment describing it
_includes/       # Partials (header, head, badges, tiles, breadcrumbs, related posts, ...)
_plugins/        # Build hooks: image sizes + lazy loading, tag pages, linked JSON-LD graph (structured_data.rb), raw Markdown (llms-full.txt and a Markdown copy per post), Mermaid SVGs
_sass/           # site.scss (tokens, base styles) and components.scss; assets/main.scss imports them
assets/js/       # site-nav (mobile menu), theme-toggle, consent, code-copy, post-enhancements, diagram-viewer
assets/diagrams/ # Mermaid diagrams rendered to SVG by `npm run diagrams` (committed, named after the source hash)
category/        # One page per category; also the list of allowed categories for the checks
test/            # Ruby minitest for _plugins (npm run test:ruby; shared setup in test_helper.rb) with generated fixtures
Gemfile          # Ruby gems (jekyll ~4.3, minima theme, feed/seo/sitemap plugins, minitest in the test group)
index.md         # Home page
about.md         # About page
.github/
  workflows/
    deploy.yml          # Build + deploy to GitHub Pages on push to main
    code-quality.yml    # ESLint, Stylelint, tests and image metadata (npm run lint:js, lint:css, test, check:images)
    sonarqube.yml       # SonarQube Cloud analysis with test coverage (config: sonar-project.properties)
    dependency-security.yml # Dependency review on PRs, npm audit + bundler-audit (high and up)
    site-checks.yml     # PR: build, check:site, check:post, pa11y-ci, Lighthouse CI
    markdownlint.yml    # Markdown lint on push and pull request
    release-please.yml  # Release PR and versioning
  dependabot.yml # Monthly grouped dependency update PRs (npm, gems, actions); security updates and alerts are on in the repo settings
docs/            # seo-geo.md (SEO/GEO architecture and how to add a post), identity.md, content-ideas.md, improvement-backlog.md, marketing/ (LinkedIn post per article)
plan/            # Earlier SEO plan (2026-09), superseded by docs/improvement-backlog.md
.claude/
  rules/         # writing-style + language (loaded when touching _posts/), conventional-commits
  agents/        # Subagents (see "Claude Code tooling" below)
  skills/        # Slash commands (see "Claude Code tooling" below)
  hooks/         # lint-md.mjs: runs markdownlint after every Markdown edit
  settings.json  # Shared permissions and hooks
```

## Post file naming & front matter

Posts live in `_posts/` and follow the Jekyll convention:

```text
_posts/YYYY-MM-DD-slug-from-title.md
```

Every post **must** have this front matter block (this is the single source of truth — other files refer here):

```yaml
---
layout: post
title: "Exact title here"
date: YYYY-MM-DD                # must match the filename date
categories: [Category]          # one or more of: Programming, Architecture, CI CD, Scrum
image: /assets/images/YYYY/MM/filename.ext   # same image as the feature image in the body
description: "One or two sentences, max 160 characters, keyword-rich."
tags: [tag one, tag two]        # 4-8 tags, all lowercase, spaces between words
mermaid: true                   # only when the body contains a mermaid code block
---
```

- Optional: `featured: true` (shows the post under Featured articles on the home page), `last_modified_at: YYYY-MM-DD` (set on substantive updates; becomes `dateModified`), `faq:` (list of `question`/`answer` pairs, rendered as a FAQ section with FAQPage JSON-LD), `series: "Name"` (posts with the same name get a series box linking all parts, shown once there are two; `_includes/series-box.html`) and `ai_editing: true` (the author card below the post says the author wrote the post and Claude helped with editing, grammar and spelling; wording in `_includes/author-card.html`).
- `description` is the search snippet and social preview: do not copy the opening paragraph verbatim.
- Categories mirror the original WordPress categories exactly (capitalised as shown above).
  `CI CD` is used without a hyphen (matching the original site's `/category/cicd/` slug).
  Readers see it as `CI/CD`: `category_labels` in `_config.yml` maps front matter values to display names
  for badges, breadcrumbs, "More in" navigation and `articleSection`.

## Permalink pattern

Configured in `_config.yml` as `/:year/:month/:day/:title/` to preserve the original
WordPress URL structure (e.g. `/2025/11/14/my-experience-with-github-copilot-in-an-open-source-project/`).

## Local development

```bash
bundle install
bundle exec jekyll serve --livereload
# Site available at http://localhost:4000
```

## Deployment

Push to `main` → GitHub Actions (`.github/workflows/deploy.yml`) builds with Jekyll and deploys to GitHub Pages automatically.
Enable GitHub Pages in the repo settings under **Pages → Source → GitHub Actions**.

## Theme

Using the **minima** theme (`~> 2.5`) with a custom visual layer. Social links (GitHub, LinkedIn) are configured in `_config.yml` under `minima.social_links`.

- `assets/main.scss` is only glue (Liquid values from `_data/theme.yml`, then imports). Styles live in `_sass/site.scss` (design tokens as CSS variables, base typography, minima overrides) and `_sass/components.scss` (header, badges, tiles, post extras).
- Colours are CSS variables: change the indigo accent, surfaces and category tints once in the `:root` block (and `dark-tokens` mixin) of `_sass/site.scss`. The page background (`--bg`) is the exception: it lives in `_data/theme.yml`, because the `theme-color` meta tags and scripts need the same value. Use the `in-dark` mixin for rules that differ in dark mode.
- Dark mode follows the OS and can be overridden with the header toggle, which cycles system, light and dark (`assets/js/theme-toggle.js`, a light/dark choice saved in `localStorage`, applied early by a script in `_includes/head.html`).
- Fonts are system stacks (sans UI, serif article body); there are no web fonts to load.
- The header shows `header_pages` from `_config.yml`: About, Projects, Topics and Archive. Categories are not in the header: `topics.md` (`/topics/`, `_layouts/topics.html`) lists them with the popular tags, and its `nav_active_layouts` marks Topics as the current section on category, tag and post pages.
- Category badges use `_includes/category-badge.html`; a new category needs a tint in the `$categories` list and the `--cat-*` variables.
- Posts get a reading-progress bar, a contents list and heading anchors from `assets/js/post-enhancements.js`.
- Post components in `_sass/components.scss` (markup in the comment above each): images side by side with `{: .image-pair}` (two) or `{: .image-trio}` (three) under the images, callouts (blockquote starting with **Note**, **Tip**, **Important** or **Warning**) and a chat window (`<figure class="chat">` written as HTML in the post).
- Mermaid diagrams are rendered ahead of the build: `npm run diagrams` writes a light and a dark SVG per diagram to `assets/diagrams/`, and `_plugins/mermaid_diagrams.rb` swaps each block for those images plus the source in a "Diagram as text" `<details>`. Pages load no Mermaid JavaScript; `assets/js/diagram-viewer.js` only adds the larger view (a native `<dialog>`). CI runs `npm run check:diagrams` (no browser needed).
- Allowed categories for the checks come from the `category:` value of the pages in `category/`.
- Google Analytics loads only after opt-in consent: banner in `_includes/consent.html`, logic in `assets/js/consent.js`
  (Global Privacy Control counts as a rejection; Do Not Track only adds a note to the banner), "Cookie settings" in the footer, details on `privacy.md`.
  Update `privacy.md` and bump `VERSION` in `consent.js` when tracking changes, so visitors are asked again.

## Content conventions

- Articles include a **References** section at the bottom linking to external sources.
- Code samples in posts use fenced code blocks with language identifiers (e.g. ` ```csharp `).
- Images are stored locally in `assets/images/YYYY/MM/` and referenced with paths like `![alt](/assets/images/2023/02/filename.webp)`.
  Images in the body are WebP, AVIF or SVG (`check:post` enforces it); only the front matter `image:` is JPEG (or PNG), because it is also the social preview and not every network shows WebP there.
  When adding images for new posts, place them in `assets/images/YYYY/MM/` matching the post date and update the src accordingly.
- Photos must not reveal where we live or who else is in them: no EXIF, XMP or IPTC data (`npm run check:images`, fixed by `npm run images:strip`), and crop or blur readable documents, screens, house numbers, licence plates and other people's faces.
- Posts that are part of a series use a `Part N:` prefix in the title.
- **Diagrams** use [Mermaid](https://mermaid.js.org/) as the standard library. Use a fenced ` ```mermaid ` code block in the post body. Start it with `accTitle:` and `accDescr:` (they become the alt text), run `npm run diagrams` and commit the SVGs, and add `mermaid: true` to the front matter for the larger-view script.

## Markdown quality gate

- All `.md` file changes must pass `npm run lint:md` before completion.
- Prefer fixing lint violations over adding ignore directives.
- Keep Jekyll front matter intact and valid YAML.
- Keep ordered list numbering style consistent to satisfy markdownlint rules.

## Claude Code tooling

Subagents (`.claude/agents/`) edit files directly and report briefly what they changed.
Each has a "Token discipline" section (targeted reads, no re-reads, batched edits); keep it when changing an agent:

- `pre-publish-reviewer` — editorial review (argument, series overlap, repetition, order), then the full pre-publish checklist and SEO pass for one post. Use it before every publish. In coach mode (ask for coaching, or a `-handwritten.md` file) it leaves the prose alone and writes review comments into the post as `<!-- COACH n: ... -->`; `check:post` fails while any are left.
- `content-strategist` — read-only content strategy report across all posts.
- `english-spelling-and-grammar-assistant` — spelling and grammar fixes for a file or text.

Slash commands (`.claude/skills/`), all manually invoked:

- `/new-post <title, category, type, tags>` — scaffold a new post.
- `/post-outline <topic>` — produce a writing brief, creates no files.
- `/create-issue <summary>` — create a GitHub issue with `gh`.
- `/lean-mode [task]` — token-saving working rules for the rest of the session.
- `/post-publish <post>` — draft LinkedIn text, dev.to front matter (canonical URL) and the indexing checklist.
- `/handoff [focus]` — compact session summary so you can `/clear` and continue cheaply.

Token-saving scripts (`.claude/scripts/`, zero-token deterministic work):
`npm run check:post -- <path>` lists checklist violations for one post (exit 1 when any),
`npm run posts:index` prints one line per post (date-slug, categories, title, tags),
`npm run check:site` crawls the built `_site` (links, images, titles, descriptions, H1, JSON-LD, sitemap),
`npm run serve:site` serves `_site` on port 4001 and `npm run check:a11y` then tests every sitemap URL with pa11y-ci in light and dark mode (axe + HTML_CodeSniffer, WCAG 2 AA, config `.pa11yci.cjs` and `.pa11yci-dark.cjs`; set `CHROME_PATH` to your Chrome),
`npm run diagrams` renders new or changed Mermaid diagrams to `assets/diagrams/` with the installed Chrome (`-- --force` re-renders all),
`npm run check:diagrams` fails when a diagram SVG is missing or unused,
`node .claude/scripts/indexnow.mjs --dry-run` shows what the deploy job submits to IndexNow,
`npm run images:optimize` converts PNG, JPEG and GIF over 300 KB (`-- --min-kb 0` for all; front matter images to JPEG, others to WebP: photos lossy, screenshots lossless, GIFs animated) and updates references; it skips an image that has a `.webp` or `.avif` file of the same name, because that is a `<picture>` fallback (the home page banners),
`npm run check:images` fails when an image in `assets/images` contains EXIF, XMP or IPTC data (GPS location, device, author; runs in CI) and `npm run images:strip` removes it in place (colour profiles stay).
`settings.json` denies reads of `node_modules`, `_site`, `vendor`, `.bundle` and the lock files.

Commands: `npm run lint:md` (also runs automatically via a hook after Markdown edits),
`npm run lint:js` (ESLint, `eslint.config.mjs`), `npm run lint:css` (Stylelint on `_sass/`, `.stylelintrc.json`), `npm run lint` (all three),
`npm run audit` (npm audit and bundler-audit, high severity and up; `gem install bundler-audit` first),
`npm test` (Node tests for `.claude/scripts/lib.mjs`, `post-checks.mjs`, `image-metadata.mjs` and `image-optimizer.mjs` and Ruby minitest for the plugins in `_plugins/` (`test/*_test.rb`)),
`npm run test:coverage` (same tests, writes `coverage/` for SonarQube Cloud),
`bundle exec jekyll build` to verify the site builds.

## Code conventions

- Every include, layout, plugin and script starts with a short comment: what it does, its parameters and who uses it.
  Comments explain *why*; keep them when you change the code.
- Browser JS is modern ES (`const`/`let`, arrow functions); ESLint enforces it. Inline scripts only when they must run before first paint.
- All JavaScript follows clean-code rules that `eslint.config.mjs` enforces: braces on every `if`/`else`/loop, on their own lines;
  a JSDoc block (description, `@param` and `@returns` with type and description) on every named function or function assigned to a name;
  small functions (at most 40 lines, complexity 10, 4 parameters, nesting depth 3; tests may be longer); descriptive names, named constants for magic numbers.
- A value used in more than one place gets a single source (`_config.yml`, `_data/`, or the `category/` pages), never a copy.
- Plugin changes come with a test in `test/`; fixtures are generated with sharp (see the test file header).

CI: `.github/workflows/code-quality.yml` runs the linters and tests on every pull request and push to `main`; `.github/workflows/sonarqube.yml` sends the code and coverage to SonarQube Cloud (project `wouterfennis_blog` in the `wouterfennis` organization, the same as TimeForCode; needs the `SONAR_TOKEN` secret); `.github/workflows/site-checks.yml` runs on every pull request (`check:diagrams`, build, `check:site`, `check:post` on changed posts, `check:a11y` and Lighthouse CI with the thresholds in `lighthouserc.json`: performance 0.9, LCP 2.5 s, CLS 0.1); `.github/workflows/dependency-security.yml` runs GitHub's dependency review on pull requests and `npm audit` plus `bundler-audit` on pull requests and pushes to `main` (fails on high or critical). Dependabot alerts, Dependabot security updates, secret scanning and push protection are enabled in the repository settings. More background in `docs/`.
