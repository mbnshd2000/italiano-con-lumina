# Italiano con Lumina

A bilingual, browser based Italian study studio for Nuovo Espresso 1 (A1) and Nuovo Espresso 2 (A2).

## Open the website

The public GitHub Pages site is configured to use the root of `main`. The root HTML entry loads the same assets as the `dist/` folder. [Open Italiano con Lumina](https://mbnshd2000.github.io/italiano-con-lumina/).

## Run locally

Clone the repository, then serve the `dist` directory with Python 3. No packages, API keys or build step are needed.

```sh
git clone https://github.com/mbnshd2000/italiano-con-lumina.git
cd italiano-con-lumina
```

Or use GitHub’s Code → Download ZIP, extract the folder, and open a terminal there. Then run:
```sh
python -m http.server 8000 --directory dist
```

Open http://localhost:8000. To stop the local server, press Ctrl+C.

Or open the root `index.html` directly for basic practice (browser PDF storage is more reliable through the local server). Run `node smoke-test.cjs` to test if Node.js is installed.

## Features

* English and Persian interfaces, with right to left support and translated explanations
* Separate A1 and A2 banks and study records
* Ten lessons per level with independent companion drills, bilingual study notes, vocabulary, progress, sequential practice and book page references
* 273 original practice exercises, including 120 guided grammar drills across 40 grammar mini lessons
* Grammar retains the searchable topic and skill exercise list and adds a Learn by lesson mode: each A1 and A2 lesson includes two selected core patterns, bilingual rules, translated examples, aligned drills and progress
* Attach personal textbook and workbook PDFs by level, open lesson pages, and calibrate page offsets. PDFs remain in the browser’s IndexedDB, or only the current tab if storage is unavailable; they are never uploaded. They are not included in study-record JSON backups.
* Topic and skill filtering, submitted answers, feedback and answer history
* Original companion activities and custom workbook entries
* Difficulty bookmarks, spaced review and progress statistics
* Light, dark and system appearance
* Local browser storage and portable JSON backup

The exercise bank is original companion material, not a reproduction of the textbooks. All example characters and scenarios are fictional; personal names, addresses, and biographical details of learners are not used. The books or their full PDFs are not included. Lesson numbers and page references follow ALMA Edizioni's public tables of contents: [Nuovo Espresso 1](https://www.almaedizioni.it/wp-content/uploads/2019/10/nesp1_indice-intro.pdf) and [Nuovo Espresso 2](https://www.almaedizioni.it/wp-content/uploads/2019/10/ne2_indiceintro.pdf). Lesson names and summaries in the interface are paraphrased and original. Closed answers are matched against expected responses; open writing uses example answers, limited rule based hints, and self review. This version has no external AI grading or cloud synchronization.

## Feedback & Suggestions

Your feedback and suggestions are welcome! If you have ideas for new features, exercises, or ways to improve the website, please email me at [mbnshd2000@gmail.com](mailto:mbnshd2000@gmail.com).
