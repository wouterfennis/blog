---
layout: post
title: "Part 1: Designing a sloped cabinet with JavaScript"
date: 2026-12-15
categories: [Programming]
image: /assets/images/2026/12/slopespace-overview.jpg
description: "How I turned an AI-generated cabinet design into a tested JavaScript program that designs a sloped knee wall cabinet before the first saw cut."
tags: [javascript, claude code, woodworking, refactoring, snapshot testing, property testing, ai pair programming, diy]
ai_editing: true
series: "Slopespace"
---

<!-- COACH (works): "A waste of space!" The triangle you can only reach on your knees is a picture every attic owner recognises, and "Let's automate it!" sets up the whole post in one turn. Keep opening with a scene like this. -->

Behind the low wall of our attic there is a triangle of empty space that you can only reach on your knees. A waste of space! With some drawers there the storage in the attic becomes much more efficient. These cabinets always have custom dimensions, so no furniture store sells a cabinet with a sloped back, and I had never built one. So I did what a software engineer does with a problem they don't understand: let's automate it! I wanted a cabinet, but I started with a program. In this first part of two I design the cabinet in code; in part 2 I build it.

![3D drawing of a two-drawer plywood cabinet with a sloped back, with the Slopespace logo in the corner]({{ '/assets/images/2026/12/slopespace-overview.jpg' | relative_url }})

In the Netherlands sloped roofs are common. The low wall where the roof meets the attic floor is called the *knieschot*, or knee wall in English. When we were finishing our attic renovation, the space behind it was the obvious place for storage, and with sliding drawers I don't have to crawl to get my stuff.

![Side view of an attic with a standing person for scale: a sloped roof with a dormer on one side, a low knee wall on each side and the empty triangular space behind each knee wall]({{ '/assets/images/2026/12/attic-knee-wall.webp' | relative_url }})
![The open knee wall in our attic: behind the opening the sloped roof runs down to a wooden floor with pipes along the back, and timber beams lie in front of it]({{ '/assets/images/2026/12/attic-knee-wall-photo.webp' | relative_url }})
{: .image-pair}

## Why self-made?

I have worked with wood before, and I find carpentry an interesting trade. I'm always up for a challenge when it comes to these things. If I can teach myself to design, verify and build a cabinet that perfectly fits in our attic, I can use it for other carpentry problems as well.
My time and resources are finite, though, so I wanted a clear and 'proven' design before buying any wood. Perhaps an AI model could at least get me started.

## Give me the program, not the answer

Before driving off to the hardware store, I wanted to have drawings that not only represent a cabinet but also give me insight into the challenging or critical parts of the design. So first I asked Claude what it needed to know from me to give me an initial sketch.

<figure class="chat">
  <p class="chat__bar" aria-hidden="true">Claude</p>
  <ol class="chat__messages">
    <li class="chat__message chat__message--me">
      <p class="chat__author">Me</p>
      <p>I want to build drawers for a knee wall. How do I write a good prompt for that? In the end I want drawings I can saw and assemble from.</p>
    </li>
    <li class="chat__message chat__message--claude">
      <p class="chat__author">Claude</p>
      <p>A good prompt gives the dimensions, the material and the joints, and says exactly which documents you want back. […] Requirements: all dimensions in mm, check that everything fits in the space, ask questions if something is missing, before you draw.</p>
    </li>
    <li class="chat__message chat__message--me">
      <p class="chat__author">Me</p>
      <p>I want a drawer unit for the bottom of a knee wall. Space W × D × H = 1600 × 800 × 700 mm. Two drawers, the lower one may be bigger. 18 mm plywood, 9 mm bottoms, joined with screws. […]</p>
    </li>
    <li class="chat__message chat__message--claude">
      <p class="chat__author">Claude</p>
      <p>The drawer unit is designed and the drawings are made. […] Cabinet: 1596 × 698 × 780 mm. […] An empty lower drawer weighs about 36 kg. […] The design has not been physically tested. Build one drawer box first as a trial.</p>
      <p class="chat__attachment"><svg class="chat__attachment-icon" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false"><path d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 2v5h5M8 13h8M8 17h5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><span><span class="chat__attachment-name">drawing-book.html</span><span class="chat__attachment-meta">Attachment: first design, straight back</span></span></p>
    </li>
    <li class="chat__message chat__message--me">
      <p class="chat__author">Me</p>
      <p>A knee wall slopes at the back.</p>
    </li>
    <li class="chat__message chat__message--claude">
      <p class="chat__author">Claude</p>
      <p>Then my design is wrong. I assumed a straight back, 800 mm deep over the full height. With a sloped back the top gets shallower. […] The upper drawer probably won't fit on the same slide length as the lower one.</p>
    </li>
  </ol>
  <figcaption>My first conversation with Claude about the cabinet, translated from Dutch and shortened.</figcaption>
