# design-rulebook

Project: design-rulebook

- **Project (rule P28):** the line `Project: design-rulebook` above names this project; one repository is one project. At the start of each chat the plugin reads it, and the first reply opens with "Working in design-rulebook". With no such line, or outside a project repository, the chat is a scratch session: open with "Scratch session: save nothing" and do not commit, push or keep any file.
- **Already decided? (owner, 14 Dec):** Before you ask the owner a question, search the decision home named in this file. Use pstack's `/why` for the reason behind a decision. Put one line on each question: "Already decided: <file:line>" or "Already decided: no (searched)". If you find an answer, do not ask. An answer marked "later, on the owner's yes" is decided: only its timing is open, so it is never asked again as a new question. A questionnaire page made earlier is checked again this way before it is shown. Follow it, and say if it is still the best choice now; if it is not, say why and give the better option. During a build, an everyday doubt does not stop the work: follow the current decision, add a "Doubt:" line to "Decisions to review" in the decision home, and continue. A doubt that goes against a rule, or that the rules cannot settle, waits for the owner and holds only that ticket (rules A01 and F07). The owner's stop list still applies.
- **Steps (rule P27):** the live state file `docs/STATE.md` carries one line `Current step: <number> <name>`. At the start of each chat the plugin shows the step map, the current step and only that step's rules. Read those rules in full before work. At the end of a step, move the line on and tell the owner. While exploring or researching, write only notes (in `docs/notes/` unless named here). If no step map appears at the start of a chat, say so in your first reply and change no file until the owner answers; never invent a step name.
- **Decision home:** `docs/DECISIONS.md` (this project's decisions that are true today) and the rule book (how we work). Search only these for answers. Never read or use the archive `docs/ARCHIVE.md` unless the owner asks to check old decisions.
- **Quality list:** (blank until the owner says yes: Claude proposes it on a question card, the owner says yes or corrects it; the project's own quality list, rule N07; its "Known mistakes" section, when it has one, is read by every builder, rule P24).
- **Tool picks:** (blank until the owner says yes: Claude proposes it on a question card, the owner says yes or corrects it).
- **Checks before a pull request:** (blank until the owner says yes: Claude proposes it on a question card, the owner says yes or corrects it; rule A08 runs these before the merge yes; until then, the project's test command).
- **Principles:** the my-workflow plugin's `PRINCIPLES.md` (its path is in the start note): the owner's working habits. Read it at the start of the work.

## Map

The seven default files (rule P29). Every other file or folder gets one line here, in the same commit that adds it.

- `CLAUDE.md`: this file; the project name, its rules and this map.
- `README.md`: what the project is and how to run it.
- `CHANGELOG.md`: a dated entry after every change.
- `docs/DECISIONS.md`: the decision home.
- `docs/IDEAS.md`: new wishes for a later phase.
- `docs/STATE.md`: the live state file and the handoff.
- `.claude/settings.json`: the safety lock (the settings file), copied once from the plugin's starter (rule I08).
- `docs/notes/`: notes from exploring and research (rule P27); `hand-over.md` is what the project "Universal Management Rulebook" handed over, `design-layer.md` holds findings on Claude's design tools and `design-book-draft.md` a first draft. Information only, nothing in them is approved.
- `trials/page-table/`: a small product to try the apple-design skill's lessons by hand, in two versions, and a third (C) that joins them in the Learning Notes look; `table.html` in it is the Table, the next version, with its pictures in `table/`; `plain.html` is the newest Table in plain lines, made from the rough diagrams; a trial, nothing in it is approved.
