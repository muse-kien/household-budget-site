// HomeLedger — entrypoint for this household-budget site entry.
//
// What lives in this repository:
//   app/          The site itself: plain static HTML, CSS and ES-module
//                 JavaScript, with no build step and nothing fetched over
//                 the network. It has to be served over HTTP — browsers
//                 block ES modules loaded from file:// — so run
//                 `node serve.ts` (or `python3 -m http.server 8000
//                 --directory app`) and open the local URL. The
//                 household's transactions, budgets, bills and goals are
//                 seeded from the app's own files and then kept in
//                 localStorage.
//   screenshots/  Four captures of the running site. The first file by
//                 name is the cover shot; the last is a phone-sized view.
//
// What this program does when it is run for grading:
//   1. Copies app/ and screenshots/ into the output directory — /output,
//      or the directory named by MAKEFUN_OUTPUT_DIR when that is set.
//   2. Writes dossier.json into that same directory using buildDossier
//      from the vendored make.fun library: the bundle of screenshots,
//      first-load file sizes and source text that the judge reads.
//      vendor/makefun-frontend.ts stays exactly as shipped on purpose,
//      because the scorer expects the dossier to be byte for byte what
//      its own copy of that library writes.
//
// To look at the site locally, run `node serve.ts` and open
// http://localhost:8080. To rehearse the hand-in outside the grader:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// A short description of the entry being handed in, kept next to the
// hand-in logic so a finished run can say what it packaged. The section
// names match the views the site's hash router serves.
const ENTRY = {
  title: 'HomeLedger',
  subject: 'Household budget planner for one fictional family',
  sections: ['Dashboard', 'Transactions', 'Budgets', 'Bills', 'Goals', 'Reports', 'Help'],
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

console.log(
  `${ENTRY.title} — ${ENTRY.subject} — handed in to ${out}: ` +
    `app/, screenshots/ and dossier.json written; site sections: ${ENTRY.sections.join(', ')}.`,
);