</figure>

Dimensions, materials and other limitations went in, and out came a blueprint that at first glance wasn't that bad. Claude asked me four questions before it drew anything, but not one about the shape of the room, so it filled in the gap itself: a straight back. One sentence from me was enough to break the whole design.

Reading Claude's reasoning, I noticed that to make the design Claude was writing a program. It only showed me the end result, not how it arrived at the design.

If I take that quickly assembled program and make it more robust and dynamic at the same time using my software engineering skills, I might be able to have a design that is not only sound, but comes with the specific instructions I need to build it.
That would prevent me from starting from scratch, making assumptions and wasting material.

![Side view of the cabinet: the sloped back runs from the top front to the back of the floor, with a short upper drawer and a long lower drawer underneath it]({{ '/assets/images/2026/12/slopespace-side-section.webp' | relative_url }})

## The plan

Building software with an AI assistant isn't new to me: I wrote about doing it on an open-source project in [my experience with GitHub Copilot in an open-source project](/2025/11/14/my-experience-with-github-copilot-in-an-open-source-project/).
Here it felt similar, but with one big difference: there I knew the domain, here I did not.

Without domain knowledge, I figured I needed to tackle this purely from a system perspective for the first few iterations. Build a good algorithm and assess the designs that come out of it. Maybe it will not always produce a perfect cabinet, but as long as it fits in the assigned space, all the boards match up and I can check this visually in the drawings, I'm satisfied for now.

Once I had the program, I left the chat and switched to Claude Code on my own machine. With the original code, which was written in JavaScript, I started a Git repository and worked in the following order:

1. Apply a basic testing harness, with snapshot tests to save the status quo. Any changes that are made in the initial refactorings can be verified against the original snapshots.
2. Apply clean code principles. Clear naming conventions, not too much complexity all in one place. Readable procedures so that I can learn the domain myself as well.
3. Extend the test coverage and documentation to a good level for real future refactorings.
4. Determine the architecture of this local application, how to organise the logic at a high level.
5. Start implementing the chosen architecture, move code around. Increase the functionality by replacing hardcoded assumptions made by Claude with dynamic values. All backed by the testing from steps 1 and 3.

The architecture I ended up with is simple: a model that calculates the cabinet and its parts, pages that draw it, and an output layer that writes the drawing book and the CSV files. Each can be tested without the others.

### The testing harness

Initially, it was important to snapshot the current output of the program so future drifts can be detected and analysed more easily. I don't mind behaviour changes, as long as they are expected from the code changes themselves.
I used the same idea before in [snapshot testing in .NET with Verify](/2023/03/27/snapshot-testing-with-verify/). Here is a snippet of the snapshot test: all the different artefacts must be identical on every run.

```javascript
// Safety net for refactors: cut list, parts list and sheet layout for the default dimensions must not change.
for (const file of ['cut-list.csv', 'parts-list.csv', 'sheet-layout.csv', 'saw-cuts.csv']) {
  test(`snapshot ${file}`, () => {
    const run = generate(dimensions());
    const actual = fs.readFileSync(path.join(run.outDir, file), 'utf8');
    const expected = fs.readFileSync(path.join(__dirname, 'snapshot', file), 'utf8');
    assert.strictEqual(actual, expected, `${file} differs from the snapshot`);
  });
}
```

