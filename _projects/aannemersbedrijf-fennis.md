---
title: "Fennis Aannemersbedrijf website"
description: "A fast, dependency-free static website for a family construction company in Hilversum: plain HTML, CSS and JavaScript on GitHub Pages, with consent-first analytics."
github_url: "https://github.com/wouterfennis/Aannemersbedrijf-Fennis-Website"
image: /assets/images/projects/aannemersbedrijf-fennis.jpg
image_alt: "Home page of the Fennis Bouw- en Aannemersbedrijf website"
tags: [html, css, javascript, github pages, seo, lighthouse, sonarqube]
order: 6
related_posts:
  - /2026/03/29/migrate-your-blog-towards-github-pages/
---

## About this project

Fennis Bouw- en Aannemersbedrijf is a family construction company in Hilversum, founded in 1963. This repository holds its website, live at [aannemersbedrijf-fennis.nl](https://aannemersbedrijf-fennis.nl/). The site is in Dutch and presents the services, completed projects, the company history and the contact details of the business.

The site is deliberately simple: plain HTML, one stylesheet and one small script, with no framework, no build step and no external dependencies. That keeps it fast, cheap to host and easy to maintain years from now, by anyone who can edit an HTML file. The README is written as a maintenance manual for exactly that person.

Simple does not mean unchecked. Every pull request runs Lighthouse CI against all pages and SonarQube Cloud analyses the HTML, CSS and JavaScript, the same quality gates I use for this blog.

## Key features

- Plain HTML, CSS and JavaScript: no framework, no bundler, no CDN, system font stack
- Hosted on GitHub Pages with a custom domain
- Local SEO groundwork: `GeneralContractor` JSON-LD with an aggregate rating, Open Graph tags, canonical URLs, sitemap and `robots.txt`
- An `llms.txt` summary for AI assistants
- Google Analytics only after opt-in consent; Global Privacy Control counts as a rejection
- Lighthouse CI on every pull request with thresholds for performance, accessibility, SEO and best practices
- SonarQube Cloud analysis on every pull request and push to `main`
- A PowerShell script that strips metadata from project photos before they are published

## Getting started

There is nothing to build. Clone the repository and serve the folder with any static file server:

```powershell
git clone https://github.com/wouterfennis/Aannemersbedrijf-Fennis-Website.git
cd Aannemersbedrijf-Fennis-Website
npx serve .
```

See the [README](https://github.com/wouterfennis/Aannemersbedrijf-Fennis-Website#readme) (in Dutch) for the page structure and the common maintenance tasks.
