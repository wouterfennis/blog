---
layout: page
title: Privacy and cookies
description: "How Wouter Compiles IT handles your data: optional Google Analytics only with your consent, no advertising, and how to change your choice."
permalink: /privacy/
last_modified_at: 2026-12-12
---

This blog is a personal, non-commercial website. I only measure visits with Google Analytics when you say yes,
I never sell your data and I do not use it for advertising.

## Who is responsible

{{ site.author.name }}, the Netherlands, is the controller for the personal data described on this page.
You can reach me at [{{ site.privacy_email }}](mailto:{{ site.privacy_email }}) for any question or request about your data.

## What happens without your consent

- **Hosting:** the site is hosted on GitHub Pages. GitHub processes technical data such as your IP address
  to deliver the pages and keep the service secure, and is responsible for those server logs itself.
  GitHub, Inc. is based in the United States and certified under the EU-US Data Privacy Framework.
  See the [GitHub General Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).
- **Diagrams:** posts with diagrams load the Mermaid library from the jsDelivr CDN, which receives your IP
  address to deliver the file. jsDelivr uses CDN providers with servers worldwide, including outside the EU.
  See the [jsDelivr privacy policy](https://www.jsdelivr.com/terms/privacy-policy-jsdelivr-net).
- **Your settings:** your theme (light or dark) and your cookie choice are stored in your own browser
  (`localStorage`). They are never sent to me or to anyone else.

The legal basis for hosting and diagrams is my legitimate interest in delivering a working website
(Article 6(1)(f) GDPR). Storing your settings is strictly necessary for features you ask for.

## Google Analytics, only with your consent

If you click **Accept** in the cookie banner, I use Google Analytics 4 to understand which posts are read and how
visitors find the blog. Until then, no Google script is loaded and no Google cookie is set.

- **Provider:** Google Ireland Limited, with Google LLC (United States) as sub-processor.
- **Data:** pages you visit, the referring page, browser and device type, screen size and an approximate
  location derived from your IP address. Google Analytics 4 does not log or store IP addresses.
  It also records how you use a page: scrolling to the end, clicks on links to other sites, file downloads,
  plays of embedded videos, site searches and use of forms.
- **Settings:** Google signals and ad personalisation are switched off. The data is not used for advertising
  and not combined with your Google account.
- **Legal basis:** your consent (Article 6(1)(a) GDPR and Article 11.7a of the Dutch Telecommunications Act).
- **Retention:** event data is kept for 2 months, and data linked to your visitor ID for 2 months after
  your last visit. Google then deletes it.
- **Transfers:** Google LLC is certified under the EU-US Data Privacy Framework, which covers transfers to the United States.

| Cookie | Set by | Purpose | Expires |
| --- | --- | --- | --- |
| `_ga` | Google Analytics | Distinguishes visitors with a random ID | 13 months after your last visit |
| `_ga_<container-id>` | Google Analytics | Keeps the session state | 13 months after your last visit |

You are not required to give any personal data: if you reject analytics, the blog works exactly the same.
I do not use your data for automated decision-making or profiling.

## Changing your choice

- Use **Cookie settings** at the bottom of every page to accept or reject at any time. Rejecting deletes the Google Analytics cookies.
- If your browser sends a **Global Privacy Control** signal, I treat it as a rejection and do not show the banner.
  You can still accept through Cookie settings.
- If your browser sends **Do Not Track**, the banner mentions it and analytics stay off unless you accept.
  Nothing is loaded before you choose either way.
- Your choice is remembered for 12 months, after which the banner asks again.

## Your rights

Under the GDPR you have the right to access, correct or delete your personal data, to restrict or object to
its processing, to data portability and to withdraw consent at any time. Email me to use these rights.
Analytics data is pseudonymous, so I usually cannot link it to you unless you give me your cookie ID.
You can also complain to the Dutch Data Protection Authority ([Autoriteit Persoonsgegevens](https://autoriteitpersoonsgegevens.nl/))
or the authority in your own country.

## Visitors from the United States

I do not sell personal information and do not share it for cross-context behavioural advertising, as defined by
the California Consumer Privacy Act (CCPA/CPRA) and similar state laws. Global Privacy Control is honoured as an
opt-out signal, as described above. Residents of California and other US states with privacy laws can ask me to
access or delete their personal information by email; I will not treat you differently for doing so.

## Children

This blog is not directed at children under 16, and I do not knowingly collect their personal data.

## Changes

When this page changes, the date below is updated. If the purposes of analytics change, the cookie banner asks for your consent again.

Last updated: {{ page.last_modified_at | date: "%B %-d, %Y" }}.
