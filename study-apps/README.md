# Study Apps

All of Dodo's study apps, built with Claude, in one private repo. Each app is a single self-contained `index.html` that runs in the browser.

| App | Folder | What it teaches |
|---|---|---|
| Psychiatry Mastery | `psychiatry-mastery/` | Board-level psychiatry: 2,425 questions, spaced repetition, memory hooks, receptor atlas, interview simulations and the Interview Playbook |
| Clinical Judgment Trainer | `clinical-judgment-trainer/` | What to say next, bedside pattern recognition and case simulations |
| Psychiatric Drug Reference | `psychiatric-drug-reference/` | Psychopharmacology by drug class: dosing, pearls, warnings and a board-level quiz |
| Cognitive Distortions Trainer | `cognitive-distortions-trainer/` | CBT practice: name the distortion in 48 automatic thoughts, choose the balanced reframe, keep thought records |
| Defense Mechanisms Trainer | `defense-mechanisms-trainer/` | Name the defense in 48 vignettes and place it on Vaillant's ladder, from psychotic to mature |
| DSM-5 Diagnosis Trainer | `dsm5-diagnosis-trainer/` | Differential diagnosis from 45 vignettes, a drill on durations and cut-offs, and a rules reference |
| LU M1 Clinical Psychology | `lu-m1-clinical-psychology/` | The Lebanese University M1 Clinical Psychology courses as MCQ practice |
| M1 Exam Question Bank | `m1-exam-question-bank/` | Spaced-repetition questions from the M1 course files, past exams, TFP, Clinical Interviewing and a statistics & SPSS course |
| Chemistry & Physics Foundations | `chemistry-physics-foundations/` | Chemistry and physics from zero to tutor level |

Progress is saved in the browser you use. The AI features (the drug reference's assistant, the LU M1 coach) only work in the Claude versions.

## Offline, install and backups

- **Works offline:** on the published site, press **Save all apps for offline** on the home page. Every app then opens without internet, and updates itself whenever you are online (`sw.js`).
- **Install:** on Android or desktop Chrome use **Install as an app**; on iPhone tap Share → Add to Home Screen (`manifest.webmanifest`).
- **Back up your progress:** progress lives only in the browser. **Download backup** on the home page saves every app's progress to one file, and **Restore from backup** puts it back on any device.
- **Streak and study time:** `assets/shell.js`, loaded by every app, records time spent studying (only while the page is visible) for the home page's streak and "last studied". It never reads or changes an app's own progress.

## How to open them

1. On this repo's page, tap **Code → Download ZIP** and unzip it.
2. Open `index.html` at the top of the folder for the app menu, or open any app's own `index.html`.

## Source code

`sources/` keeps everything used to build the apps, so this one repo holds it all:

- `sources/psychiatry-mastery/`: the rebuild prompt, the full content bank as JSON, and the scripts that build the Master Interviewing bank and Interview Playbook.
- `sources/m1-exam-question-bank/`: the full M1 Exam Question Bank project (question files, app source, build and sync tools). The scheduled sync with the Claude version still runs from the `CelestLUBANKM1` repo.
- `sources/psychiatric-drug-reference/` and `sources/chemistry-physics-foundations/`: the original code recovered from older Claude chats.

Clinical Judgment Trainer and LU M1 Clinical Psychology have no separate source: their `index.html` is the source.
