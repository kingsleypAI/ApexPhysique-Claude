# FORGE

FORGE is a modular, client-side fitness PWA published through GitHub Pages.

## Live app and deployment

- Live app: https://kingsleypai.github.io/ApexPhysique-Claude/
- Source of truth: the `main` branch.
- GitHub Pages publishes the repository root. Changes merged to `main` trigger the Pages workflow/deployment.
- The app is made from `index.html`, ordered classic JavaScript modules, local CSS assets and `sw.js`.

## Current configuration

- Training: six-day PPLPPL V-Taper / Toji Cut Edition. Thursday is the default movable rest day.
- Nutrition defaults: 1,700–1,900 kcal and 140–160g protein (150g aim). A saved adult nutrition profile takes precedence.
- Shopping ceiling: £110 per month. The £20 seasoning starter is a one-off first-shop allowance included within that ceiling. Already-owned protein powder and cream of rice are excluded.
- Progress: only user-entered check-ins and strength records should be displayed as personal data. Never seed sample readings or invent strength baselines.

## Data safety

- Preserve existing localStorage keys, workout history and export/import compatibility.
- Do not clear localStorage or delete existing check-ins during an update.
- Backups include app-owned `apx_` and `forge_` keys. Export a backup before major changes and verify restore compatibility.
- Data is browser/device-specific and is not automatically synchronised between devices.
- Offline app-shell caching is managed by `sw.js`; first visit requires an internet connection.

## Project structure

- `index.html`: app shell, markup and ordered script loading.
- `00-core.js` onward: classic JavaScript modules sharing global app state.
- `app.css` and `forge-*.css`: base and modular presentation styles.
- `manifest.json`, icons and `sw.js`: installable PWA assets.
- `tests/*.test.js`: regression tests.

## Validation

Run the complete automated suite with:

```sh
node --test tests/*.test.js
```

GitHub Actions also runs `node --check` on root JavaScript files and the full test suite for pull requests and pushes to `main`.

Keep scripts as ordered classic scripts; do not add `type="module"` without a deliberate refactor.
