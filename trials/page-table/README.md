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

**Tested, A and B:** phone, small phone, tablet, computer, day and night, touch, turning the phone, 14 pages, long words. The test script named three things that are meant to be so: a sliding press moves a page, quick presses can move it too, and a sliding press on "Show me the difference" scrolls. **Not tested:** a real iPhone, and Safari.

**Verdict:** A and B, 26 December: "Okay, I like it", both, each for its own place. C: open. Which single lessons to keep is not decided, so nothing from here becomes a lesson yet.
