# Outline: Building a sloped cabinet with JavaScript (series)

Writing brief for a series about [Slopespace](https://github.com/wouterfennis/slopespace), a Node.js generator
that turns a few dimensions into a complete drawing book for a two-drawer cabinet under a sloped roof
(a "knieschot", knee wall). Short entry in [content-ideas.md](../content-ideas.md).

Status (2026-12-12): outline only, no post file yet. The cabinet has not been built.

## Origin story

I asked Claude a design question about drawers under a sloped roof. Claude started calculating, with code,
inside its answer. That was the turning point: give me the program instead of the answer, so I can refine it myself.

I can do some carpentry, self-taught and occasional, but I have never built a cabinet, let alone one with a slope.
I do know programming, clean code and unit tests. So the design goes through extensive use cases and tests first:
testing its limits virtually, without a single saw cut. Most of the code is vibe coded, but after enough iterations
with tests there must be some truth in the design. The real-world check stays: measuring the actual space and my
earlier woodworking experience. The calculations and saw cuts are already in front of me.

## Thesis

You cannot verify carpentry you have never done, but you can verify software. Tests, property tests with random
dimensions and clear validation errors push the design to its limits before the first saw cut.

Honest limit, to state in the post: tests prove that the model is consistent with itself and with the rules I put
in. They do not catch a slide that is 2 mm off, wood that moves, or a wall that is not straight. That is what
Part 4 is for.

## Series

| Part | Working title                                      | Focus                                                                             |
| ---- | -------------------------------------------------- | --------------------------------------------------------------------------------- |
| 1    | Part 1: Building a sloped cabinet with JavaScript  | From asking a design question to getting the program; why I wanted the code       |
| 2    | Part 2: Testing a cabinet before the first saw cut | Validation, property tests on random dimensions, snapshots, derived limits        |
| 3    | Part 3: From parts list to saw cuts                | Sheet layout, grain direction, guillotine cuts for a table saw                    |
| 4    | Part 4: Does the design survive the workshop?      | The physical build: where the tests were right and where they were not            |

## Part 1 brief

- **Category:** Programming
- **Type:** series, technical post told as a story (short code samples only)
- **Tags:** javascript, node.js, claude code, woodworking, parametric design, svg, ai pair programming, diy
- **Feature image:** `example/en/01-overview.svg` from the Slopespace repo (own MIT-licensed work), converted to
  PNG or JPEG under `assets/images/YYYY/MM/`.

### Hook

> I asked Claude a simple question: how do I fit two drawers under a sloped roof? Instead of an answer, it started
> calculating, and somewhere in that answer was code. That is when it clicked. I do not need the answer, I need the
> program. I have built a few things in wood, but never a cabinet, let alone one with a 44-degree slope at the back.
> What I do know is how to test software. So before a single plank gets sawn, this cabinet goes through a test suite.

### Sections

1. Hook and feature image.
2. `## Scope`: Node.js 22 generator without runtime dependencies, built with Claude Code, mostly vibe coded.
   Not built yet; the series follows the project up to the build.
3. `## A first cabinet with a slope in it`: my carpentry level, honestly. Why the slope makes everything harder:
   wedge-shaped drawers, bevelled base and top, slide length limited by the roof (upper slide 350 mm at most).
4. `## Give me the program, not the answer`: the turning point. An answer in a chat cannot be tested, a program can.
   Change one dimension and the angles, cut list and sheet layout follow.
5. `## Playing to my strengths`: where programming skills stand in for missing carpentry experience (clean code,
   tests, iterations) and where they do not. Examples from `notes.md`: the first design had a straight back and was
   replaced once the back turned out to be sloped; the back panel went from two halves to one piece because the
   seam could bow; the divider was removed; drawer fronts went from 18 mm to 9 mm.
6. `## From dimensions.json to saw cuts`: walkthrough of input, model and drawing book (17 SVG sheets, A3 HTML book,
   CSV files, optional PDF). Show one real validation error as a design rule turned into code:
   `"slides.lengthUpper" (360 mm) is too long for the upper drawer; the roof slope allows at most 350 mm`.
7. `## How much truth is in a vibe-coded design?`: the core. What the tests prove (internal consistency, limits,
   no impossible parts) and what they do not (reality). Guardrails in Slopespace's `CLAUDE.md`: no hardcoded
   dimensions, a changed snapshot is a suspected bug first, construction changes must state their assumption.
   Open risks from `notes.md`: 650 mm slides are hard to find, the empty lower drawer weighs about 23 kg, side walls
   may not stay parallel without a top panel.
8. `## Conclusion`: the calculations and saw cuts are ready; now it is the wood's turn. Lead-in to Part 2.
9. `## References`: Slopespace repository, Node.js test runner, a drawer slide manufacturer's specification,
   Claude Code documentation.

### Diagram

Mermaid `flowchart LR`: `dimensions.json` → config (validate) → model (geometry, cabinet, parts, screws) →
pages and nesting → SVG sheets, HTML book, CSV files, PDF. Side branch: invalid dimensions → clear error message.

### Internal links

- [My experience with GitHub Copilot in an open-source project](/2025/11/14/my-experience-with-github-copilot-in-an-open-source-project/):
  in the section about working with Claude, to compare Copilot then with Claude now.
- [Snapshot testing in .NET with Verify](/2023/03/27/snapshot-testing-with-verify/): where snapshot tests come up
  (more in Part 2).

## Material for later parts

- **Part 2:** Slopespace `test/` has unit, smoke, sensitivity, property (random dimensions), regression, i18n and
  snapshot tests on `node:test`. Form limits on the website are found by asking the model (`src/limits.js`).
  The code review that became eight plans (`plans/`), including the switch from a Dutch to an English codebase.
- **Part 3:** `src/nesting.js`: guillotine layout, grain rules (only free-grain parts may rotate), four placement
  orders and the one with the fewest sheets wins, `saw-cuts.csv` in executable order.
- **Part 4:** trial drawer box first, re-measure the space (profile, wall, skirting), slide availability and load
  capacity. Feed what went wrong back into the code and tests.

## Notes for the author

- Add a project page `_projects/slopespace.md` so the series has a home and links to the repository.
- It is Node.js, not a browser app; the Docker web form is a nice extra for Part 1 or 3.
- Do not make it an advert for Claude: my judgement versus the AI's assumptions is the stronger angle.
- Do not promise that the drawings are correct until Part 4.
- Explain "knieschot" once as "knee wall" for readers outside the Netherlands.
- Open question: did I consider SketchUp or Fusion at all? If not, say so; it supports the "give me the program" story.
