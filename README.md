# Wouter Compiles IT — Blog

[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=wouterfennis_blog&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=wouterfennis_blog)
[![Code Smells](https://sonarcloud.io/api/project_badges/measure?project=wouterfennis_blog&metric=code_smells)](https://sonarcloud.io/summary/new_code?id=wouterfennis_blog)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=wouterfennis_blog&metric=coverage)](https://sonarcloud.io/summary/new_code?id=wouterfennis_blog)
[![Reliability Issues](https://sonarcloud.io/api/project_badges/measure?project=wouterfennis_blog&metric=software_quality_reliability_issues)](https://sonarcloud.io/summary/new_code?id=wouterfennis_blog)
[![Security Issues](https://sonarcloud.io/api/project_badges/measure?project=wouterfennis_blog&metric=software_quality_security_issues)](https://sonarcloud.io/summary/new_code?id=wouterfennis_blog)
[![Maintainability Issues](https://sonarcloud.io/api/project_badges/measure?project=wouterfennis_blog&metric=software_quality_maintainability_issues)](https://sonarcloud.io/summary/new_code?id=wouterfennis_blog)

Source of [woutercompiles.it](https://woutercompiles.it), the personal blog of Wouter Fennis, built with
[Jekyll](https://jekyllrb.com/) and hosted on GitHub Pages. It was migrated from WordPress; the permalink pattern
`/:year/:month/:day/:title/` keeps every original URL working.

## Quick start

```bash
bundle install
npm ci
bundle exec jekyll serve --livereload   # http://localhost:4000
```

## Checks

| Command | What it does |
| --- | --- |
| `npm run lint` | Markdown, JavaScript (ESLint) and SCSS (Stylelint) lint |
| `npm test` | Node tests for the helper scripts and Ruby tests for the plugins |
| `npm run check:post -- _posts/<file>.md` | Pre-publish checklist for one post |
| `bundle exec jekyll build && npm run check:site` | Crawl the built site for broken links and SEO problems |

The same checks run in GitHub Actions on every pull request. Pushing to `main` builds and deploys the site.

## Where to read more

- [CLAUDE.md](CLAUDE.md): repository structure, post front matter, theme, conventions and tooling (the single source of truth).
- [CONTRIBUTING.md](CONTRIBUTING.md): commit messages, versioning with release-please and repository secrets.
- [docs/seo-geo.md](docs/seo-geo.md): SEO and GEO architecture and how to add a post correctly.
- [docs/improvement-backlog.md](docs/improvement-backlog.md): planned work, split into pull requests.
- [docs/identity.md](docs/identity.md) and [docs/content-ideas.md](docs/content-ideas.md): author bio and post ideas.
