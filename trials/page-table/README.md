# Loose pages on a table: a trial

A small product to find out if the lessons of the apple-design skill help. Asked for by PRIYANSHU on 26 December 2026: "we will test it and test it in a way that it proves productive. If it's productive, only and only then we will try them." It copies a habit of theirs: tear out pages, lay them on a table, sort them into piles, gather them into one book, spread them out again.

Open `index.html` through a small local server (`python3 -m http.server`).

- **Version A** uses the skill's lessons: a pushed page keeps the hand's speed, slides to where it would come to rest, joins a pile lying there, gives way at the edge and settles after a push.
- **Version B** does not: a page stops where it is let go, and the edge is hard.
- Pages, piles, book and calm speed are the same in both. All of the difference is in `move.js`.
- The look is the green card box, which PRIYANSHU already passed. Its files were copied, the originals are unchanged. New is only the torn edge of the pages.
- Not from the skill: its numbers. They arrive too quickly for PRIYANSHU's taste, so the push is slower. `move.js` says which numbers were chosen and why.
- Left out: letter spacing and sound. They are not about movement and would blur the comparison.

- **Version C** (26 December, after PRIYANSHU liked A and B "each for its place") joins them: B inside a canvas, A outside, one smooth change between. Its own files: `c-move.js` (only the numbers), `c.js`, `c.css`, `world/`. A and B are unchanged; they only got a button to C. The page opens on C; `#a` at the end of the address opens A.

## Version C

- **Ground decides, not the finger.** A scroll follows the finger the same way everywhere. After letting go, cloth (inside) takes a push away within about 15 to 70 px on the screen; polished wood (outside) lets it slide like A.
- **The edge.** Below 1100 px/s it always holds a scroll, giving way a little. From there to 1900 px/s the cloth slows it less and less, so there is no sudden switch; from about 1500 px/s it leaves. A circle on the way catches what is pushed into it, up to 20 scrolls. Nothing comes to rest half in, half out.
- **The view goes along** when a scroll would leave the screen, and moves at the screen's edge while one is carried.
- **Look:** cut from the approved Learning Notes paintings by `world/make-art.py` (open page, night valley, mill, starry hills, roller wood). No dragon, because it is being repainted. Letters: IM Fell DW Pica and EB Garamond.
- **Not in it:** piles, tying scrolls together, a new scroll, search, thousands of pages.

**Tested, C:** 24,000 calculated pushes at four sizes of the view (none ends on an edge or off the desk, no strong push speeds up after the finger has left); simulated touch at phone and tablet size; carrying, catching in flight, two-finger zoom, keys, reduced motion, turning the phone; pictures at five screen sizes. The first picture of A was compared with the one before: identical.

## The Table (`table.html`)

Working page: https://claude.ai/artifact/QUq8d3kwW2qqMyzm21hiAo

The next version, built after PRIYANSHU liked its drawing (26 December, 13:38: "I would say they are good ... the table thing, let's complete this development"). It stands beside A, B and C, which stay as they are. `table.html` is shown as a page of its own.

**One idea: what lies in the light is open.**

- Seven tall painted scrolls stand at the back, one for each subject. One press unrolls a silk cloth in its colour with its pages. One more press opens a page. On a phone the row moves sideways with a finger; from an iPad on, all seven are seen.
- A second scroll opens beside the first, on the side it came from. Two at most.
- An open page carried or thrown aside rolls up and stays there. Laid on its tall scroll, it goes back inside.
- On a page: full screen, three dots, cross. At the front: Back, Forward, New page. At the top: Search.
- Outside a page fingers move things. Inside a page the Apple Pencil writes. A finger press on words types. "Write with a finger too" is under the three dots.
- The silk cord: pages laid on it are tied into one chapter by pulling the tassel; one press spreads them again. It is Claude's idea and not approved. To take it out: the `cord` part of `table.html`, `overCord` and `tie` in `t-hands.js`, the menu line in `t-signs.js`.

**Movement:** version C's numbers (`c-move.js`) through `letGoT` in `t-place.js`: a soft push in the light stops short, a strong one leaves it, on the lacquer a scroll slides on. Everything can be caught on its way. Words are dark at once; a message rises in 0.72 s and leaves in 0.62 s (PRIYANSHU's final value of 26 December).

