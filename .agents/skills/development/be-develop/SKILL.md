---
name: be-develop
description: >-
  Backend development subskill under `development`. Use when building or updating
  Firebase Cloud Functions, Firestore Security Rules, Gemini AI batch jobs, and
  core business algorithms in `<Project>_BE`.
---

# Backend Development (`be-develop`)

## Scope & Responsibilities

- **Owns**: All external AI API calls, Cloud Scheduler batch jobs, core business algorithms (server-side inference, weighted random draws, deduplication, pity rules), Firestore Security Rules, composite indexes, and seed scripts.
- **Security Posture**: All protected Firestore collections set `allow write: if false;` in `firestore.rules`. Only Cloud Functions using `firebase-admin` write to them.

## Directory & Code Structure

```text
<Project>_BE/
├── firebase.json           # Functions, Firestore rules/indexes, Emulator ports
├── firestore.rules         # Strict client read-only / write-deny rules
├── firestore.indexes.json  # Composite indexes (e.g., user_id ASC + created_at DESC)
└── functions/
    └── src/
        ├── index.ts                  # Exported Cloud Functions (onSchedule / onCall)
        ├── constants/                # Authoritative domain tables & seed catalogs
        ├── services/                 # Pure business algorithms & AI integration
        ├── scripts/                  # Seed scripts (e.g., seedLots.ts)
        └── tests/                    # Unit tests using Node's built-in `node:test`
```

## Implementation Standards

1. **AI Integration (`@google/genai`)**:
   - Always use the current official `@google/genai` SDK (`new GoogleGenAI({ apiKey })`, `ai.models.generateContent(...)`).
   - Store `GEMINI_API_KEY` via `defineSecret("GEMINI_API_KEY")` — never hardcode keys or expose them to the frontend.
   - Enforce structured output using `responseMimeType: "application/json"` and `responseJsonSchema`.
   - Batch-generate shared daily content via `onSchedule` (e.g., `5 0 * * *`, `timeZone: "Asia/Shanghai"`) to cap daily AI API calls.
2. **Idempotent & Tamper-Proof Writes**:
   - Verify `request.auth` at the top of every `onCall` function; throw `HttpsError("unauthenticated", ...)` if missing.
   - Use deterministic document IDs (`{uid}_{YYYY-MM-DD}` in UTC+8) with atomic `docRef.create(...)` to prevent race-condition duplicate draws.
3. **Testable Pure Logic**:
   - Keep core algorithms (e.g., `inferZodiacSign`, `shouldTriggerPity`, `pickFortuneLevel`, `selectFortuneLot`) pure with injectable RNG (`rng = Math.random`) so they can be verified deterministically without hitting live Firestore.

## Verification

Before completing any backend change:

1. Compile TypeScript and run unit tests inside `functions/`:
   ```powershell
   npm test
   ```
2. Verify all tests pass with zero TypeScript errors.
3. When testing locally against the frontend, seed reference collections (`npm run seed:lots`) and run `firebase emulators:start`.
