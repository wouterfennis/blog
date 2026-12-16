# Outline: Building a sloped cabinet with JavaScript (series)

Writing brief for a series about [Slopespace](https://github.com/wouterfennis/slopespace), a Node.js generator
that turns a few dimensions into a complete drawing book for a two-drawer cabinet under a sloped roof
(a "knieschot", knee wall). Short entry in [content-ideas.md](../content-ideas.md).

Status (2026-12-15): outline only, no post file yet. The cabinet has not been built.

## Origin story

I did not start by asking for a program. I asked Claude how to write a good prompt for knee-wall drawers, because
I wanted drawings to saw and assemble from. Claude answered with a prompt template (context, material, hardware,
joints, desired output, requirements such as "ask questions before you draw"). I filled it in and sent it back.
Claude asked four questions, designed the cabinet and, to produce the drawings, wrote a Node.js generator for SVG
sheets, an HTML drawing book, cut list, sheet layout and parts list. Python was not available on my machine, so it
chose Node.js; that is why the series is about JavaScript.

That was the turning point: the drawings were the output of a program. So I asked Claude to save the notes and
the software so I could enter other dimensions later. It made the generator parametric (`maten.json`, a
`genereer.cmd` to double-click) and tested it with the default and with different dimensions. I moved that project
into its own repository, renamed it Slopespace and kept building on it there.

I can do some carpentry, self-taught and occasional, but I have never built a cabinet, let alone one with a slope.
I do know programming, clean code and unit tests. So the design goes through extensive use cases and tests first:
testing its limits virtually, without a single saw cut. Most of the code is vibe coded, but after enough iterations
with tests there must be some truth in the design. The real-world check stays: measuring the actual space and my
earlier woodworking experience. The calculations and saw cuts are already in front of me.

### Beats from the original thread

Facts from the original Claude Code thread that Part 1 can use:

- **Prompt first.** The opening question was about writing a prompt, not about the cabinet. Claude's template
  included "ask questions if something is missing, before you draw", which made it ask before it assumed.
- **First input:** space 1600 × 800 × 700 mm (width × depth × height), two drawers, 18 mm plywood, 9 mm bottom,
  overlay fronts, screws, 45 mm side-mounted ball-bearing slides, two handles per drawer.
- **The first design ignored the slope.** Claude drew a rectangular cabinet with a straight back: drawer boxes of
  1534 × 700 mm, 4 sheets of 18 mm, an empty lower drawer of about 36 kg. It flagged risks itself (drawer width,
  700 mm slides hard to find, "not physically tested, build one drawer box first"), but not the shape of the room.
- **My correction:** "A knee wall slopes at the back." Claude: "Then my design is wrong. I assumed a straight back."
  It asked for the profile; I answered "70 mm straight back from the front, then sloped down to the floor". Domain
  knowledge the model did not have, delivered in one sentence. This is the "my judgement versus the AI's
  assumptions" angle.
- **Second design:** slope of 43.8°, trapezoid side walls (765 mm at the bottom, 37 mm at the top), bevelled base,
  divider and top, a sloped back panel in two halves, wedge-shaped drawers, slides of 650 mm (lower) and 350 mm
  (upper), 3 sheets of 18 mm, lower drawer about 23 kg. Claude said which sheets it had and had not checked visually.
- **Making it reusable:** "Can you save all notes, software and results so I can enter other dimensions later?"
  Result: `maten.json`, `genereer.js`, `genereer.cmd`, `README.md`, `notities.md` and an `uitvoer/` folder in
  `C:\Git\knieschot-tekening`. Not configurable at that point: clearance, plywood thickness, number of drawers.
- **From there to Slopespace:** own repository, English codebase (`dimensions.json`, `notes.md`), tests, website
  form, Docker. Part 1 ends roughly here; the tests are Part 2.

## Thesis

You cannot verify carpentry you have never done, but you can verify software. Tests, property tests with random
dimensions and clear validation errors push the design to its limits before the first saw cut.

The series is about more than tests (decided 2026-12-15): learning carpentry through a program, assumptions
(Claude's and my own, such as the rough first measurements) and refactoring mathematical code I could not have
written myself. Tests are the tool that makes that possible, not the goal.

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
- **Tags:** javascript, node.js, claude code, woodworking, refactoring, svg, ai pair programming, diy
- **Feature image:** `example/en/01-overview.svg` from the Slopespace repo (own MIT-licensed work), converted to
  PNG or JPEG under `assets/images/YYYY/MM/`.

### Hook

> I asked Claude how to write a prompt for drawers under a sloped roof. Two answers later I had a cabinet drawing,
> made by a program Claude had written to draw it. The cabinet was wrong: it had a straight back, and a knee wall
> does not. The program was the interesting part. I do not need the answer, I need the program. I have built a few
> things in wood, but never a cabinet, let alone one with a 44-degree slope at the back. What I do know is how to
> test software. So before a single plank gets sawn, this cabinet goes through a test suite.

### Sections

1. Hook and feature image.
2. `## Scope`: Node.js 22 generator without runtime dependencies, built with Claude Code, mostly vibe coded.
   Not built yet; the series follows the project up to the build.
3. `## A first cabinet with a slope in it`: my carpentry level, honestly. Why the slope makes everything harder:
   wedge-shaped drawers, bevelled base and top, slide length limited by the roof (upper slide 350 mm at most).
4. `## Give me the program, not the answer`: the turning point, told from the thread: prompt template, four
   questions, a straight-backed cabinet, my one-line correction, the redesign, and then "save it so I can enter other
   dimensions". An answer in a chat cannot be tested, a program can. Change one dimension and the angles, cut list
   and sheet layout follow. Mention why it is Node.js (no Python on the machine) and the move to its own repository.
5. `## Playing to my strengths`: where programming skills stand in for missing carpentry experience (clean code,
   tests, iterations) and where they do not. Examples from `notes.md`: the first design had a straight back and was
   replaced once I pointed out that a knee wall slopes (the AI's assumption, my correction); the back panel went from two halves to one piece because the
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
- **Part 4, the divider (promised in Part 1):** I dropped the divider between the drawers to save weight; without it
  the side walls may lean inwards at the top front, where the upper slides hang (temporary batten during assembly).
  Part 4 must say whether the divider was necessary after all or whether leaving it out was the right call.
- **Part 4, measuring backwards (2026-12-13):** the design existed before the space was measured properly, so the
  measurements had to be checked against the design afterwards. The first input in the original thread was a rough
  700 mm high and 800 mm deep; the measured space ended up at 605 × 937 mm. Story beats:
  - Slopespace got a "check measurements" sheet: per 100 mm of depth the expected roof height and the minimum the
    cabinet needs, with a column to fill in.
  - Re-measuring kept moving the input: 590 × 925 → 600 × 950 → 595 → 590 × 950 → 605 × 937 (height × depth).
  - One reading (515 mm high at 100 mm deep) did not fit any straight roof through the corner points. My first
    reaction was "the calculation must be wrong". It was not: the model draws one straight line from the front height
    to the floor depth, and the formula checked out by hand.
  - The diagonal settled it. Measuring 1115 mm from the top front to the back floor corner and checking it with
    Pythagoras (√(height² + depth²)) confirmed the corners, and derived the depth (937 mm) from height and diagonal
    instead of a third independent reading. In the end the 515 was a measuring error (wrong zero point); at 300 mm deep
    the roof was even 9 mm higher than expected.
  - Lesson: the tests verify the model, not the input. A program with three numbers is only as true as the tape
    measure. Over-determine the measurements (an extra diagonal, several heights) so an error shows up as a
    contradiction before the first saw cut. Define one zero point and measure plumb.
  - Side effects of the new numbers: a 700 mm lower slide instead of 650 brought the 1060 mm cabinet back to one sheet
    of 18 mm (the deeper drawer has a lower back panel, freeing 35 mm on the sheet); 60 kg slides in 45 mm height
    turned out to be hardly for sale, so the book now asks for 45 kg per pair and shows the weight per plywood type.

## Notes for the author

- The project page `_projects/slopespace.md` exists (PR #84); link it from Part 1.
- The original thread is Dutch: translate quotes in the post, and keep them short.
- It is Node.js, not a browser app; the Docker web form is a nice extra for Part 1 or 3.
- Do not make it an advert for Claude: my judgement versus the AI's assumptions is the stronger angle.
- Do not promise that the drawings are correct until Part 4.
- Explain "knieschot" once as "knee wall" for readers outside the Netherlands.
- Open question: did I consider SketchUp or Fusion at all? If not, say so; it supports the "give me the program" story.
