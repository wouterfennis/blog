---
layout: post
title: "Part 1: Building a sloped cabinet with JavaScript"
date: 2026-12-15
categories: [Programming]
image: /assets/images/2026/12/slopespace-overview.jpg
description: "How I turned an AI-generated cabinet design into a tested JavaScript program that designs a sloped knee wall cabinet before the first saw cut."
tags: [javascript, claude code, woodworking, refactoring, snapshot testing, property testing, ai pair programming, diy]
ai_editing: true
---

<!-- COACH 1: Title "Building a sloped cabinet with JavaScript". A reader expects sawing and screws, but this part only designs; the build is part 2. The body never uses the word "building" for what happens here. Does the title promise this part or the series? -->

<!-- COACH (works): "A waste of space!" The triangle you can only reach on your knees is a picture every attic owner recognises, and "Let's automate it!" sets up the whole post in one turn. Keep opening with a scene like this. -->

Behind the low wall of our attic there is a triangle of empty space that you can only reach on your knees. A waste of space! With some drawers there the storage in the attic becomes much more efficient. These cabinets always have custom dimensions, so no furniture store sells a cabinet with a sloped back, and I had never built one. So I did what a software engineer does with a problem they don't understand: let's automate it! In this first part of two I design the cabinet in code; in part 2 I build it.

![3D drawing of a two-drawer plywood cabinet with a sloped back, with the Slopespace logo in the corner]({{ '/assets/images/2026/12/slopespace-overview.jpg' | relative_url }})

<!-- COACH 2: "When we were finishing up our attic renovation". The reader has just read the attic, the knee wall and the drawers in the opening; this paragraph tells it again (with "perfect!" echoing "A waste of space!"), and "Why self-made?" repeats "never built a cabinet" and the furniture store a third time. The only new things are the word knieschot, the AI idea and the reuse motive at the end of "Why self-made?". Where does each of those belong once the repeats are gone? -->

When we were finishing up our attic renovation, we wanted to make sure there would be enough storage space once it was finished.
In the Netherlands it is common to have sloped roofs. When you stand in the attic, the area of the roof that reaches your knee and goes down to the attic floor is called the *knieschot*, or knee wall in English. This is a perfect area for storage, and with a cabinet with sliding drawers I don't have to crawl to get my stuff. Perfect!
Building a custom cabinet myself is something else, though, and my time and resources are finite. I wanted a clear and 'proven' design for my attic. Perhaps with an AI model I can at least get started.

![Side view of an attic with a standing person for scale: a sloped roof with a dormer on one side, a low knee wall on each side and the empty triangular space behind each knee wall]({{ '/assets/images/2026/12/attic-knee-wall.webp' | relative_url }})
![The open knee wall in our attic: behind the opening the sloped roof runs down to a wooden floor with pipes along the back, and timber beams lie in front of it]({{ '/assets/images/2026/12/attic-knee-wall-photo.webp' | relative_url }})
{: .image-pair}

## Why self-made?

I have worked with wood before, but I had never built a cabinet. A knee wall area is sloped and has particular dimensions. It is not something you can buy straight from a furniture store, not without modifications anyway.
I find carpentry an interesting trade, though, and I'm always up for a challenge when it comes to these things. If I can teach myself to design, verify and build a cabinet that perfectly fits in our attic, I can use it for other carpentry problems as well.

## Give me the program, not the answer

<!-- COACH 3: "it did not occur to Claude". This is the moment your domain knowledge meets the AI's assumption, and the reader only gets a summary closed with "Which was awkward to see." What did you type when you saw the straight drawer, and what did Claude answer? Also check "one big drawer instead of two": did Claude guess there, or had you not asked for two? An example only proves the point if Claude assumed something you knew. -->

Before driving off to the hardware store, I wanted to have drawings that not only represent a cabinet but also give me insight into the challenging or critical parts of the design. So first I asked Claude what it needed to know from me to give me an initial sketch.
Dimensions, materials and other limitations went in, and out came a blueprint that at first glance wasn't that bad. It was full of assumptions, though: one big drawer instead of two. And for some reason it did not occur to Claude to make the drawer itself sloped to follow the roof, which was awkward to see.

<!-- COACH 4: "Claude itself programs something internally". This is the hinge of the whole post, but the blockquote makes it look like a quote from someone else, and the reader has to take the claim on trust. How did you find out: did you see the code in the chat? One sentence of what you saw would make the turn believable. -->

> It struck me, however, that for design prompts Claude itself programs something internally and only shows me the end result. Not how it arrived at the design.

