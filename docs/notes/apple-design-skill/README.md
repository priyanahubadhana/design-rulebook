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
6. **It is still being corrected.** On 13 November the author removed three pieces of advice and fixed one. Copies on other sites may be old.

## Compared with what we already have

**We found the same ourselves:** open from the thing that was pressed, no bounce after a press, turn round halfway, show the press when the finger lands, a calmer version for people who need it.

**New for us, worth learning:**

1. **Throwing.** Carry on at the finger's speed and land where the flick was heading. Our movements mostly start from a press, so we have hardly touched this. It fits cards, scrolls, sheets and pages that are pulled by hand.
2. **When bounce is right.** Only when the hand gave the thing a push. This explains why bounce felt wrong on our pressed buttons, and where it could feel right.
3. **Soft edges.** A list or scroll that gives a little at its end.
4. **Letters.** Spacing that changes with size.

**Ours goes further on:** never an empty moment, one surface that carries the words, and movement that comes from the product's own material. The skill does not cover these.

## Claude's recommendation

Do not install it. Learn the four new points, try "throwing" once on something PRIYANSHU already likes (beside the finished version, never in it), then close this pull request.

The case against: without the skill installed, Claude has to be pointed to these notes when it builds something that is dragged or thrown.

If we ever want a skill for this, the author's `gestures` skill is a better fit than this one: it is less than half as long and covers only dragging and throwing. We read it but did not test it.

## How this was checked

Read in full: the skill, its history and the `gestures` skill. Searched for the claims above in Apple's published text of the talks from 2018, 2019, 2023 and 2026. The letter advice (2020 talk) was only looked at briefly. Not done: no new page was built with the skill, and nothing was tried on a real iPhone.