To push the program to its limits, I introduced a property test. It runs 2,000 random attics through the logic to see whether the program itself would at some point say the cabinet can't be designed.

```javascript
for (const drawer of [model.cabinet.lowerDrawer, model.cabinet.upperDrawer]) {
  assert.ok(drawer.backHeight <= drawer.height, `${label}: ${drawer.position} back higher than the box`);
}
assert.strictEqual(placed, pieces, `${label}: not every piece is on a sheet`);
```

![Slopespace overview drawing of a wide, low cabinet of 2396 × 527 mm under a shallow 38° roof slope, with two long drawers]({{ '/assets/images/2026/12/slopespace-random-wide.webp' | relative_url }})
![Slopespace overview drawing of a narrow, tall cabinet of 796 × 1098 mm under a steep 66° roof slope, with two high drawers]({{ '/assets/images/2026/12/slopespace-random-narrow.webp' | relative_url }})
![Slopespace overview drawing of a deep cabinet of 1296 × 798 mm with 300 mm of flat ceiling before a 45° slope, with two drawers]({{ '/assets/images/2026/12/slopespace-random-deep.webp' | relative_url }})
{: .image-trio}

*Three very different attics through Slopespace: wide and low, narrow and tall, and deep with a long flat ceiling.*

442 of them produced a cabinet that passed every check. The other 1,558 were refused, each with a message that names the limit:

| Why the program refused the attic | Attics |
| --- | ---: |
| A part is too big for a plywood sheet | 583 |
| A drawer slide is too long for the roof slope | 346 |
| A part only fits on the sheet across the grain | 313 |
| A compartment is too low for a drawer | 158 |
| The roof leaves no room for the cabinet: too little flat ceiling, or an upper drawer that would stick out | 136 |
| The space is too small for a drawer box | 22 |
| **Total refused** | **1,558** |

Those refusals are the point of the test: the program recognises an attic it cannot build and says why, instead of drawing a cabinet that doesn't fit. Or has bad structual integrity. The test itself fails when fewer than 1 in 10 attics get through, so it can't pass by refusing everything. To keep enough real cabinets in the test, most random values stay within realistic limits for a room.

### Replacing hardcoded assumptions

The original code had hardcoded values or too narrowly scoped logic for other kinds of dimensions. Here is a before and after of a hardcoded angle, for example.

```javascript
// First version: the roof angle is calculated from the dimensions…
const ANG = Math.atan(1 / K) * 180 / Math.PI;

// …but the part notes have the saw angle typed in ("back edge bevelled at 46°")
note: 'Achterkant onder 46° afgeschuind; bovenzijde ' + Math.round(yi(S.H)) + ' diep',
```

<!-- COACH 1: "The calculated angle is now used across the tool." The before shows 46° typed into the note, but the after never shows the note using the calculated value, so the fix does not quite land. Your exploded view says 46.2°: what would that 0.2° have meant at the saw, or for a roof with another slope? That number is the concrete proof this section needs. -->

The calculated angle is now used across the tool.

```javascript
const slope = (installation.depth - flatDepth) / installation.height; // depth per mm of height of the sloped roof
const roofAngle = (Math.atan(1 / slope) * 180) / Math.PI;
const bevelAngle = 90 - roofAngle; // saw blade tilt for the bevelled back edges (base and top)
```

## Learning carpentry from software

Now I had a program that could generate different cabinets for different dimensions. Back I went to Claude to challenge the application itself, do research on carpentry and come up with suggestions to prevent beginner mistakes.
After a few iterations, [Slopespace](/projects/slopespace/) was ready to be tested in real life.
It generated a complete drawing book with building plans from different angles, pointing out the joints, the spacing between drawers and the amount of material I needed to buy at the hardware store.

