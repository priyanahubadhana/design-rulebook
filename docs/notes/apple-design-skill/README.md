# What the apple-design skill does, and what we can learn from it

Information only, 26 December 2026. Nothing here is approved. PRIYANSHU asked for it in a pull request of its own, so that it can be deleted once we have learned from it. It is a separate topic and is not merged into our earlier lessons.

- `original-skill.md`: the skill, word for word, from [emilkowalski/skills](https://github.com/emilkowalski/skills/blob/main/skills/apple-design/SKILL.md), commit `82d613b` (17 December 2026). It is not installed: Claude does not load it from this folder.
- `LICENSE`: its licence (MIT, free to copy and change if this file stays with it).

## In short

It is one text file of about 3,400 words that Claude reads before it builds or reviews a page. It contains no program and no ready-made look. Emil Kowalski (formerly at Vercel and Linear, by his own account) took ideas from Apple's design talks and wrote down how to do them on the web.

Its one main idea: **a thing on the screen should behave like a thing in your hand.** It answers at once, follows the finger, keeps the finger's speed when you let go, and can be caught and turned round at any moment.

It teaches how things **move and respond**. It says little about what makes a page beautiful or special.

## What is inside

| Part of the skill | What it tells Claude to do |
| --- | --- |
| 1 Response | Show the press when the finger lands, not when it lifts. |
| 2, 10 Touch | Keep a dragged thing under the exact spot where it was grabbed. Wait about 10 points before deciding it is a drag. |
| 3 Interrupting | Start each new movement from where the thing is now. Never make the person wait for a movement to end. |
| 4 Springs | Use springs without bounce. Add a little bounce only after a flick or throw. |
| 5, 6 Letting go | Continue at the finger's speed, and land where the flick was heading, not at the nearest place. |
| 7, 8 Place | Leave by the way it came. Open from the thing that was pressed. |
| 9 Edges | Resist softly at the end of a list, no hard stop. |
| 11 Smoothness | Move only place, size and see-through-ness, because these are light for the device. |
| 12 Glass | See-through bars, with content passing below. Never glass on glass. |
| 13 Senses | Picture, sound and vibration at the same instant, and only when it matters. |
| 14 Comfort | A calmer version for people who switch off movement or see-through surfaces. Avoid slow swinging, about once in five seconds. |
| 15 Letters | Big letters closer together, small ones slightly wider. |
| 16, 17 Principles | Apple's eight principles from 2026, and "an interactive demo is worth a million static designs". |

The author's own example: flick a small video window towards a far corner. Without the skill it falls back to the nearest corner. With it, the window goes where you threw it ([his page](https://aiforui.dev/skills/apple-design)).

## Is it true to Apple? Checked against the talks

| Claim in the skill | Result |
| --- | --- |
| No bounce by default; 80% damping (a little bounce) after a swipe | **True.** Apple's example is the Music app: a tap opens without bounce, a swipe closes with a little ([2018 talk](https://developer.apple.com/videos/play/wwdc2018/803/)). |
| Answer at once, interrupt at any time, leave the way you came, land where the flick was heading, the 10 points | **True**, all in the 2018 talk. |
| Avoid swinging near once in five seconds | **True** ([2023 talk](https://developer.apple.com/videos/play/wwdc2023/10078/)). |
| Cause, harmony and use for sound and vibration | **True** ([2019 talk](https://developer.apple.com/videos/play/wwdc2019/810/)). |
| The eight principles | **True** as names and order ([2026 talk](https://developer.apple.com/videos/play/wwdc2026/250/)). The explanations are the author's summary. |
| "Concrete values Apple ships" (0.4 and 0.3 seconds for window, turning and drawer) | **Not confirmed.** These numbers are not in the spoken text of the 2018 talk. They may be on the slides, which could not be opened from here. |
| 0.55 for the soft edge | **Not official.** The skill doesn't name a source. [Another developer](https://medium.com/@esskeetit/how-uiscrollview-works-e418adc47060) chose the same number by measuring an iPhone and says Apple documents nothing. |

## Where to be careful

1. **Its speed is too quick for PRIYANSHU's taste.** The skill suggests springs of 0.3 to 0.4. Calculated, such a movement is nine tenths done after 0.19 to 0.25 seconds. The approved rising button needs 0.40. Even Apple's standard spring (0.34) was turned down on 26 December because things "feel like they are appearing faster". Take the behaviour, not the numbers.
2. **It advises changing the blur while a glass surface appears.** Chrome's own team calls animating a blur too slow to be practical ([source](https://developer.chrome.com/blog/animated-blur?hl=ko)). The approved movement uses no blur.
3. **It says CSS transitions can't be turned round smoothly.** That is too strict: they do turn round from where they are, but lose the speed. The author's own `gestures` skill allows them.
4. **It makes everything look like Apple if followed fully:** system letters, glass bars, quiet colours. On 23 December PRIYANSHU judged the page made with it "not for me".
5. **There is no proof that it improves results.** We found descriptions and praise, but no measured test. The 65,400 stars in the screenshot belong to the author's whole collection of skills, not to this one.
6. **It is still being corrected.** On 13 November the author removed two pieces of advice and corrected three others. Copies on other sites may be old.

## Compared with what we already have

**Most of it we already know.** Our note on smoothness (`learning/topics/04-how-smoothness-works.md` in the project files) took the same lessons from the same Apple talk on 23 December: springs, no bounce after a tap, a little after a flick, catch and turn round, leave the way you came, soft ends, land where the flick was heading. PRIYANSHU has also approved a page where cards can be dragged and flicked: [Satisfying motion demo](https://claude.ai/artifact/Qhcp7ERoLJ4fbfo9CXzeZd).

**What the skill adds:**

1. **Ready formulas** for two things we only had in words: where a flick would land, and how a soft edge gives way. In our demo a flicked card continues at the finger's speed, but its place is not worked out from the flick.
2. **Letters.** Spacing that changes with size. We found no such lesson in our notes.
3. **Sound and vibration.** Three short tests: is the cause clear, does it come at the same instant, is it useful? Our demo has sound, but we found no lesson on it.

**Ours goes further on:** never an empty moment, one surface that carries the words, and movement that comes from the product's own material. The skill does not cover these.

## Claude's recommendation

Do not install it. Keep the three additions as a short separate note, then close this pull request without merging.

The case against: with the skill installed, Claude would open these rules by itself; our own notes work only when Claude is pointed to them.

If we ever want a skill for dragging and throwing, the author's `gestures` skill looks like the better fit: it is less than half as long and covers only that. We read it but did not test it.

## How this was checked

Read in full: the skill, its history and the `gestures` skill. Searched for the claims above in Apple's published text of the talks from 2018, 2019, 2023 and 2026. The letter advice (2020 talk) was only looked at briefly. Our own notes were searched for the same topics. Not done: no new page was built with the skill, and nothing was tried on a real iPhone.
