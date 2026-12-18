# Slopespace part 1: to do before publishing

Post: `_posts/2026-12-15-part-1-building-a-sloped-cabinet-with-javascript.md`.
The `COACH n` numbers refer to the review comments in the post; delete a comment when its point is dealt with.
The original conversation with Claude is in `C:\Git\knieschot-tekening\transcript.md` (Dutch).

## Done

- [x] Language fixes, knee wall photo, AI note in the author card.
- [x] Title, one intro, architecture, testing in one place, combined ending.
- [x] Chat window with the first conversation and an attachment block for the first design.
- [x] How I saw Claude was programming (its reasoning) and the switch from the chat to Claude Code locally.

## Show, don't summarise

- [ ] COACH 1: lead with the contrast "there I knew the domain, here I did not"; reconsider the "vibe coding" label.
- [ ] COACH 2: show how the property test generates random attics, and give its result.
  Source: `test/property.test.js` in Slopespace (`randomDimensions`, fixed seed, a clean error or a consistent result).
- [ ] COACH 3: show the note using the calculated angle; use the 46° versus 46.2° detail.
- [ ] COACH 4: which clarifications did you make, and what did you measure in the attic?
- [ ] COACH 5: "with a simple click": is it a click or a command? The first version had `genereer.cmd` to double-click.

## Other

- [ ] Check the chat window and the image pair (4:3 photo next to a 2:1 drawing) in light and dark mode, and on a phone.
- [ ] Decide on a short "What the tests cannot tell me" section (planned in `slopespace-series.md`).
- [ ] Update the LinkedIn text in `docs/marketing/2026-12-15-part-1-building-a-sloped-cabinet-with-javascript.md` to match the post.
- [ ] Remove all `COACH` comments, then run `npm run check:post -- <post>` and `bundle exec jekyll build`.
- [ ] Commit the chat window changes (post and `_sass/components.scss`).
- [ ] When part 2 is published: link it in the ending ("That is what part 2 is about") and give it `series: "Slopespace"`, so the series box links both parts.
- [ ] Delete this file once part 1 is published; move the part 2 item to the series outline first.
