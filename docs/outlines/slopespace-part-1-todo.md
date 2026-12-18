# Slopespace part 1: to do before publishing

Post: `_posts/2026-12-15-part-1-building-a-sloped-cabinet-with-javascript.md`.
The `COACH n` numbers refer to the review comments in the post; delete a comment when its point is dealt with.
The original conversation with Claude is in `C:\Git\knieschot-tekening\transcript.md` (Dutch).

## Done

- [x] Language fixes, knee wall photo, AI note in the author card.
- [x] Title, one intro, architecture, testing in one place, combined ending.
- [x] Chat window with the first conversation and an attachment block for the first design.
- [x] Property test result (442 accepted, 1,558 refused, none failed) with a table of refusal reasons.
- [x] Three generated cabinets side by side under the property test (`{: .image-trio}`).
- [x] How I saw Claude was programming (its reasoning) and the switch from the chat to Claude Code locally.

## Show, don't summarise

- [ ] COACH 1: show the note using the calculated angle; use the 46° versus 46.2° detail.
- [ ] COACH 2: which clarifications did you make, and what did you measure in the attic?
- [ ] COACH 3: "with a simple click": is it a click or a command? The first version had `genereer.cmd` to double-click.

## Other

- [ ] Check the chat window and the image pair (4:3 photo next to a 2:1 drawing) in light and dark mode, and on a phone.
- [ ] Slopespace issue: on the overview drawing, a tall or deep cabinet overlaps the title and the notes (seen with 800 × 1100 × 650 and 1300 × 800 × 1100 mm).
- [ ] Decide on a short "What the tests cannot tell me" section (planned in `slopespace-series.md`).
- [ ] Update the LinkedIn text in `docs/marketing/2026-12-15-part-1-building-a-sloped-cabinet-with-javascript.md` to match the post.
- [ ] Remove all `COACH` comments, then run `npm run check:post -- <post>` and `bundle exec jekyll build`.
- [ ] Commit the chat window changes (post and `_sass/components.scss`).
- [ ] When part 2 is published: link it in the ending ("That is what part 2 is about") and give it `series: "Slopespace"`, so the series box links both parts.
- [ ] Delete this file once part 1 is published; move the part 2 item to the series outline first.
