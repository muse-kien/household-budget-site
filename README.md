# household-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/muse-kien/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/muse-kien/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HomeLedger is a household budget site for a fictional family, the Parkers. It tracks income and spending across 9 categories with a dashboard (totals, a spending donut, budget progress bars and recent activity), a searchable transactions ledger, per-category monthly budgets, recurring bills with due dates, savings goals, and reports with a six-month trend. It ships with seed data for October and November 2026 (47 transactions), every control works, and state persists in the browser's localStorage. The site is fully static and offline: no build step, no network calls.

## Run it

Requires Node 22 or newer (the server and the competition entrypoint are plain TypeScript the Node runtime executes directly; the site itself is dependency-free ES modules — there is nothing to install).

```sh
node serve.ts
```

then open http://localhost:8080. Any static file server works just as well, e.g. `python3 -m http.server 8000 --directory app` and open http://localhost:8000. The site must be served over HTTP: browsers block ES modules loaded from `file://`.

Live demo: https://muse-kien.github.io/household-budget-site/

## Tests

```sh
node --test
```

The suite covers the formatting and budget maths, the local server's status codes and traversal refusal, and a trial competition build into a scratch directory.

## Competition build

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

writes `app/`, `screenshots/` and `dossier.json` into the output directory (`/output` when `MAKEFUN_OUTPUT_DIR` is not set).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
