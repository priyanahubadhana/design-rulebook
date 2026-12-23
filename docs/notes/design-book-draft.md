# The design rulebook: a first draft

Information only, 23 Dec 2026 IST. Nothing here is approved: the owner has not answered any question about it. Findings and sources: `docs/notes/design-layer.md`. Rule numbers are those of the universal rule book in the my-workflow plugin; checked against its main on 23 Dec 2026 (2de760a).

## 1. Two plugins: what the owner said and what a check found

Owner, 23 Dec 2026, 02:22 IST, by voice: "we will from now onwards have two plugin working together. Reason being, one could be very sophisticated to use, but two will make it easier for the cloud to get it done and will easier when it comes to context."

What a check found:

- The saving in loaded text is small: about 230 characters, near 1 percent, in projects without screens. Design text stays out of other chats because it is a skill, and that holds with one plugin too.
- The real gains: the universal plugin does not grow, the design book can be switched off in a project without screens, and each can be tested alone.
- The cost: two books can start to disagree. One idea against that stands under "Open" below.

Trial in a throwaway folder (Claude Code 2.1.356): one catalog with both plugins, `my-design` in the subfolder `design/`, with `"dependencies": ["my-workflow"]`. `claude plugin validate` passed for both. Installing `my-design` in one project also installed `my-workflow`. In a second project both stayed off.

Not tried: the account copy that cloud chats use. [Anthropic's page](https://code.claude.com/docs/en/plugins/loading.md) says that a plugin added to the claude.ai account is on in every cloud chat, unless the project's committed settings say `"my-design@synced": false`. So a project without screens needs that one line. [The page on dependencies](https://code.claude.com/docs/en/plugins/dependencies.md) says that both plugins must be switched on in the account.

Open, to decide in this project:

- Where the design plugin lives. The trial had it inside the my-workflow repository; the owner has since given design its own project.
- Rule F01 of the universal rule book says "Only one rule book exists." Two books need a new wording there. Such a change is made only in my-workflow, on the owner's yes (rules F02 and F03). One idea: each book has its own subject, a rule stands in one book only, and if the two disagree, the universal rule book wins.

## 2. The nine draft principles

1. **Your content comes first.** Show the user's own content largest and clearest. Keep buttons and bars quiet.
2. **Simple outside, powerful inside.** One look tells what the screen is for. What most people need is visible; every other function is one step away or easy to find. No feature is dropped to look simple (rule G03). (From the owner's words on Apple, 23 Dec 2026, 02:29 IST.)
3. **One job, one place, one name.** The same job is done in the same place, with the same word, on every screen.
4. **Every change shows at once and has one Undo.**
5. **Nothing covers the content.** A floating bar can be moved or put away.
6. **Fast.** An action on the device never waits behind a spinner.
7. **Calm motion.** Motion only shows where a thing came from or went. It stops when the device asks for less motion.
8. **Plain words.** Each setting says in one line what it does.
9. **No generic look.** Each app keeps its own "never" list: the exact patterns that would make it look made by a machine.

Which layer wins: the app's approved look, then these principles, then Claude's own design rules. Three limits always hold: text contrast of at least 4.5 to 1, touch targets of at least 44 px, and the "reduce motion" setting.

## 3. The drawing step (draft)

It would be part of step 5 (Grill), so the step map keeps its 15 steps: the picture is the answer to the question "how should it look?".

> Before the spec of a new or changed screen, draw it. (1) Load the app's approved look. (2) Draw three really different rough directions side by side, on one canvas, with the real content, a reason and the main downside for each. (3) The owner picks one, or mixes them. (4) Draw the pick in full, with its empty, loading and error states. (5) After the project's Design and quality check, save it as the approved picture (rules N07 and G06). The reviewer compares the built screen with it. A change that only corrects a word, a colour or a size on an approved screen needs one picture, not three.

`/my-workflow:prototype` stays for a question about how something works or moves on a real screen (rule P10).

## 4. What the test on the notebook app could show (draft)

"Done" examples (saw, then expected):

1. Saw: a screen was built straight from words. Expected: the owner saw three different sketches and picked before any code.
2. Saw: sample notebooks looked computerized and had too many elements. Expected: one look tells what the page is for, and nothing on the app's "never" list is on it.
3. Saw: the built screen drifted away from its picture. Expected: the review shows picture and screen side by side and names each difference.

Must never happen:

- A new screen goes to the build without a picture that the owner picked.
- A feature disappears because a screen was made simpler.
- The design book says something against the rule book.
