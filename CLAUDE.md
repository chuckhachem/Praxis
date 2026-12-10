# Praxis

A psychiatry study app: board-style questions, spaced repetition, memory hooks, a receptor atlas, interview simulations and an Interview Playbook. Live at https://chuckhachem.github.io/Praxis/ (GitHub Pages, served from `main`, root folder).

## Files

- `index.html`: the whole app in one file. React 18 UMD from cdnjs, no build step, no JSX. The code is minified and all content is embedded inline (a few lines are over 1 MB long), so edit with targeted search-and-replace and do not reformat or pretty-print the file.
- `data/praxis-bank.json`: the same content as clean JSON (top-level keys: `core`, `binding`, `clinic`, `extra`, `niche`, `interview`, `extraAreas`, `interviewPlaybook`).
- `PROMPT.md`: a copy-paste prompt that rebuilds the app from the JSON. It is the full spec for the app's behaviour, look and data model.
- `.nojekyll`: keeps GitHub Pages from running Jekyll. Leave it in place.

## Other folders

- `study-apps/`, `dodo-apps/` and `CelestLUBANKM1/` are copies of separate repos, each with its own README. The Praxis app itself is only the top-level `index.html` and `data/`.
- `study-apps/` is the main collection: every app is one self-contained `index.html`, and `study-apps/sw.js`, `study-apps/manifest.webmanifest` and `study-apps/assets/shell.js` give it offline use, install and the study home. `dodo-apps/` is an older duplicate of it.
- `CelestLUBANKM1/` is source only: read `CelestLUBANKM1/AGENTS.md` before editing it. Its GitHub Actions workflow in `CelestLUBANKM1/.github/` does not run from a subfolder.

## Rules (Praxis app)

- Content lives in two places. When you add, fix or remove questions, hooks, diagrams, atlas cards or playbook moves, change both `index.html` and `data/praxis-bank.json`, then update the counts in `README.md` and `PROMPT.md` if they changed.
- Never invent, reword or drop existing questions unless asked. New questions follow the schema in `PROMPT.md` (an `mcq` needs at least 2 options, a valid `correctIndex` and `optionExplanations`; a `written` item needs `modelAnswer` and `keyPoints`), and their `domain` must already exist.
- Keep the app working offline as one file. Add no build tools and no new dependencies.
- Saved progress is in localStorage under `praxis:state:v1`. Don't rename that key or change its shape without a migration, or users lose their progress.
- After editing `index.html`, open it in a headless browser (Playwright is available) and check that it loads with no console errors and that a question renders.

## Checks

```bash
python3 -c "import json; json.load(open('data/praxis-bank.json')); print('JSON OK')"
```
