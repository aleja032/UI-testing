# QA-UI-PixelMatch

A visual regression testing demo using Playwright's **native** snapshot matcher
(`toHaveScreenshot()`). `pages/v1.html` is the reference page; `pages/v2.html`
is an intentional regression that changes two CSS rules — the `body` text color
and the `.nav a` padding — to demonstrate the test catching it.

## Prerequisites

- Node.js 18+ (tested with Node 24)
- npm

## Install

```sh
npm i
npx playwright install chromium
```

## The flow (native snapshots)

This project uses Playwright's built-in snapshot comparison — there is no manual
screenshot pipeline. The snapshot is a **committed artifact** that Playwright
creates, stores and compares against on every run.

1. **Create the baseline.** Run `npm run test`. On the first run Playwright finds
   no snapshot and **fails** with `A snapshot doesn't exist ... writing actual`,
   while writing the snapshot under `tests/visual.spec.ts-snapshots/`. That
   failure is expected — it is how the baseline is created. **Commit the generated
   snapshot** together with your code.
2. **Verify the reference.** Run `npm run test` again. This time it compares
   `pages/v1.html` against the committed snapshot and passes cleanly (0 differences).
3. **Trigger a regression.** Run `npm run test:v2`. It points the same test at
   `pages/v2.html`, which fails the comparison against the v1 snapshot. Playwright
   writes the diff evidence under `test-results/<test-title>/` (`home-expected.png`,
   `home-actual.png`, `home-diff.png`, plus `error-context.md`).

## Updating baselines intentionally

When a visual change is deliberate, regenerate the snapshot:

```sh
npm run update
```

This is the same as `npx playwright test --update-snapshots`. Updating is an
explicit, intentional step — never do it to "make the test green".

## Tuning

Screenshot comparison is configurable globally in `playwright.config.mts` or
per-test. Common options:

- `maxDiffPixels` — fail only if more than N pixels differ (whole-image budget).
- `maxDiffPixelRatio` — same, as a ratio of total pixels.
- `threshold` — per-pixel color distance allowed (0 = exact match).
- `animations: 'disabled'` — freeze animations so screenshots are deterministic.
- `mask` — hide a dynamic area (e.g. a clock or ad slot) from the comparison.

Example:

```ts
await expect(page).toHaveScreenshot('home.png', { maxDiffPixels: 100, mask: [clock] });
```

## CI

`.github/workflows/visual.yml` is a template: it installs dependencies and
Chromium, runs `npm run test`, and uploads `test-results/` plus the Playwright
report as artifacts **on failure** (`if: failure`). CI only compares — it never
runs `--update-snapshots`, because the snapshot IS a committed artifact and
changing it must be a reviewed, intentional step.

## Note

Playwright uses `pixelmatch` under the hood to compare screenshots. This project
previously compared screenshots manually with `pixelmatch` + `pngjs` and was
migrated to Playwright's native matcher — so the manual pixel pipeline is gone.
