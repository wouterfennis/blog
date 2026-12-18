---
layout: post
title: "Part 1: Building a sloped cabinet with Typescript"
date: 2026-12-15
categories: [Programming]
image: /assets/images/2026/12/slopespace-overview.jpg
description: "How I turned an AI-generated cabinet design into a tested program that designs a sloped knee wall cabinet before the first saw cut."
tags: [javascript, claude code, woodworking, refactoring, snapshot testing, ai pair programming, diy]
---

INTRO


When we were finishing up our attic renovation we wanted to make sure there is enough storage space available in the new situation.
In the Netherlands it is common to have sloped roofs. When standing in the attic, the area of the roof that reaches your knee and goes down to the attic flooring is called the 'Knieschot' or kneewall in English. This is a perfect area for storage, and with a cabinet with sliding drawers I don't have to crawl to get my stuff, perfect!
Building a custom cabinet myself is something else though and my time and resources are finite. I wanted a clear and 'proven' design for my attic, perhaps with an AI model I can at least get started.

DRAWN PICTURE OF ATTIC 


PICTURE OF ACTUAL KNIESCHOT

## Why self-made?

I worked with wood before, but I never build a cabinet. A kneewall area is sloped and has particular dimensions. It is not something you can buy straigth from a furniture store, not without modifications anyway.
I find carpentry an interesting trade though and I'm always up for a challenge when it comes to these things. If I can learn myself to design, verify and build a cabinet that perfectly fits in our attic. I can use it for other carpentry VRAAGSTUKKEN as well.

## Give me the program, not the answer

Before driving off to the hardware store I wanted to have drawings that not only represent a cabinet but also give me insights in the challenging or critical parts of the design. So first I asked Claude what it needed to know from me to give me an initial sketch.
Dimensions, materials and other limitations went in and out came a blueprint that on first glance wasn't that bad.
It however struck me that Claude itself for these kind of prompts will program something internally and only shows me end result.
If I take that quickly assembled program however, and make it more robust and dynamic at the same time using my software engineering skills. I might be able to have a design that is not only sound, but with specific instructions I need to build it. Prevents me from starting from scratch, making assumptions and wasting material.

PICTURE OF CABINET FROM BOOK

## The plan

Vibecoding software isn't new and something I've done before on open source projects in ([my experience with GitHub Copilot in an open-source project](/2025/11/14/my-experience-with-github-copilot-in-an-open-source-project/))
Here it felt similar, but with one big difference: There I knew the domain, here I did not.

Without domain knowledge, I figured I need to tackle this purely from a system perspective for the first few iterations. Build a good algorithm, assess the designs that come from it. Maybe it will not always produce a perfect cabinet, but as long as the basic shape is always correct I'm satisfied.

With the original code that was written in typescript I started a Git repository and worked in the following order

1. Apply a basic testing harness, with Snapshot tests to save the status quo. Any changes that are made in the inital refactorings, can be verified against the original snapshots.
2. Apply Clean Coding principles. Clear naming conventions, not too much complexity all in one place. Readable procedures so that I can learn the domain myself as well
3. Extend the test coverage and documentation to a good level for real future refactorings
4. Dertermine the architecture of this local application, how to organize the logic on a broad perspective
5. Start implementing the chosen architecture, move code around. Drop unwanted features, increase the functionality by replacing hardcoded assumptions by Claude with dynamic values. All backed by the testing from step 1 and 3.

## Learning carpentry from software

Now I had a program that could generate different cabinets for different dimenions. Back I went to Claude to challenge the application itself, do research on carpentry and come with suggestions to prevent beginner mistakes.
After a few interations Slopespace(PROJECT PAGE) was ready to be tested in real life.
It generated a complete drawing book with building plans from different angles. Pointing out the joints, the spacing between drawers and calculated the amount of material I needed to buy at the hardware store.

Still, I wanted to validate the design with the original outline dimensions I supplied in the beginning. So up I went with the drawing book towards the attic to measure all the calculated dimensions once again. Apart from some clarifications in the document itself all distances were sound as far as I could tell.
I started to understand the domain of carpentry a bit better at this point. Thinking ahead in a 3D model, measuring twice and then once more to be sure. Optimising the space without depleting(CORRECT WORD?) structural integrety.
Every question that came up that I couldn't solve myself I forwarded towards Claude, not because I wanted to know the specific anwser. But to know what the proces of getting to the anwser looked like.

And so the drawing book grew bigger and more guidance was added. New views were introduced to not only show the finished product, but an exploded view of the cabinet too see all the separate parts assemble.

EXPLODED VIEW OF THE CABINET

A page with the factory dimensions of sheets of plywood with the individual parts mapped out to have as little as waste as possible.

SAW VIEW

And so in the course of about 4 evenings the drawing book was in my opionion complete and elborate enough to start. Honestly there comes a limit to theoretical drawings anyway. In practice wood curves, walls aren't perfectly straight and slides might be off by a couple of millimeters.
In the second part I'll be driving off towards the hardware store to get the materials and start building!

(WHERE TO PUT THIS?)
From the start I wanted to make my research and the work in Slopespace open source. Maybe it can support more types of cabinets or edge cases in the future. Interested in trying it out and perhaps contributing? See PROJECT PAGE

## Conclusion

I wanted to build a cabinet, I needed a design. But I started programming first.
I'm glad I did. Drawing a design myself or relying on the first reply from an AI chat would be a risk. Now I have a program where I can generate, verify and adjust a design with a simple click.

But the proof of the pudding is in the eating. At one point I need to get take the INVALZAAG and start assembling and installing the cabinets.

In part 2 I'll continue on the actual build.