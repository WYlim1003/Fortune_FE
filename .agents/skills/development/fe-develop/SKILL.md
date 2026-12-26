---
name: fe-develop
description: >-
  Frontend development subskill under `development`. Use when building or updating
  web UI components, animations, local caching, and the Firebase read/callable
  service layer in `<Project>_FE`.
---

# Frontend Development (`fe-develop`)

## Scope & Responsibilities

- **Owns**: UI pages, animations (e.g., shake/reveal transitions), form validation, client state, local caching (`localStorage`), and Firebase SDK consumption.
- **Allowed Direct Firestore Reads**:
  - Public read-only daily caches (e.g., `daily_horoscopes/{YYYY-MM-DD}_{key}`).
  - Current authenticated user's own profile (`users/{uid}`) and own history (`fortune_draws` filtered by `user_id == uid`).
  - Read-only reference catalogs (e.g., `fortune_lots`).
- **Strictly Forbidden**:
  - Never store AI API keys (e.g., `GEMINI_API_KEY`) in frontend code or `VITE_*` env vars.
  - Never execute protected draw/randomness algorithms on the client or write directly to `users` / `fortune_draws` in Firestore.

## Directory & Code Structure

```text
src/
├── types/          # Shared TypeScript interfaces matching Firestore schemas
├── constants/      # Display metadata only (labels, symbols, badge styles, disclaimers)
├── services/       # Isolated Firebase & API layer (zero UI code)
│   ├── firebase.ts         # App/Auth/Firestore/Functions init + optional Emulator hookup
│   ├── authService.ts      # Google Sign-In, sign-out, auth state subscription
│   ├── userService.ts      # Direct read of users/{uid} + callable `registerUserProfile`
│   ├── horoscopeService.ts # Direct read of daily_horoscopes + day-keyed localStorage cache
│   ├── fortuneService.ts   # Callable `drawDailyFortune` + direct read of history/lots
│   └── previewService.ts   # UI-only fallback adapter when `.env` is not yet configured
└── components/     # UI pages & components with pure interaction logic only
```

## Development Rules

1. **Service Layer Isolation**: Components receive data/actions via props or service hooks; never embed raw Firestore queries or `httpsCallable` calls inside `onClick` handlers or JSX.
2. **Graceful Local Preview**: Export `isFirebaseConfigured` from `firebase.ts`. When `.env` is unconfigured, allow entering an explicit UI Preview Mode (`previewService.ts`) so `npm run dev` can be tested immediately without blocking on cloud setup.
3. **Compliance**: Display required disclaimer text on both the auth/landing screen and the profile/settings view.

## Verification

Before completing any frontend change:

1. Run type-check and production build:
   ```powershell
   npm run build
   ```
2. Confirm zero TypeScript errors and zero Vite bundle errors.
