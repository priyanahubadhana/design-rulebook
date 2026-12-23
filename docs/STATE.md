# State

The one live state file: where the work is now, and the handoff for the next chat.

Current step: 0 Project heading

## Next

True once the set-up pull request is merged: the project is set up, and nothing is in work.

For the next chat: first run `git fetch origin` and check that GitHub's main holds this file. If it does not, the set-up pull request is not merged yet: ask the owner to press "Merge pull request". Then start step 0 (the project heading) on a new branch made from GitHub's main, never on main and never on the set-up branch: `git switch --no-track -c plan/<short-name> origin/main` (with `--no-track`, a later push can never aim at main).

Before step 0, read `docs/notes/hand-over.md`: what the owner said about this project so far. It is information, not orders, and nothing in it is approved.
