# Contributing

This document explains how to work with this repository so that semantic versioning and GitHub Releases work correctly.

## How versioning works

This repository uses [release-please](https://github.com/googleapis/release-please-action) to automate semantic versioning.
Every commit merged to `main` is read by release-please, which maintains a **Release PR**.
When you merge that Release PR, release-please:

1. Creates a GitHub Release with the new version number.
2. Publishes a changelog listing all commits since the previous release.
3. Tags the commit (e.g. `v1.2.0`).
4. Updates `_data/version.yml` — which causes the site footer to display the new version on the next deploy.

You never need to manage version numbers manually.

## Commit message format (Conventional Commits)

Every commit **must** follow the [Conventional Commits](https://www.conventionalcommits.org/) format:

```text
<type>: <short description>

[optional body]

[optional footer, e.g. BREAKING CHANGE: <description>]
```

### Blog-specific mapping

The same table is used by Claude Code in `.claude/rules/conventional-commits.md`; keep both in sync.

| What you are doing | Commit prefix | Version bump |
| --- | --- | --- |
| Adding a new post | `feat:` | minor — `1.x.0` |
| Updating or significantly expanding an existing post | `feat:` | minor — `1.x.0` |
| Fixing a typo or small edit in an existing post | `fix:` | patch — `1.0.x` |
| Repairing a broken link or image | `fix:` | patch — `1.0.x` |
| Site redesign or any breaking URL change | `feat!:` | major — `x.0.0` |
| Docs, tooling, CI, or Claude Code configuration (no site content change) | `docs:`, `chore:`, `ci:` | none |

`feat!:` signals a breaking change. Alternatively, add `BREAKING CHANGE: <description>` in the commit footer.

### Examples

```text
feat: add post about GitHub Copilot experience in open source
fix: correct incorrect code sample in bicep post
fix: repair broken image link in SQL Server auth post
feat!: redesign site navigation and update permalink structure
```

## The Release PR

After you push a `feat:` or `fix:` commit to `main`, release-please automatically opens (or updates) a PR titled something like:

```text
chore(main): release 1.1.0
```

This PR contains the version bump in `_data/version.yml`, `.release-please-manifest.json`, and the updated `CHANGELOG.md`.

- **Do not close this PR** — release-please will recreate it.
- **Merge it when you are ready to cut a release.** Multiple commits accumulate in a single Release PR; you control the timing.
- After merging, the deploy workflow re-runs automatically and the site is updated.

## Files managed automatically (do not edit manually)

| File | Managed by |
| --- | --- |
| `CHANGELOG.md` | release-please |
| `_data/version.yml` | release-please (via Release PR) |
| `.release-please-manifest.json` | release-please |

Editing these files manually will cause release-please to behave unexpectedly.

## Repository secrets

The Release Please workflow requires a Personal Access Token (PAT) stored as a repository secret.

| Secret name | Purpose |
| --- | --- |
| `RELEASE_PLEASE_TOKEN` | Allows the Release Please GitHub Action to create and update the Release PR. A classic PAT with `repo` scope (or a fine-grained token with **Contents** read/write and **Pull requests** read/write permissions on this repository) is required because the default `GITHUB_TOKEN` is blocked from creating pull requests by the repository's workflow-permission settings. |

To set this up:

1. Go to your GitHub account **Settings > Developer settings > Personal access tokens**.
2. Generate a new token with at least `repo` scope (classic) or the fine-grained permissions listed above.
3. In this repository go to **Settings > Secrets and variables > Actions** and create a secret named `RELEASE_PLEASE_TOKEN` with the token value.

### Token expiry

The token expires (GitHub suggests 90 days by default), and nothing warns you when it does:
the Release Please run on `main` fails, no Release PR appears, and the version stops moving.
Prefer a fine-grained token with a long expiry, and put a reminder in your calendar a week before it ends.

Signs that the token has expired:

- The **Release Please** workflow run fails with `release-please failed: Bad credentials`.
- `gh run list --workflow release-please.yml` shows a row of failed runs after each merge to `main`.

To fix it, generate a new token as described above, replace the value of the `RELEASE_PLEASE_TOKEN` secret,
and re-run the latest failed Release Please run (`gh run rerun <run-id>`) or merge the next pull request.
Release-please then picks up every commit since the last release, so nothing is lost.

## Content and SEO rules

Follow [docs/seo-geo.md](docs/seo-geo.md) when adding or changing posts. A pull request runs the site checks (build, `npm run check:site`, `npm run check:post` on changed posts and Lighthouse CI).

## Local development

```bash
bundle install
bundle exec jekyll serve --livereload
# Site available at http://localhost:4000
```

Linting and tests (the same commands run in CI):

```bash
npm ci
npm run lint          # Markdown, JavaScript and SCSS
npm run lint:md:fix   # auto-fix Markdown where possible
npm test              # Node tests for .claude/scripts, Ruby tests for _plugins
```

## Working with Claude Code

Project instructions live in `CLAUDE.md` and `.claude/`:

- `/new-post`, `/post-outline` and `/create-issue` are slash commands for scaffolding posts, planning them and filing issues.
- Run the `pre-publish-reviewer` agent on a post before publishing it; it fixes front matter, SEO and structure issues directly.
- A hook runs markdownlint after every Markdown edit, so violations are reported while Claude works.
