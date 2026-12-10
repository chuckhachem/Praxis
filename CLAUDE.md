# Praxis

A psychiatry study app: board-style questions, spaced repetition, memory hooks, a receptor atlas, interview simulations and an Interview Playbook. Live at https://chuckhachem.github.io/Praxis/ (GitHub Pages, served from `main`, root folder).

## Files

- `index.html`: the whole app in one file. React 18 UMD from cdnjs, no build step, no JSX. The code is minified and all content is embedded inline (a few lines are over 1 MB long), so edit with targeted search-and-replace and do not reformat or pretty-print the file.
- `data/praxis-bank.json`: the same content as clean JSON (top-level keys: `core`, `binding`, `clinic`, `extra`, `niche`, `interview`, `extraAreas`, `interviewPlaybook`).
- `PROMPT.md`: a copy-paste prompt that rebuilds the app from the JSON. It is the full spec for the app's behaviour, look and data model.
- `.nojekyll`: keeps GitHub Pages from running Jekyll. Leave it in place.

## Other folders

- `study-apps/` and `CelestLUBANKM1/` are copies of separate repos, each with its own README. The Praxis app itself is only the top-level `index.html` and `data/`.
- `study-apps/` is the main collection: every app is one self-contained `index.html`, and `study-apps/sw.js`, `study-apps/manifest.webmanifest` and `study-apps/assets/shell.js` give it offline use, install and the study home.
- `CelestLUBANKM1/` is source only: read `CelestLUBANKM1/AGENTS.md` before editing it. Its GitHub Actions workflow in `CelestLUBANKM1/.github/` does not run from a subfolder.

## Study apps as Claude artifacts

The user wants every study app they create to also show up in their Claude app as an artifact. When you add or change an app in `study-apps/`:

1. Use no `alert`, `confirm` or `prompt` (artifacts block them; use a two-click button like `armed()` in the trainers).
2. Build a standalone copy: `python3 study-apps/tools/make-artifact.py <app-folder> <scratch>/<app>.html "<2–4 sentence search description>"`.
3. Publish it with the claude-artifacts tools. Republish to the slug below if the app is listed (pass `base_version` from `get_artifact`); otherwise create a new artifact and add its slug here.

| App | Artifact slug |
|---|---|
| cognitive-distortions-trainer | b8b4312e-4e98-4277-abe1-8326a02780f1 |
| dsm5-diagnosis-trainer | 52a9c9fa-398e-4541-8dd1-479b57156118 |
| defense-mechanisms-trainer | 000a25bb-d1c6-4a2c-ad6c-5b26aea6b408 |
| psychiatry-mastery | 7537d62c-0e3c-44ca-9ade-0a48fbd8d937 |
| clinical-judgment-trainer | 371681a9-1dfb-449b-bc84-e8f9370fd4f8 |
| psychiatric-drug-reference | d30933a5-b334-498b-8759-4bbb761adf8c |
| lu-m1-clinical-psychology | 778a0d9f-11c0-454e-8223-d3dfc3bae0c7 |
| m1-exam-question-bank | b673af38-4c3e-44ce-936c-2b142e54fc67 |
| chemistry-physics-foundations | 2f7f8c2d-c0f4-4a41-94c2-13189dfb64b3 |

Some artifacts declare capabilities (`declare_capabilities`); keep them declared when you republish: psychiatric-drug-reference uses `sample` (its AI tab calls `window.claude.use('sample')`, so it only answers inside the Claude app), lu-m1-clinical-psychology uses `db`, `user`, `sample` and `downloads`, and m1-exam-question-bank uses `db` and `user`. Both database apps store data only under `data/users/<id>/`.

Artifact progress is saved in the Claude app's own storage, separate from the GitHub Pages copy.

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