<!-- COACH 2: "Apart from some clarifications in the written text". The reader has to read this sentence twice: it mixes the instructions you clarified with the distances that checked out. Which clarifications did you make, and did any measurement in the attic differ from the drawing book? "As far as I could tell" also invites the question: what did you measure? -->

<!-- COACH (works): "not because I wanted to know the specific answer". Asking for the process instead of the answer is the real lesson of the post, and the drawer space versus structural integrity example makes it concrete. This is the voice to keep: what you did and why. -->

Still, I wanted to validate the design with the original outline dimensions I supplied in the beginning. So I went up to the attic with the drawing book to measure all the calculated dimensions once again. Apart from some clarifications in the written text of the assembly phase, all distances in the document were sound as far as I could tell.
I started to understand the domain of carpentry a bit better at this point: thinking ahead in a 3D model, measuring twice and then once more to be sure.
Every question that came up that I couldn't solve myself, I asked Claude, not because I wanted to know the specific answer, but to learn what the process of getting to the answer looked like.
For example, whether I could change the layout of the cabinet so that more space could be used for the drawer, without making the structural integrity unacceptable.
Claude could point out why the design was chosen in the first place, and what would happen if we changed it.

With every answer, the drawing book grew bigger and more guidance was added. New views were introduced that show not only the finished product but also an exploded view of the cabinet, so you can see how the separate parts fit together.

![Exploded view from the Slopespace drawing book: the cabinet base, two triangular side walls, the top and the sloped back panel pulled apart, with a numbered parts list and notes on the screws and the 46.2° bevel]({{ '/assets/images/2026/12/slopespace-exploded-view.webp' | relative_url }})

There is also a page with the factory dimensions of sheets of plywood, with the individual parts mapped out to have as little waste as possible.

![Sheet layout from the Slopespace drawing book: an 18 mm plywood sheet of 2440 × 1220 mm with the cabinet base, a pair of side walls split along a diagonal, drawer sides and drawer panels, 87% of the sheet used]({{ '/assets/images/2026/12/slopespace-sheet-layout.webp' | relative_url }})

<!-- COACH (works): "wood warps, walls aren't perfectly straight". Honest about what calculations and tests cannot catch, with a real number (four evenings) and a clean bridge to part 2. It deserves more room, perhaps its own short section on what the tests cannot tell you. -->

After about four evenings, the drawing book was, in my opinion, complete and elaborate enough to start. Honestly, there is a limit to theoretical drawings anyway. In practice wood warps, walls aren't perfectly straight and slides might be off by a couple of millimetres.
Eventually you do have to start building and perhaps improvise during the installation. At least the cabinet itself should be sound according to the calculations and tests.

## Conclusion

Starting with a program instead of a drawing paid off. Drawing a design myself or relying on the first reply from an AI chat would probably not have worked out. The hardcoded assumptions and missing requirements, which I didn't think of until I started iterating on the design, wouldn't have resulted in the right cabinet.

<!-- COACH 3: "with a simple click". The code in the post calls generate() from a test; is Slopespace really a click, or a command? A reader who opens the repository after this sentence should find what you promised. -->

Now I have a program where I can generate, verify and adjust a design with a simple click. And while creating Slopespace, I learned more about the domain of carpentry.

But the proof of the pudding is in the eating. At some point I have to pick up the plunge saw and start assembling and installing the cabinet. That is what part 2 is about.

Until then, the program is there to try. From the start I wanted to make my research and the work in Slopespace open source. Maybe it can support more types of cabinets or edge cases in the future. Interested in trying it out and perhaps contributing? See the [Slopespace project page](/projects/slopespace/).

## References

- [Slopespace repository](https://github.com/wouterfennis/slopespace)
- [Slopespace project page](/projects/slopespace/)
- [My experience with GitHub Copilot in an open-source project](/2025/11/14/my-experience-with-github-copilot-in-an-open-source-project/)
- [Node.js test runner (node:test)](https://nodejs.org/api/test.html)
- [Node.js assert module (node:assert)](https://nodejs.org/api/assert.html)
