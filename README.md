# Guide for Microsoft AB-400

An independent, English-language study guide for the Microsoft AB-400 exam. It includes 16 modules, 80 lessons, interactive exercises and 496 original practice questions. It is not affiliated with Microsoft and does not reproduce official exam questions.

**[Open the study guide](https://paskauu.github.io/Guide-for-Microsoft-AB-400/)**

No sign-in is required. Bookmarks, progress and assessment history are saved in the current browser profile only. They do not sync to other browsers or to the private edition. Clearing the site's browser data deletes the local record. The practice bank is shipped to the browser, so answer keys are not secret even when the interface hides them during a mock exam.

## Development

Use Node.js 22.18 or newer.

```sh
npm ci --ignore-scripts
npm run dev
```

Run `npm run lint`, `npm run typecheck`, and `npm test` before making a change ready for review. `npm run build` writes the GitHub Pages artifact to `dist/`; `npm run preview` serves that build locally.

To replay the public pilot smoke, run `node tests/pilot-smoke.mjs` after building. It serves `dist/` under the Pages subpath on loopback and runs Chrome with a disposable profile. Set `CHROME_PATH` if Chrome is not installed at the default Windows path; set `PILOT_SCREENSHOTS` to an output directory to save captures.

`content/` holds the lessons, figures and question banks. Keep established lesson and question IDs stable. `lib/study.ts` implements assessment rules. The browser stores the workbench's progress through `lib/local-study.ts`; it does not call a study API. See [ADR 0001](docs/adr/0001-public-static-guide.md) for the separation between the public and private editions.