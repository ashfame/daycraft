# Itinerary planner

Browser-only trip planner: multiple trips, horizontal or calendar layout, drag-and-drop days, travel fields per day, and print. Data lives in `localStorage` under the key `itinerary_planner_app_v1` (namespaced for `github.io`).

## Requirements

Use [nvm](https://github.com/nvm-sh/nvm) so `node` and `npm` are on your PATH:

```bash
cd /path/to/itinerary-planner
nvm install   # reads .nvmrc
nvm use       # reads .nvmrc
```

If `nvm use default` fails elsewhere (broken default alias), run `nvm use` **from this repo** so `.nvmrc` is picked up, or run `nvm use 22.22.1` explicitly.

## Scripts

```bash
npm ci
npm run dev
npm run build
npm run preview
```

## GitHub Pages

1. In [vite.config.ts](vite.config.ts), set `base` to `'/<your-repo-name>/'` (must match the path segment after `github.io`).
2. Build: `npm run build`.
3. Deploy the `dist/` folder (e.g. `gh-pages` branch or GitHub Actions `upload-pages-artifact`).

The app uses **hash routing** (`/#/` and `/#/manage-trips`), so refreshes work without a `404.html` SPA fallback.

## Storage

All trips are stored in the browser. Another app on the same `https://<user>.github.io` origin could theoretically conflict if it used the same storage key—this app uses a dedicated key to avoid that.
