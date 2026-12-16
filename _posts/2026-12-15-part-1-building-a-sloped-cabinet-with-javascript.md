---
layout: post
title: "Part 1: Building a sloped cabinet with JavaScript"
date: 2026-12-15
categories: [Programming]
image: /assets/images/2026/12/slopespace-overview.jpg
description: "How I learn carpentry through JavaScript: a sloped cabinet, the assumptions of an AI and refactoring maths I could not have written myself."
tags: [javascript, node.js, claude code, woodworking, refactoring, ai pair programming, diy]
mermaid: true
---

I wanted to build a cabinet under the sloped roof of our attic, so I asked Claude to help me get drawings I could
saw from. A little later I had a complete set of drawings, made by a JavaScript program Claude had written to draw
them. The program turned out to be the interesting part. I have
built a few things in wood, but never a cabinet, let alone one with a 44-degree slope at the back. What I do know is
how to design, write and test software. So before a single plank gets sawn, this cabinet goes through the
callus-free hands of a software engineer. This is the first part of a series about
[Slopespace](https://github.com/wouterfennis/slopespace), from that first conversation up to the moment the saw comes
out.

![3D drawing of a two-drawer plywood cabinet with a sloped back, with the Slopespace logo in the corner]({{ '/assets/images/2026/12/slopespace-overview.jpg' | relative_url }})

## A first cabinet with a slope in it

In Dutch houses the low wall under a sloped roof is called a *knieschot*, a knee wall. The space behind it is
awkward: deep at the floor, shallow at the top. Ours is in the attic, about 1600 mm wide, and I wanted two large
drawers for clothes there.

![Side view of an attic with a standing person for scale: a sloped roof with a dormer on one side, a low knee wall on each side and the empty triangular space behind each knee wall]({{ '/assets/images/2026/12/attic-knee-wall.webp' | relative_url }})

*An attic seen from the side. The knee wall closes off the low part under the roof, and the space behind it is
usually left empty.*

My carpentry is self-taught and occasional. I can saw straight and screw things together, but I have never built a
cabinet. And this one is not a box. The slope makes almost everything harder. The side walls follow the roof, so
they are cut at an angle. The base and the top meet that sloped back at an angle too, so their back edges cannot be
cut square. And the roof decides how long each drawer can be: the upper drawer gets slides of at most 350 mm, the
lower one 650 mm.

![Side view of the cabinet: the sloped back runs from the top front to the back of the floor, with a short upper drawer and a long lower drawer underneath it]({{ '/assets/images/2026/12/slopespace-side-section.webp' | relative_url }})

*The cabinet seen from the side, cut through the middle. Every angled edge follows from the slope of the roof.*

Every one of those dimensions depends on the others. Change the height of the lower drawer, and the upper drawer,
its slides, the side walls and the list of parts to saw all move. That is not something I wanted to work out on
paper, and certainly not something I could check on paper.

## Give me the program, not the answer

I wanted drawings to saw and assemble from, so I first asked Claude what it needed to know. It came back with a
list: the space, the material, the hardware, the joints, the drawings I wanted, and a few requirements. One of those
was "ask questions if something is missing, before you draw". That turned out to be the most useful line of all.

I filled it in: a space of 1600 × 800 × 700 mm (width, depth, height), two drawers, 18 mm plywood, screws. Claude
asked four questions (one cabinet or two, full width or not, which drawer slides, which handles) and then designed
the cabinet. To produce the drawings it wrote a small Node.js program. Not because I asked for JavaScript: Python was
not installed on my machine, so Node.js it was.

The result looked impressive. Drawings from every side, the cabinet pulled apart to show how it fits together, every
part with its holes, and how to cut it all from the plywood sheets. And it was a rectangular cabinet with a straight
back, 780 mm deep, with an empty lower drawer of about 36 kg. Claude had flagged risks itself: the very wide drawers,
slides of 700 mm that are hard to find, and "the design has not been physically tested, build one drawer first".
What it had not flagged was the shape of the room. So I replied with one sentence: a knee wall slopes at the back.
Claude admitted it had assumed a straight back over the full height, asked what the slope looked like, and
redesigned the cabinet. That exchange is the whole series
in a nutshell. Claude was confident and productive, and wrong about the one thing I knew without thinking. I did not
know how to design the cabinet, but I did know what the space looked like.

Then came the question that changed the project. I asked Claude to save the notes and the program so I could enter
other dimensions later. It turned the program into a generator: one file with dimensions, a script to double-click,
and an error message when a drawer no longer fits. From that moment I was no longer asking for drawings. I had a
program, and a program I can change, run and test. An answer in a chat cannot be tested; a program can. Change one
dimension and the angles, the parts list and the sheet layout follow.

I moved the generator into its own repository, named it Slopespace and kept working on it.

![Slopespace logo: a sloped wooden line over two stacked drawers, next to the name Slopespace]({{ '/assets/images/2026/12/slopespace-logo.webp' | relative_url }})

You give Slopespace a few dimensions and it produces a drawing book for the cabinet: drawings of every side and every
part, a list of the parts to saw, how to lay them out on the plywood sheets, and the saw cuts in the order you make
them. It is a Node.js command-line tool without runtime dependencies, built with Claude Code. Most of the code is
vibe-coded: I steered, reviewed and tested, Claude wrote.

Why not SketchUp or Fusion? I did not want to learn 3D modelling and fiddle with a user interface for a single
cabinet. Those tools always struck me as complex tooling for complex designs. This cabinet is not simple, but it was
not worth that learning curve while building the cabinet itself is already one. And honestly, I wanted to see how
far I could stretch AI to help me with something I had never done before.

## Learning carpentry from a program

When I worked on an open-source project with GitHub Copilot agents, I took the role of architect while the agents
wrote the code ([my experience with GitHub Copilot in an open-source project](/2025/11/14/my-experience-with-github-copilot-in-an-open-source-project/)).
Slopespace felt similar, with one big difference: there I knew the domain, here I did not. I cannot review the angle
of a saw cut the way I review a pull request.

So the review became a way of learning. Every drawing raised a question, and the answer was in the code, in a note
or one question away. A few examples:

- **Why is the drawer box 26 mm narrower than the opening?** A side-mounted drawer slide needs 13 mm of space on
  each side.
- **Why does a saw cut cost 3 mm?** The blade turns that much wood into dust.
- **Why does a cut need an angle at all?** The base meets a sloped back, and the saw blade has to be tilted to make
  the edge fit.

None of this is new to a carpenter, but I learned it in the order the cabinet needed it.

## Assumptions, Claude's and mine

The straight back was the first assumption that went wrong, but not the last. Claude fills gaps without saying so,
and it does that confidently. Weight is the best example. Claude built the cabinet from birch plywood, one of the
heaviest kinds there is, and the empty lower drawer came to 36 kg. It did ask for strong slides, at least 60 kg a
pair, but those are hardly sold here: most pairs I could buy carry 45 kg. And a drawer for clothes also has to carry
the clothes. A 36 kg drawer on 45 kg slides leaves almost nothing for what the drawer is for.

So I kept looking for places where the cabinet could lose weight without losing strength. The empty lower drawer is
now about 23 kg, which leaves about 22 kg for its contents. None of that came from a failing test. It came from me
looking at a drawing and imagining it in my hands, full of heavy items.

That is why the repository has an instruction file for Claude, `CLAUDE.md`, with this rule: a change to the
construction, the slides or the weight they carry must state its assumption, because the drawings have not been
tested physically. I want the assumptions written down where I can see them, so that I can challenge them.

My own assumptions turned out to be no better. To save weight, I asked Claude to drop the divider between the two
drawers. It seemed an easy win, until Claude pointed out what that divider had been doing: holding the side walls
apart at the top, exactly where the upper slides hang. Without it, the walls may lean inwards and the upper drawer may
stick. The assembly steps now ask for a temporary batten across the front until the back panel is on. In Part 4 the
build will show whether that divider was necessary after all, or whether leaving it out was the right call.

## Refactoring maths I could not have written

The first version of the generator was written in a hurry, in one conversation. It worked, but the geometry was full
of names like `SLOW`, `GCLR`, `PHk` and `ANG`, and some texts in the drawings had numbers typed in by hand, such as a
saw angle of 46°. Change the roof and the drawing would contradict itself. I asked Claude for a code review, and the
findings became a set of improvement plans.

Here is the problem. Refactoring code means changing its structure without changing its behaviour, and I could not
judge the behaviour. I can follow most of the trigonometry, but I could not have written it, and I certainly cannot
tell at a glance whether it is right. So the plans put the safety net first:
[snapshot tests](/2023/03/27/snapshot-testing-with-verify/) that compare the
generated cut list, sheet layout and parts list for the default dimensions, written before any refactoring started.
The rule for every step was simple. The output must stay identical, down to the millimetre, unless the plan says
otherwise.

That is how the geometry got readable names, one small step at a time:

```javascript
const slope = (installation.depth - flatDepth) / installation.height; // depth per mm of height of the sloped roof
const roofAngle = (Math.atan(1 / slope) * 180) / Math.PI;
const bevelAngle = 90 - roofAngle; // saw blade tilt for the bevelled back edges (base and top)
const backPanelHorizontalThickness = Math.round(THICKNESS_9 * Math.hypot(1, slope));
```

The last line taught me something. A 9 mm back panel at a slope is about 13 mm thick when you measure it
horizontally. The first version had "13 mm" typed into a drawing; now it follows from the slope. I did not need to
understand the maths fully to make that change safely. I needed tests that would shout if a single number moved.

## From a few numbers to saw cuts

Today the input is a small JSON file. The defaults are still the dimensions from that first conversation:

```json
{
  "installation": { "width": 1600, "height": 700, "depth": 800 },
  "ceiling": { "flatDepth": 70 },
  "layout": { "lowerCompartmentHeight": 288 },
  "slides": { "lengthLower": 650, "lengthUpper": 350, "clearance": 13 },
  "sheet": { "length": 2440, "width": 1220, "kerf": 3 }
}
```

Most of it reads as you would expect. `flatDepth` is the short flat piece of ceiling before the slope starts
and `kerf` is the width of the saw blade, the material you lose with every cut.
Running `node generate.js` turns that into the drawing book, a printable HTML page with all drawings, and CSV files
for the parts list and the saw cuts.

![Sheet layout from the Slopespace drawing book: an 18 mm plywood sheet of 2440 × 1220 mm with the cabinet base, a pair of side walls split along a diagonal, drawer sides and drawer panels, 87% of the sheet used]({{ '/assets/images/2026/12/slopespace-sheet-layout.webp' | relative_url }})

*One page of the drawing book: the first of five plywood sheets. The two sloped side walls come from one rectangle,
cut along the diagonal first.*

The way I work with it is a loop between me, Claude and the generator, and only at the end the real world:

```mermaid
flowchart LR
  accTitle: Working on the cabinet with Claude and the generator
  accDescr: I measure the room and enter a few dimensions. The generator either refuses with a message that names the limit, or produces drawings, a parts list and saw cuts. I review the drawings; when a rule is missing or wrong, Claude changes the code and the tests and the generator runs again. When the drawings look right, a trial drawer and the build test the design in the real world, and surprises send me back to measuring.
  room[Measure the room] --> dims[A few dimensions]
  dims --> gen[Generator]
  gen -->|cannot be built| err[Message that names the limit]
  err --> dims
  gen -->|fits| book[Drawings, parts list, saw cuts]
  book --> me[I review the drawings]
  me -->|rule missing or wrong| claude[Claude changes code and tests]
  claude --> gen
  me -->|looks right| build[Trial drawer and build]
  build -.->|surprises| room
```

*Designing a cabinet with an AI-written generator: dimensions go in, the generator either refuses or draws, I review,
Claude changes the code and tests, and the workshop has the last word.*

What I like most is what happens when the numbers cannot be built. The generator refuses and says why:

```text
Error: dimensions.json: "slides.lengthUpper" (360 mm) is too long for the upper drawer; the roof slope allows at most 350 mm (back height 35.7 mm)
```

That message is a design rule turned into code. On paper I would have bought 360 mm slides and discovered during
assembly that the drawer hits the roof. Here the generator finds out first, and tells me the limit.

## How much truth is in a vibe-coded design?

I did not write most of the code and I could not have designed the cabinet myself. So why would I trust the saw
cuts?

Because of what I do every working day: keep the code clean, make the rules explicit, write tests and iterate. If I
cannot judge whether a cabinet is right, I can at least make the generator tell me when it is *impossible*: a part
with a negative size, a drawer taller than the space it slides into, a slide that runs into the roof. The tests then
check that the calculations agree with themselves and with those rules, over far more rooms than I would ever try by
hand. How they do that is the subject of Part 2. Tests only check the rules I put in, though; deciding on the rules
is still my job.

And then there is what tests cannot check. A slide that is 2 mm off. Wood that moves. A wall that is not straight.
The notes in the repository list the open risks honestly: 650 mm slides are not available everywhere, and I do
not know yet whether 22 kg is enough for a drawer full of heavy items. No test suite answers those. Only the real world does: the tape measure in the attic, and a trial drawer in the workshop.

## Conclusion

I wanted to build a cabinet, and I ended up with a program first. That program turned out to be more useful than any
answer. With an answer I would have had a drawing I could not check. With a program I have a design I can change,
question and learn from. It taught me carpentry in the order the cabinet needed it, it made Claude's assumptions and
mine visible, and the tests made it safe to reshape the maths. My software habits stand in for carpentry experience
I do not have, up to a point: they make the design consistent, not true.

The calculations and saw cuts are ready, but nothing in this post proves that they are right. In Part 2 I go deeper
into the tests: the property tests with random dimensions, the snapshots, the code review that became a set of plans,
and how the limits in Slopespace's web form are found by asking the generator itself. Part 3 covers fitting the parts
on the sheets and planning the saw cuts, and in Part 4 it is the wood's turn. More about the project is on the
[Slopespace project page](/projects/slopespace/).

## References

- [Slopespace on GitHub](https://github.com/wouterfennis/slopespace)
- [Node.js test runner documentation](https://nodejs.org/api/test.html)
- [Claude Code documentation](https://code.claude.com/docs)
- [Snapshot testing in .NET with Verify](/2023/03/27/snapshot-testing-with-verify/)
- [Soft-close side-mount drawer slides at Meubelbeslagcenter (Dutch)](https://www.meubelbeslagcenter.nl/softclose-ladegeleiders-300mm-zijmontage)
