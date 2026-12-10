# Codex Usage Monitor

A lightweight, local Windows tray application for tracking **manually entered** Codex/ChatGPT Work usage and warning before configured limits are crossed. It never reads browser cookies, password stores, authentication tokens, or application internals.

## Why Manual Mode is the default

As of 28 November 2026, OpenAI’s documented personal-account guidance says to view the remaining allowance and reset times in **Settings → Usage** (or `/status` in an active Codex CLI session). It does not document a local CLI command, desktop IPC interface, or public OpenAI API for a personal subscription-monitoring application to retrieve those numbers programmatically. API usage/billing is a separate product and must not be mistaken for ChatGPT/Codex subscription allowance.

This app therefore makes no unsupported requests or scraping attempts. Enter the values shown by Codex/ChatGPT in Manual Mode. Every reading is visibly labelled as manual/unverified. `src/main/provider.ts` contains a narrow provider contract for adding an official integration later.

## Features

- Electron + React + TypeScript + Vite, with context isolation and a minimal validated IPC surface.
- Local SQLite (WAL) storage for snapshots, alerts, settings, thresholds, and model profiles.
- Configurable 1/5/10/15/30 minute monitor lifecycle, native Windows notification delivery, reset-aware threshold crossing, duplicate prevention, and tray lifecycle.
- Separate usage windows (session, weekly, monthly); values are never combined.
- Manual readings, history, threshold configuration including remaining-usage thresholds, and local reset.
- Task/model advisor with conservative labelled estimates and confidence based on stored history.
- Single application instance, start-at-login preference, minimize-to-tray, and clean explicit exit.

## Development

Prerequisite: Node.js 22+ and Windows 10/11.

```powershell
npm install
npm run dev
```

## Tests and build

```powershell
npm test
npm run build
npm run dist
```

`npm run dist` produces the portable executable in `dist/`. To build the optional NSIS installer, run `npm run dist:installer`. Local persistence uses Node's built-in SQLite implementation, so packaging does not require a native SQLite rebuild toolchain.

## Architecture

`shared/` contains deterministic domain types/calculation logic. `main/` owns SQLite, providers, monitoring, notification and lifecycle; `preload/` exposes only explicit IPC calls; `renderer/` has no Node access and renders Dashboard, Advisor, History and Settings. The database resides in Electron’s per-user `userData` directory so upgrades retain history.

## Test scope

The automated suite is credential-free and deterministic. It exercises percentage validation, threshold crossing (including jumps and exact boundaries), remaining thresholds, reset detection, stale data, model recommendations, estimates and confidence. The manual-provider and IPC input validation are designed to reject malformed data. A production follow-up can add Electron-driver E2E tests when CI has Windows desktop support.

## Limitations

- No automatic personal subscription retrieval is claimed or implemented.
- Notifications require Windows notifications to be enabled.
- Usage estimates are advisory, not token or quota guarantees.
- Manual entry currently creates/updates a single window per action; enter each available session/week/month window independently.