If I take that quickly assembled program and make it more robust and dynamic at the same time using my software engineering skills, I might be able to have a design that is not only sound, but comes with the specific instructions I need to build it.
That would prevent me from starting from scratch, making assumptions and wasting material.

![Side view of the cabinet: the sloped back runs from the top front to the back of the floor, with a short upper drawer and a long lower drawer underneath it]({{ '/assets/images/2026/12/slopespace-side-section.webp' | relative_url }})

## The plan

<!-- COACH 5: "Vibe coding software isn't new". The plan that follows (snapshot tests, clean code, architecture) is the opposite of vibe coding, so the label works against you, and the sentence uses the other post's title as if it were a place ("on open source projects in my experience with..."). What should the reader take from the Copilot post here? The contrast in your next line ("there I knew the domain, here I did not") is the point; lead with it. -->

Vibe coding software isn't new to me: I wrote about doing it on an open-source project in [my experience with GitHub Copilot in an open-source project](/2025/11/14/my-experience-with-github-copilot-in-an-open-source-project/).
Here it felt similar, but with one big difference: there I knew the domain, here I did not.

Without domain knowledge, I figured I needed to tackle this purely from a system perspective for the first few iterations. Build a good algorithm and assess the designs that come out of it. Maybe it will not always produce a perfect cabinet, but as long as it fits in the assigned space, all the boards match up and I can check this visually in the drawings, I'm satisfied for now.

<!-- COACH 6: "Determine the architecture of this local application". Steps 4 and 5 promise an architecture choice, dropped features and replaced assumptions, but the body only pays off the tests and one hardcoded angle. Which architecture did you pick and which feature did you drop? Give one concrete line for each, or trim the list to what the post shows. -->

With the original code, which was written in JavaScript, I started a Git repository and worked in the following order:

1. Apply a basic testing harness, with snapshot tests to save the status quo. Any changes that are made in the initial refactorings can be verified against the original snapshots.
2. Apply clean code principles. Clear naming conventions, not too much complexity all in one place. Readable procedures so that I can learn the domain myself as well.
3. Extend the test coverage and documentation to a good level for real future refactorings.
4. Determine the architecture of this local application, how to organise the logic at a high level.
5. Start implementing the chosen architecture, move code around. Drop unwanted features, increase the functionality by replacing hardcoded assumptions made by Claude with dynamic values. All backed by the testing from steps 1 and 3.

<!-- COACH 7: "The testing harness". Under this heading the reader also gets the hardcoded angle refactor, while the property test sits much later in "Learning carpentry from software". Would the testing story read better in one place, with the angle refactor under its own heading? Your earlier post on snapshot testing (/2023/03/27/snapshot-testing-with-verify/) is a natural internal link here. -->

### The testing harness

Initially, it was important to snapshot the current output of the program so future drifts can be detected and analysed more easily. I don't mind behaviour changes, as long as they are expected from the code changes themselves.
Here is a snippet of the snapshot test: all the different artefacts must be identical on every run.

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

The original code had hardcoded values or too narrowly scoped logic for other kinds of dimensions. Here is a before and after of a hardcoded angle, for example.

```javascript
// First version: the roof angle is calculated from the dimensions…
const ANG = Math.atan(1 / K) * 180 / Math.PI;

// …but the part notes have the saw angle typed in ("back edge bevelled at 46°")
note: 'Achterkant onder 46° afgeschuind; bovenzijde ' + Math.round(yi(S.H)) + ' diep',
```

<!-- COACH 8: "The calculated angle is now used across the tool." The before shows 46° typed into the note, but the after never shows the note using the calculated value, so the fix does not quite land. Your exploded view says 46.2°: what would that 0.2° have meant at the saw, or for a roof with another slope? That number is the concrete proof this section needs. -->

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

<!-- COACH 9: "Apart from some clarifications in the written text". The reader has to read this sentence twice: it mixes the instructions you clarified with the distances that checked out. Which clarifications did you make, and did any measurement in the attic differ from the drawing book? "As far as I could tell" also invites the question: what did you measure? -->

<!-- COACH (works): "not because I wanted to know the specific answer". Asking for the process instead of the answer is the real lesson of the post, and the drawer space versus structural integrity example makes it concrete. This is the voice to keep: what you did and why. -->

Still, I wanted to validate the design with the original outline dimensions I supplied in the beginning. So I went up to the attic with the drawing book to measure all the calculated dimensions once again. Apart from some clarifications in the written text of the assembly phase, all distances in the document were sound as far as I could tell.
I started to understand the domain of carpentry a bit better at this point: thinking ahead in a 3D model, measuring twice and then once more to be sure.
Every question that came up that I couldn't solve myself, I asked Claude, not because I wanted to know the specific answer, but to learn what the process of getting to the answer looked like.
For example, whether I could change the layout of the cabinet so that more space could be used for the drawer, without making the structural integrity unacceptable.
Claude could point out why the design was chosen in the first place, and what would happen if we changed it.

