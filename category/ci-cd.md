---
layout: category
title: "CI/CD"
category: "CI CD"
description: "All my blog posts about setting up and maintaining Continuous Integration and Continuous Deployment within a project."
image: /assets/images/blog-banner.png
permalink: /category/ci-cd/
---

A change is only done when it runs in production, and the pipeline is what gets it there. These posts are about
building and maintaining that pipeline: mostly Azure DevOps YAML pipelines and GitHub Actions, combined with
infrastructure as code on Azure. I care about pipelines that give fast, honest feedback and that the whole team
understands, not only the person who wrote them.

A good place to start is
[getting .NET code coverage into SonarQube from Azure DevOps]({% post_url 2023-02-18-getting-code-coverage-to-sonarqube %}),
which walks through the test result and coverage files SonarQube needs. For infrastructure,
[handling environment-specific settings in Bicep]({% post_url 2023-05-21-bicep-and-environment-specific-requirements %})
shows how to keep differences between test and production in one place instead of scattered conditions.
[SQL Server authentication with managed identities]({% post_url 2023-04-19-sql-server-authentication-and-authorization-on-azure-with-managed-identities %})
automates database users and roles from the pipeline, so nobody needs a password.

Quality gates do not stop at code. In
[Markdownlint: a developer's best friend]({% post_url 2025-05-19-markdownlint-a-developers-best-friend-for-cleaner-markdown %})
I lint documentation in CI, and in
[migrating a WordPress blog to GitHub Pages]({% post_url 2026-03-29-migrate-your-blog-towards-github-pages %})
I describe how this blog itself is built and deployed by GitHub Actions on every push.
