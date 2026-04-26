# Daycraft

Browser-only trip planner: multiple trips, horizontal or calendar layout, drag-and-drop days, travel fields per day, and print. Data lives in `localStorage` under the key `itinerary_planner_app_v1` (namespaced for `github.io`).

## Features

- Create and manage multiple trips
- Plan days in a horizontal list or calendar layout
- Drag-and-drop to reorder days
- Track per-day details (including travel fields)
- Print-friendly output

## Requirements

Use [nvm](https://github.com/nvm-sh/nvm) so `node` and `npm` are on your PATH:

```bash
cd /path/to/itinerary-planner
nvm install   # reads .nvmrc
nvm use       # reads .nvmrc
```

If `nvm use default` fails elsewhere (broken default alias), run `nvm use` **from this repo** so `.nvmrc` is picked up, or run `nvm use 22.22.1` explicitly.

## Local development

```bash
npm ci
npm run dev
```

## GitHub Pages

This repo is configured for a GitHub Pages **project site** at `https://ashfame.github.io/daycraft/`.

- **Vite base path**: set in [`vite.config.ts`](vite.config.ts) to `'/daycraft/'` for production builds.
- **Build**:

```bash
npm run build
```

- **Preview the production build locally**:

```bash
npm run preview
```

- **Deploy**: upload the contents of `dist/` to GitHub Pages (for example via a GitHub Actions workflow, or by committing `dist/` to a `gh-pages` branch).

If you fork this repo under a different repo name, update the production `base` in `vite.config.ts` to `'/<your-fork-repo-name>/'`.

The app uses **hash routing** (`/#/` and `/#/manage-trips`), so refreshes work without a `404.html` SPA fallback.

## Storage

All trips are stored in the browser. Another app on the same `https://ashfame.github.io` origin could theoretically conflict if it used the same storage key—this app uses a dedicated key to avoid that.
