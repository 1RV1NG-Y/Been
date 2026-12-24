# Been

Job search, with a memory. A personal tracker for applications, interview debriefs, and the patterns between them.

![Applications table with stages, next steps and the upcoming interview](docs/images/applications.png)

<sub>Shown with the built-in demo profile.</sub>

## Stack

Vite + React + TypeScript, client-only. All data lives in `localStorage`, kept per profile. No backend and no deployment target yet — the current focus is nailing down functionality; the stack is deliberately boring and portable.

## Run

```bash
npm install
npm run dev
```

## Profiles & data

Two profiles ship by default, switchable from the profile button at the bottom of the sidebar:

- **Irving** — empty, for real data.
- **Jamie Doe (demo)** — seeded with sample applications and debriefs so the UI can be seen filled in. "Reset demo data" in the same menu restores it.

The theme toggle (top bar) switches between the light and night palettes; the preference persists.

## Structure

- `src/` — the app.
- `reference/` — local-only copy of the original design prototype (gitignored, not part of the build).
