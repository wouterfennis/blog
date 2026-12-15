---
layout: post
title: "Part 1: Building a sloped cabinet with JavaScript"
date: 2026-12-15
categories: [Programming]
image: /assets/images/2026/12/slopespace-overview.jpg
description: "How a prompt question about drawers under a sloped roof became Slopespace, a tested Node.js generator for cut lists, sheet layouts and saw cuts."
tags: [javascript, node.js, claude code, woodworking, parametric design, ai pair programming, diy]
mermaid: true
---

I asked Claude how to write a good prompt for drawers under a sloped roof. Two answers later I had a complete
drawing book for a cabinet, made by a program Claude had written to draw it. The cabinet was wrong: it had a
straight back, and the space under a sloped roof does not. But the program was the interesting part. I did not need
an answer, I needed the program. I have built a few things in wood, but never a cabinet, let alone one with a
44-degree slope at the back. What I do know is how to test software. So before a single plank gets sawn, this
cabinet goes through a test suite. This is the first part of a series about
[Slopespace](https://github.com/wouterfennis/slopespace), from that first question up to the moment the saw comes out.

![Isometric drawing of a two-drawer plywood cabinet with a sloped back]({{ '/assets/images/2026/12/slopespace-overview.jpg' | relative_url }})

## Scope

Slopespace is a Node.js command-line generator without runtime dependencies. You give it a few dimensions and it
produces a drawing book for a two-drawer plywood cabinet with ball-bearing slides: SVG sheets, an HTML book you can
print on A3, CSV files for the cut list and saw cuts, and optionally a PDF. I built it with Claude Code, and most of
the code is vibe coded: I steered, reviewed and tested, Claude wrote.

This first part is about how the project started and why I wanted code instead of an answer. Part 2 goes into the
tests, Part 3 into sheet layout and saw cuts, and Part 4 into the actual build. The cabinet has not been built yet,
so nothing in this post proves that the drawings are right. That is a promise I can only keep, or break, in Part 4.

## A first cabinet with a slope in it

In Dutch houses the low wall under a sloped roof is called a *knieschot*, a knee wall. The space behind and under
it is awkward: deep at the floor, shallow at the top. Ours is in a bedroom, about 1600 mm wide, and I wanted two
large drawers for clothes there.

My carpentry is self-taught and occasional. I can saw straight and screw things together, but I have never built a
cabinet. And this one is not a box. The slope makes almost everything harder:

- The side walls are trapezoids instead of rectangles.
- The back panel is sloped, so the base and the top need a bevelled back edge.
- The drawers become wedges: tall at the front, low at the back.
- The roof limits the drawer slides. The upper drawer cannot take a slide longer than 350 mm, while the lower one
  gets 650 mm.

Every one of those dimensions depends on the others. Change the height of the lower drawer and the upper drawer,
its slide, the side walls and the cut list all move. That is not something I wanted to work out on paper, and
certainly not something I could check on paper.

## Give me the program, not the answer

The project did not start with a design question. My first question was how to *write a prompt* for knee-wall drawers,
because I wanted drawings to saw and assemble from. Claude answered with a template: the space, the material, the
hardware, the joints, the output I wanted, and a few requirements. One of those was "ask questions if something is
missing, before you draw". That turned out to be the most useful line in the whole template.

I filled it in: 1600 × 800 × 700 mm, two drawers, 18 mm plywood, a 9 mm base, overlay fronts, screws. Claude asked
four questions (one cabinet or two, full width or not, which slides, which handles) and then designed the cabinet.
To produce the drawings it wrote a Node.js generator for the SVG sheets, the HTML book, the cut list and the sheet
layout. Not because I asked for JavaScript: Python was not installed on my machine, so Node.js it was.

The result looked impressive. Views, sections, exploded views, every part with its holes, six sheets of layout. And it was a rectangular cabinet with a
straight back, 780 mm deep, with an empty lower drawer of about 36 kg. Claude had flagged risks itself: the very wide
drawers, slides of 700 mm that are hard to find, and "the design has not been physically tested, build one drawer box
first". What it had not flagged was the shape of the room. So I replied with one sentence: a knee wall slopes at the
back.

> Then my design is wrong. I assumed a straight back of 800 mm deep over the full height.

It asked for the profile, I described it (70 mm flat from the front, then sloping down to the floor) and it redesigned
the cabinet with a 43.8° slope, trapezoid side walls and wedge-shaped drawers. That exchange is the whole series in a
nutshell. The model was confident and productive, and wrong about the one thing I knew without thinking. I did not
know how to design the cabinet, but I did know what the space looked like.

Then came the question that changed the project. I asked Claude to save the notes and the software so I could enter
other dimensions later. It made the generator parametric: one JSON file with dimensions, a script to double-click, and
an error message when a drawer no longer fits. From that moment I was no longer asking for drawings. I had a program,
and a program I can change, run and test. An answer in a chat cannot be tested; a program can. Change one dimension
and the angles, the cut list and the sheet layout follow.

I moved it into its own repository, renamed it Slopespace and kept working on it. The first version was Dutch,
down to the file names (`maten.json`, `genereer.js`). The switch to an English codebase is one of the stories in
Part 2.

Why not SketchUp or Fusion? I did not want to learn 3D modelling and fiddle with a user interface for a single
cabinet. Those tools always struck me as complex tooling for complex designs. This cabinet is not simple, but it was
not worth that learning curve while building the cabinet itself is already one. And honestly, I wanted to see how
far I could stretch AI to help me with something I had never done before.

## Playing to my strengths

When I worked on an open-source project with GitHub Copilot agents, I took the role of architect while the agents
wrote the code ([my experience with GitHub Copilot in an open-source project](/2025/11/14/my-experience-with-github-copilot-in-an-open-source-project/)).
Slopespace felt similar, with one difference: there I knew the domain, here I did not. I cannot review a bevel angle
the way I review a pull request.

What I can do is what I do every working day. Keep the code clean, make the rules explicit, write tests, and iterate.
If I cannot judge whether a cabinet is right, I can at least make the program tell me when it is *impossible*: a part
with a negative size, a drawer taller than its compartment, a slide that runs into the roof.

Where my experience does not help is the physical world. Some of the most important changes in the design came
from thinking about wood, not code:

- The first design had a straight back. It was replaced once I pointed out that a knee wall slopes.
- The back panel went from two halves to one piece. With no divider behind the seam, the seam could bow.
- The divider between the drawers was removed, which gives the upper drawer another 18 mm.
- The drawer fronts went from 18 mm to 9 mm. Slides often carry only 45 kg per pair, and the drawer box already has
  an 18 mm front behind it, so the overlay front is just a show panel.

None of these came from a failing test. They came from me looking at a drawing and imagining it in my hands. Tests
can only check the rules I put in; deciding on the rules is still my job.

## From dimensions.json to saw cuts

Today the input looks like this. The defaults are still the dimensions from that first conversation:

```json
{
  "installation": { "width": 1600, "height": 700, "depth": 800 },
  "ceiling": { "flatDepth": 70 },
  "layout": { "lowerCompartmentHeight": 288 },
  "slides": { "lengthLower": 650, "lengthUpper": 350, "clearance": 13 },
  "sheet": { "length": 2440, "width": 1220, "kerf": 3 }
}
```

Running `node generate.js` turns that into a drawing book: an isometric overview, a sheet to check the measurements
in the room, front and side views, sections, exploded views, every part with its holes and dimensions, and the layout
of the parts on the plywood sheets. Next to it come CSV files for the cut list, the sheet layout, the parts list and
the saw cuts in the order you make them.

```mermaid
flowchart LR
  accTitle: How Slopespace turns dimensions into a drawing book
  accDescr: dimensions.json is validated in the config step; invalid dimensions stop with an error message, valid ones go to the model, which computes geometry, cabinet, parts and screws, then pages and nesting produce SVG sheets, an HTML book, CSV files and an optional PDF.
  input[dimensions.json] --> config[config: validate]
  config -->|invalid| error[clear error message]
  config -->|valid| model[model: geometry, cabinet, parts, screws]
  model --> pages[pages and nesting]
  pages --> svg[SVG sheets]
  pages --> book[HTML book]
  pages --> csv[CSV files]
  pages --> pdf[PDF, optional]
```

*The Slopespace pipeline: dimensions are validated first, then the model computes the cabinet and the pages and
sheet layout turn it into drawings and CSV files.*

The part I like most is the side branch. With dimensions that cannot be built, the generator refuses and says why:

```text
Error: dimensions.json: "slides.lengthUpper" (360 mm) is too long for the upper drawer; the roof slope allows at most 350 mm (back height 35.7 mm)
```

That message is a design rule turned into code. On paper I would have bought a 360 mm slide and discovered at
assembly that the drawer hits the roof. Here the program finds out first, and tells me the limit.

## How much truth is in a vibe-coded design?

This is the question the series really is about. I did not write most of the code, and I could not have designed
the cabinet myself. So why would I trust the saw cuts?

Because of what the tests check. Slopespace has unit tests, smoke tests, snapshot tests and a property test that
generates 2000 random rooms, from 250 mm to 1500 mm high and deep. For each one the generator must either refuse with
a clear message or produce a consistent result: no negative parts, every part on a sheet, no `NaN` in a drawing.
That does not prove the cabinet is good. It does prove that the model is consistent with itself and with the rules
I put in, over a far wider range than I would ever try by hand.

The project also has its own `CLAUDE.md` with rules for the AI that are really rules for the design:

- No hardcoded dimensions in texts or drawings: everything is derived from the model.
- A changed snapshot is a suspected bug first, and only updated after it has been explained.
- A change to the construction, slides or load capacity must state its assumption, because the drawings have not
  been tested physically.

That last rule matters most. The model makes assumptions all the time, as the straight back showed. I want them
written down where I can see them.

And then there is what tests cannot check. A slide that is 2 mm off. Wood that moves. A wall that is not straight. The
project notes list the open risks honestly: 650 mm slides are not available everywhere, the empty lower drawer weighs
about 23 kg, and without a top panel the side walls may not stay parallel where the upper slides hang. No test suite
answers those. The tape measure and a trial drawer box will.

## Conclusion

A question about writing a prompt turned into a program, and that program turned out to be more useful than any
answer. With an answer I would have had a drawing I could not check. With a program I have a design I can change, run
against thousands of rooms and question until it refuses or holds up. My programming habits stand in for carpentry
experience I do not have, up to a point: they make the design consistent, not true.

The calculations and saw cuts are ready. In Part 2 I go deeper into the tests: the property tests with random
dimensions, the snapshots, and how the limits on the website form are found by asking the model itself. After that it
is the wood's turn. More about the project itself is on the [Slopespace project page](/projects/slopespace/).

## References

- [Slopespace on GitHub](https://github.com/wouterfennis/slopespace)
- [Node.js test runner documentation](https://nodejs.org/api/test.html)
- [Claude Code documentation](https://code.claude.com/docs)
- [Snapshot testing in .NET with Verify](/2023/03/27/snapshot-testing-with-verify/)
- [Soft-close side-mount drawer slides at Meubelbeslagcenter (Dutch)](https://www.meubelbeslagcenter.nl/softclose-ladegeleiders-300mm-zijmontage)
