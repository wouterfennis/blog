# Outline: Building a sloped cabinet with JavaScript (series)

Writing brief for a two-part series about [Slopespace](https://github.com/wouterfennis/slopespace), a generator that
turns a few dimensions into a complete drawing book for a drawer cabinet under a sloped roof (a "knieschot", knee wall).

Status (2026-12-18): Part 1 is being handwritten in
`_posts/2026-12-15-part-1-designing-a-sloped-cabinet-with-javascript.md`. Part 2 waits for the physical build.
This replaces the earlier four-part outline (still in git history).

## Series

| Part | Focus                                                                        |
| ---- | ---------------------------------------------------------------------------- |
| 1    | The design: from an AI chat answer to a tested program and a drawing book    |
| 2    | The build, installation and learnings: does the design survive the workshop? |

## Part 1: Designing a sloped cabinet with JavaScript

**Thesis:** I cannot verify a carpentry design I have never built, but I can verify software. So I turned the design
into a program and tested that first.

1. **Opening hook**
   - The question "can I build a program with AI that finalises the design?" works. Add one sentence that this is
     part 1 of 2 (design now, build in part 2); series posts require it.
   - The attic, the knee wall and why drawers beat crawling.
2. **Feature image:** the drawing-book overview sheet (`/assets/images/2026/12/slopespace-overview.jpg`).
3. **Why self-made?**
   - A slope means nothing fits off the shelf. Woodworking experience, but never a cabinet.
4. **Give me the program, not the answer**
   - Asked Claude what it needed; dimensions, materials and limits went in.
   - **Missing beat:** the first design ignored the slope. Claude drew a box with a straight back. "A knee wall slopes
     at the back." "Then my design is wrong." Domain knowledge versus AI assumptions, in one sentence.
   - The turning point: the drawings were the output of a program, so ask for the program.
5. **The plan**
   - Link to the Copilot post: there I knew the domain, here I did not.
   - The five steps: snapshot tests, clean code, more coverage, architecture, replacing hardcoded assumptions.
   - Optionally one short code sample (a test on random dimensions or a validation rule).
6. **Learning carpentry from software**
   - Back to Claude to research carpentry and avoid beginner mistakes.
   - The drawing book: views, joints, drawer spacing, material list.
   - Measuring again in the attic with the drawing book.
   - Asking for the process, not the answer.
7. **What the tests cannot tell me** (new section, fills the current empty gap)
   - Tests prove the model is consistent with itself and with my rules. They do not catch a slide that is 2 mm off,
     wood that moves or a wall that is not straight. Bridge to part 2.
8. **Conclusion**
   - "I wanted a cabinet, but I started programming first."
   - Tease part 2 ("INVALZAAG" is a *plunge saw* or *track saw* in English).
9. **References:** Slopespace repository, the Copilot post, any carpentry or Node.js documentation used.

### Open points in the draft

- The text says the original code was TypeScript; the title says JavaScript. Make them consistent.
- No feature image in the body yet and no `## References` section (`npm run check:post` reports both).
- The empty lines in the gap before the conclusion and the missing final newline fail markdownlint.

## Part 2: From drawing book to attic (build, installation, learnings)

**Thesis:** does a design that was tested in code survive the workshop?

1. **Opening hook:** standing in the workshop with the drawing book. State that this is part 2 and link part 1.
2. **Feature image:** the finished cabinet in the knee wall, or a build photo.
3. **Buying material:** the material list and sheet layout at the hardware store (no shop names or links).
4. **Sawing:** the plunge saw, cutting order and the angled cuts for the slope. Which measurements I trusted, which I
   checked again.
5. **Assembly:** carcass, wedge-shaped drawers and fitting the slides. Was the drawer spacing right?
6. **Installation in the knee wall:** the real room versus the model (slope, uneven floor, walls not straight).
7. **Where the program was right and where it was not:** return to the limits named in part 1. Be honest about the
   mistakes.
8. **Feeding it back into Slopespace:** what changed in the code afterwards, so the next design is better.
9. **Learnings:** about carpentry, and about building a program with AI in a domain I did not know. Would I design
   this way again?
10. **Conclusion and References.**

### Follow-up from part 1

- When part 2 is published: link it at the end of part 1 ("That is what part 2 is about") and give part 2
  `series: "Slopespace"`, so the series box links both parts.
- Slopespace issue: on the overview drawing, a tall or deep cabinet overlaps the title and the notes (seen with
  800 × 1100 × 650 and 1300 × 800 × 1100 mm). Regenerate the three `slopespace-random-*.webp` images in part 1 after
  the fix.
