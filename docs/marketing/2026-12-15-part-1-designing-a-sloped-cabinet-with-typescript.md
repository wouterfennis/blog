# LinkedIn post: Part 1: Designing a sloped cabinet with TypeScript

Post: `_posts/2026-12-15-part-1-designing-a-sloped-cabinet-with-typescript.md`

Canonical URL: <https://woutercompiles.it/2026/12/15/part-1-designing-a-sloped-cabinet-with-typescript/>

## Post text

```text
I wanted drawers behind the knee wall in our attic. I had never built a cabinet, so I asked Claude for a design.

The first design looked impressive, but it had a straight back. A knee wall slopes. One sentence from me, and Claude replied: "Then my design is wrong."

Reading Claude's reasoning, I noticed it was writing a program to make those drawings. So I took the program instead of the answer, moved it to Claude Code on my own machine and treated it like any codebase: snapshot tests first, then refactoring, then replacing the hardcoded assumptions, and finally moving it from JavaScript to strict TypeScript.

A property test now runs 2,000 random attics through it. 442 became a cabinet. The other 1,558 were refused with a message that names the limit, such as a drawer slide that is too long for the roof slope. None broke the program.

I can't judge a saw cut yet, but I can judge software. Part 1 is the design; in part 2 the plunge saw comes out.

https://woutercompiles.it/2026/12/15/part-1-designing-a-sloped-cabinet-with-typescript/

#TypeScript #ClaudeCode #PropertyTesting #Woodworking #DIY
```

Image: attach `assets/images/2026/12/slopespace-overview.jpg` instead of relying on the link preview.
Alternative: a carousel with the three generated cabinets (`slopespace-random-wide.webp`, `-narrow.webp`, `-deep.webp`,
exported as JPEG or PNG, because LinkedIn does not accept WebP).

Optional first comment:

```text
Slopespace is open source, so you can generate a cabinet for your own attic: https://github.com/wouterfennis/slopespace

Earlier I wrote about working with GitHub Copilot agents on an open-source project: https://woutercompiles.it/2025/11/14/my-experience-with-github-copilot-in-an-open-source-project/. The difference this time: I didn't know the domain.
```
