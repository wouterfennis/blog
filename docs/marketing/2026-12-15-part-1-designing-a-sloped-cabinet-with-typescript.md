# LinkedIn post: Part 1: Designing a sloped cabinet with TypeScript

Post: `_posts/2026-12-15-part-1-designing-a-sloped-cabinet-with-typescript.md`

Canonical URL: <https://woutercompiles.it/2026/12/15/part-1-designing-a-sloped-cabinet-with-typescript/>

## Post text

```text
Behind the knee wall in our attic is a triangle of space you can only reach on your knees. I wanted drawers there. I had never built a cabinet.

So I did what a software engineer often does: let's automate it!

Claude gave me a first design, but the code it wrote to draw that design was more useful than the design itself. I took the code to Claude Code and treated it like any legacy codebase: snapshot tests first, then refactoring, then replacing the hardcoded assumptions with real input, and finally strict TypeScript.

The result is Slopespace. Give it the dimensions of your attic and it produces a drawing book: exploded views, a cut list and a plywood sheet layout that uses 87% of the sheet. Ready to take to the workshop!

What surprised me: building it taught me carpentry. I didn't ask Claude for answers, I asked how you get to them. Why does the saw blade tilt 46.2°? What happens to the structure if the drawers get deeper?

I can't judge a saw cut yet, but I can judge software. Part 1 is the design; in part 2 the plunge saw comes out.

https://woutercompiles.it/2026/12/15/part-1-designing-a-sloped-cabinet-with-typescript/

#TypeScript #ClaudeCode #Refactoring #Woodworking #DIY
```

Image: attach the exploded view (`assets/images/2026/12/slopespace-exploded-view.webp`, exported as JPEG or PNG,
because LinkedIn does not accept WebP) instead of relying on the link preview.
Alternative: a carousel with the exploded view and the sheet layout (`slopespace-sheet-layout.webp`), or
`slopespace-overview.jpg` as a single image.

Optional first comment:

```text
Slopespace is open source, so you can generate a cabinet for your own attic: https://github.com/wouterfennis/slopespace

Earlier I wrote about working with GitHub Copilot agents on an open-source project: https://woutercompiles.it/2025/11/14/my-experience-with-github-copilot-in-an-open-source-project/. The difference this time: I didn't know the domain.
```