**Files:** `t-data.js` (the 35 pages), `t-place.js` (all places and sizes, `WIDE` and `TALL`), `t-art.js` (where each cut-out lay, written by a script), `t-page.js` (one open page), `table.js` (what is true, and drawing it), `t-hands.js` (fingers, mouse, Pencil, typing), `t-signs.js` (signs, menu, search), `table.css`, `table/` (pictures), `table/make-art/` (how the pictures were cut; they need the painted sheets, which are in the project files).

**Pictures:** painted with Gemini as one series in one chat, with our own loved valley and mountain keep laid into the window; then our own hand over everything: uneven lines, rough light, the grain of the valley's paper (`make-art/hand.py`).

**Tested:** 21 actions in one go with simulated touch, mouse and Pencil at five screen sizes, then Back to the beginning and Forward to the end; reduced motion; the project's testing tool. **Not tested:** a real iPhone, a real iPad and a real Apple Pencil.

**Not in it:** saving (a reload starts again), scrolling a very long page, more than five pages on the cord.

**Tested, A and B:** phone, small phone, tablet, computer, day and night, touch, turning the phone, 14 pages, long words. The test script named three things that are meant to be so: a sliding press moves a page, quick presses can move it too, and a sliding press on "Show me the difference" scrolls. **Not tested:** a real iPhone, and Safari.

**Verdict:** A and B, 26 December: "Okay, I like it", both, each for its own place. C: open. Which single lessons to keep is not decided, so nothing from here becomes a lesson yet.

## The line version (`plain.html`)

The next Table in plain lines, to press before anything is painted (26 December, from PRIYANSHU's rough diagrams). Nothing in it is approved.

- **Two bars at the top, locked.** The upper one always stays: list, Back, Next, tabs (first the whole table, then every open subject), search, settings. The lower one follows the view: whole table, one subject, one page. A later feature gets a line in `ADD` (`p-bars.js`), and the bars stay as they are.
- **Every scroll opens where it lies, nothing else moves.** A new subject lies at the edge and the table grows. There is no limit to the pages.
- **Text from above** (26 December, 17:14: "entire page text should be visible from top view too"): a page on the table shows its real text in letters that keep a readable size (13 to 19 px). An opened scroll fills the window, so that nine or ten pages can be read at once on an iPad or computer, about eight on an iPhone.
- **Size:** the mark in the lower right corner is pulled, for a page in an open scroll, for a scroll on the table. "Size" in the bar: Smaller, Larger, Whole text, Usual size. Neighbours keep their side and only move out as far as it needs; if the table grows much, the eye stays near instead of making every letter small.
- **Hands:** fingers move and zoom the table, holding lifts a page or a scroll, the mouse pulls a page at once. A page can also be laid on a tab. The Pencil works on pages and bars only.
- **Movement** (`p-move.js`), only what PRIYANSHU passed: a press plays with version E (even speed, soft stop, 0.72 s, back 0.62 s, letters dark after 0.14 s) and finishes before the next one starts; pages of a subject come 0.085 s apart, closer when there are many; a held thing follows the hand; a throw has version C's numbers. Adapted: pages lie in rows, so a push ends at the nearest free place, without a bounce, and a strong throw is caught by the next scroll on its way.
- **An open page is the complete view** (26 December, 17:59): everything below the two bars, no table at the sides. The words stand in a column in the middle, the same on every device; beside it is free paper to draw or type. What was written beside the column is seen on a phone by pulling the page smaller. It grows out of its place and returns there; Back, the tabs and two fingers lead back.
- **Pages:** brush, marker, eraser, lasso, text, link (`[[Name]]`), picture, sticky note; the foot shows which pages lead here.
- **Not in it:** table and voice in "Add", review questions, lines between pages, own order of tools. Nothing is kept after a reload.

Files: `p-data.js` (example pages), `p-ink.js` (strokes), `p-move.js` (movements), `p-place.js` (places and sizes), `p-leaf.js` (a page as it lies there), `p-table.js` (lower bar, drawing, hands), `p-page.js` (one page), `p-bars.js` (upper bar, search, list, settings), `plain.css`.