<!-- COACH 10: "It runs 2,000 random attics". The snippet shows only the assertions, so the reader never sees what a random attic is, and the text never says what happened: did any of the 2,000 fail, and what did that teach you about the design? Show the generation lines from the test and give the result. -->

To push the program to its limits, I introduced a property test. It runs 2,000 random attics through the logic to see whether the program itself would at some point say the cabinet can't be designed.

```javascript
for (const drawer of [model.cabinet.lowerDrawer, model.cabinet.upperDrawer]) {
  assert.ok(drawer.backHeight <= drawer.height, `${label}: ${drawer.position} back higher than the box`);
}
assert.strictEqual(placed, pieces, `${label}: not every piece is on a sheet`);
```

<!-- COACH 11: "And so the drawing book grew". "And so" points back to the property test, but the growing drawing book follows from the carpentry advice two paragraphs earlier. Which paragraph is this one really continuing? -->

And so the drawing book grew bigger and more guidance was added. New views were introduced that show not only the finished product but also an exploded view of the cabinet, so you can see how the separate parts fit together.

![Exploded view from the Slopespace drawing book: the cabinet base, two triangular side walls, the top and the sloped back panel pulled apart, with a numbered parts list and notes on the screws and the 46.2° bevel]({{ '/assets/images/2026/12/slopespace-exploded-view.webp' | relative_url }})

There is also a page with the factory dimensions of sheets of plywood, with the individual parts mapped out to have as little waste as possible.

![Sheet layout from the Slopespace drawing book: an 18 mm plywood sheet of 2440 × 1220 mm with the cabinet base, a pair of side walls split along a diagonal, drawer sides and drawer panels, 87% of the sheet used]({{ '/assets/images/2026/12/slopespace-sheet-layout.webp' | relative_url }})

<!-- COACH (works): "wood warps, walls aren't perfectly straight". Honest about what calculations and tests cannot catch, with a real number (four evenings) and a clean bridge to part 2. It deserves more room, perhaps its own short section on what the tests cannot tell you. -->

After about four evenings, the drawing book was, in my opinion, complete and elaborate enough to start. Honestly, there is a limit to theoretical drawings anyway. In practice wood warps, walls aren't perfectly straight and slides might be off by a couple of millimetres.
Eventually you do have to start building and perhaps improvise during the installation. At least the cabinet itself should be sound according to the calculations and tests.

## Conclusion

<!-- COACH 12: "But I started programming first." This is the line that carries the post, and it only appears in the conclusion. Could it work harder near the opening, where "Let's automate it!" makes the same turn? Then the conclusion can show what that choice gave you. -->

I wanted to build a cabinet, so I needed a design. But I started programming first.
I'm glad I did. Drawing a design myself or relying on the first reply from an AI chat would probably not have worked out. The hardcoded assumptions and missing requirements, which I didn't think of until I started iterating on the design, wouldn't have resulted in the right cabinet.

<!-- COACH 13: "with a simple click". The code in the post calls generate() from a test; is Slopespace really a click, or a command? A reader who opens the repository after this sentence should find what you promised. -->

Now I have a program where I can generate, verify and adjust a design with a simple click. And while creating Slopespace, I learned more about the domain of carpentry.

From the start I wanted to make my research and the work in Slopespace open source. Maybe it can support more types of cabinets or edge cases in the future. Interested in trying it out and perhaps contributing? See the [Slopespace project page](/projects/slopespace/).

<!-- COACH 14: "But the proof of the pudding". The post ends on two one-line paragraphs that both say "part 2 will tell", after the call to contribute has already closed the topic. Which ending do you want the reader to leave with: the open-source invitation or the plunge saw? -->

But the proof of the pudding is in the eating. At some point I have to pick up the plunge saw and start assembling and installing the cabinet.

In part 2 I'll continue with the actual build.

## References

- [Slopespace repository](https://github.com/wouterfennis/slopespace)
- [Slopespace project page](/projects/slopespace/)
- [My experience with GitHub Copilot in an open-source project](/2025/11/14/my-experience-with-github-copilot-in-an-open-source-project/)
- [Node.js test runner (node:test)](https://nodejs.org/api/test.html)
- [Node.js assert module (node:assert)](https://nodejs.org/api/assert.html)
