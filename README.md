# Mesbah Matrix

![Status: Under development](https://img.shields.io/badge/status-under_development-orange)

A customizable personal dashboard for productivity, learning, and daily routines. Arrange draggable, resizable widgets and open dedicated tools for tasks, focus, calendars, bookmarks, drawing, and inspiration.

[Source](https://github.com/lodaq/mesbah-matrix)

The previous deployment at `https://mesbah-matrix.vercel.app` returned HTTP 500 on 2026-11-06. No working public website is currently advertised.

## Features

- A configurable grid with widget placement, resizing, locking, and removal.
- Tasks, Kanban, calendar, focus timer, and an Eisenhower Matrix.
- A drawing canvas and Portalio bookmark workspace.
- Quran, Azkar, daily reminders, quotes, and media widgets.
- Account integration through Kinde and data services backed by Firebase.

This project is under development. Some routes and integrations depend on configured external services; the presence of a tool in the interface does not establish production readiness.

## Stack

Next.js 16, React 19, TypeScript, Tailwind CSS, shadcn/Radix UI, Zustand, Firebase, Kinde, and react-grid-layout.

## Run locally

Use Bun 1.4.4 and Node.js 20.9 or newer (Next.js runtime).

```sh
git clone https://github.com/lodaq/mesbah-matrix.git
cd mesbah-matrix
bun install
bun run dev
```

Open http://localhost:3000. Configure your own Firebase project in an untracked `.env.local`:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=
NEXT_PUBLIC_QUOTES_API=
```

Account routes also need Kinde configuration for the local app: `KINDE_CLIENT_ID`, `KINDE_CLIENT_SECRET`, `KINDE_ISSUER_URL`, `KINDE_SITE_URL`, `KINDE_POST_LOGOUT_REDIRECT_URL`, and `KINDE_POST_LOGIN_REDIRECT_URL`. Register matching callback URLs with Kinde. Set only public client configuration in `NEXT_PUBLIC_*`; never expose server secrets through those variables.

## Development

```sh
bun run test
bun run check
bun run typecheck
bun run build
bun run start
```

- `app/_components/`: dashboard grid and widgets.
- `app/`: tool routes, layouts, and account integration.
- `lib/`: Firebase setup, data access, and shared behavior.
- `components/`: reusable interface components.

Environment files and local account data are not source assets and must stay out of commits.

## Upgrade notes

Dependencies were updated to the latest stable releases on 2026-11-06. Bun is the package manager; use `bun install --frozen-lockfile` for reproducible installs. Keep `bun.lock` committed. Patched transitive dependency overrides address upstream pins flagged by `bun audit`; revisit them when the parent packages update.

Image uploads require a signed-in user and a server-side `BLOB_READ_WRITE_TOKEN`. Blob completion callbacks are verified by the SDK. The tldraw canvas requires an appropriate license for production use; local verification displays its license notice.

Validation includes the production build, TypeScript, Biome, upload boundary tests, dependency audit, and anonymous route/browser smoke checks. Authenticated Kinde/Firebase writes and real Blob uploads require service credentials and a test account.
