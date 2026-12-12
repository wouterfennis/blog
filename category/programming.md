---
layout: category
title: "Programming"
category: "Programming"
description: "All my blog posts about programming in general, often C# / .NET related."
image: /assets/images/blog-banner.png
permalink: /category/programming/
---

Most of my working days are spent in .NET and C#, so that is where most of these posts come from. I write them
when I have solved something that took longer than it should have, or when a library made a problem much smaller
than I expected. They are practical: a concrete scenario, the code that solved it and the trade-offs I ran into.

Testing is a recurring theme. In [snapshot testing with Verify]({% post_url 2023-03-27-snapshot-testing-with-verify %})
I replace long lists of assertions with a single readable snapshot. Another theme is how services talk to each other:
[distributing your API definition as a NuGet client]({% post_url 2024-03-09-distributing-your-api-definition-as-a-nuget-client %})
shows how to generate a typed C# client with NSwag, and
[client certificate authentication in ASP.NET]({% post_url 2024-06-16-client-certificates-in-asp-net %}) secures
back-end-to-back-end calls with mutual TLS.

Security on Azure also shows up here, for example in
[SQL Server authentication with managed identities]({% post_url 2023-04-19-sql-server-authentication-and-authorization-on-azure-with-managed-identities %}).
More recently I have been working with AI coding agents: in
[my experience with GitHub Copilot in an open-source project]({% post_url 2025-11-14-my-experience-with-github-copilot-in-an-open-source-project %})
I act as the architect while Copilot writes the code.

If you are new to the blog, start with one of those posts. Each one stands on its own and ends with references
for further reading.
