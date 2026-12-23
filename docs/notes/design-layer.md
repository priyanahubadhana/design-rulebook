# Design layer: what Claude gives us, and what we add on top

Information only, 23 Dec 2026 IST. Nothing here is approved or a rule. Rule numbers (F01, P26 and so on) are those of the universal rule book in the my-workflow plugin; checked against its main on 23 Dec 2026 (2de760a). Owner, by voice: "we will add the Claude design system as well as our system on top of it."

## 1. What Claude's design tools hold

Read in full: the instructions and the craft guide of the "Design" and the "Design System" artifact types, the question guide of "Design", and the from-code guide of "Design System". The separate Claude Design site closed on 14 Dec 2026; the tools now live inside Claude ([help page](https://support.claude.com/en/articles/14604416-get-started-with-claude-design)).

- **Design System** (an app's look in one place): a README with the usage rules, `tokens.json` (colours, letters, spacing, corner sizes, each with a note on where it is used), components with a live preview, icons and fonts. One can be marked as the default; every new design then starts from it.
- **Design** (a canvas with several screens side by side): Claude draws, the owner can change text, colours and sizes by hand, comment, and play a clickable prototype. "Hand off to Claude Code" passes it on, where that menu line is shown.
- **`/design-sync`**: reads React components from the code and updates the Design System. It needs a session on the owner's own computer, not a cloud chat ([guide by a third party](https://harness-engineering.fr/en/blog/claude-code-design/); check it before we use it).

Claude's own design rules, in short:

1. Start from real context (the app, its code, its brand). Designing from nothing is "a LAST RESORT".
2. While the direction is open, show 2 to 4 really different directions as rough sketches before the full screen. "Five shades of one aesthetic is no choice at all."
3. Give every option an honest reason and its main downside. Keep its name the same in every round.
4. Commit to a small system: 1 to 3 letter families, 0 to 2 accent colours.
5. No filler: "One thousand no's for every yes."
6. A small change stays small: change only what was asked.
7. Text contrast at least 4.5 to 1; touch targets at least 44 px; real buttons and labels; nothing that depends on hue alone; the "reduce motion" setting is respected.
8. Avoid the typical AI look: purple-blue gradients, emoji as decoration, cards with a coloured left edge, overused fonts.
9. Copy exact values from the code, never from memory or a screenshot. Never copy another company's own design.
10. Ask one short round of questions at most, then build.

## 2. What Anthropic advises for Opus 5.6

Sources: [prompting guide for Opus 5.6](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6) and Anthropic's `claude-api` skill in Claude Code (`shared/model-migration.md`).

- Start at medium effort and test other levels. Our rule M01 already says medium for Opus and Sonnet: no change.
- On visual work Opus 5.6 "keeps its work simple unless you ask for more". The guide's fix is one line in the request: "Make visuals look better." Cost: about 15 to 40 percent more output tokens, and considerably longer.
- From the Opus 5.5 section, which the skill keeps as the starting point: "avoid a generic look" mostly swaps one default style for another. Naming the exact patterns to avoid works.
- It follows blanket writing rules literally, so old style rules should be checked.
- It can pause more than needed over small side effects.
- Add a prompt line only where the problem shows. The skill says that Claude Code does not need its list of extra lines.

## 3. How Claude orchestrates work by itself

Sources: [Projects](https://code.claude.com/docs/en/claude-projects), [Run agents in parallel](https://code.claude.com/docs/en/agents), [Dynamic workflows](https://code.claude.com/docs/en/workflows).

| Claude's part       | What it does                                                                                               | Our name for it                                                    |
| ------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Project coordinator | Decides what becomes a thread and tracks every thread; sees what threads report, not every step            | Close to the product manager (rule P24), but for the whole project |
| Thread              | A full session of its own, with the project's instructions, memory index and repositories                  | The main chat of one job; it can run `/my-workflow:build`          |
| Subagent            | A helper inside one session that returns a summary                                                         | Builder, reviewer, area manager                                    |
| Dynamic workflow    | A script that runs many helpers and checks their results; by default up to 16 at once and 1,000 in one run | None                                                               |

- Automatic mode: `/effort ultracode` lets Claude plan a workflow for every substantive task in that session. It uses more tokens and time on every request.
- What we should use: Projects for separate jobs, `/my-workflow:build` inside one job. A dynamic workflow only for a very big check, when the owner asks for it.
- The gap: Claude's system decides who works. It does not know our tickets, approved pictures or stops. Our rules supply those, so we keep both.

## 4. The proposal: three layers

A proposal, not decided. The owner wants two plugins that work together (23 Dec 2026, 02:22 IST), and the design rulebook gets a project of its own (02:30 IST).

1. **Claude's design rules** (section 1): used as they are and never copied into our book, because Anthropic keeps changing them.
2. **Our design principles**: the design rulebook, made in this project, for every app with screens.
3. **Each app's own look**: its Design System, with the files in the app's repository as the true copy (rule P26).

When two layers disagree, the more specific one wins: the app's approved look, then our principles, then Claude's rules. Accessibility limits (contrast, 44 px targets, reduce motion) always hold.

### Draft principles for layer 2

See `docs/notes/design-book-draft.md`, section 2. They come from Learning Notes `docs/design/quality-standard.md` and `owner-ui-patterns.md`, and from the owner's words in section 7.

### The drawing step

See `docs/notes/design-book-draft.md`, section 3.

## 5. Where Claude's rules and our own looks disagree

- The Learning Notes principles ask for a "faint violet-to-blue wash"; Claude's guide names blue-purple gradients as a typical AI look. For the new notebook app this is worth a fresh choice.
- The Sketchbook look uses cream paper, a ground that Anthropic lists among the default styles. It is the owner's own choice for question pages, so it stays.
- Claude's Design guide suggests the Inter font for neutral apps, and its Design System guide calls Inter overused. The app's own look must settle the font.

## 6. Still open

- Whether the "Make visuals look better." line is worth its cost: try it once on the first notebook screen, with and without.

## 7. The owner's reference apps for note making

Owner, 23 Dec 2026, 02:28 IST, by voice (some words may be misheard):

- **Goodnotes:** "very simple to use, easy to use, and I love its UI"; "everything is one step away, like Apple minimalism".
- **Notion:** "gives me ability to do everything I wish"; "at the same time, it is so simple [...] to start with".
- **Obsidian:** "So many things can be done in a single app. It is like a complete database in one app"; "so complex, but at the same time, so simple to use".
- **Apple, for the look in general:** "Apple keeps UI so clean and simple to use with big icons and everything. I love its way of organizing and doing things."
- **Apple, the principle behind it** (02:29 IST): "everything is just one step away or very easy to find"; great depth "put in very simply"; the MacBook is "so simple, small, light" and yet "carry so much power".

What Claude reads in it (not yet confirmed by the owner):

- All three share one idea: easy at the first touch, with great depth behind it. That is draft principle 2 (Simple outside, powerful inside), and it is the most important one for the notebook app.
- Each app gives one thing: Goodnotes the calm screen with tools one step away, Notion the empty page that can become anything, Obsidian the many linked notes that act as one database.
- The Apple line points to the calm Apple style as the base look of the notebook app, before the hand-drawn Sketchbook look and the dark Obsidian look. The three sketches of the drawing step can still show another way.
- The risk: joining all three on one screen gives the crowded look that he turned down before. So the depth has to stay hidden until it is called.
- Use them as ideas only. Never copy another company's own design (section 1, line 9).
