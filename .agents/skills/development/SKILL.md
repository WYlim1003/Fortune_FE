---
name: development
description: >-
  Full-stack role-based development style for web/app projects backed by Firebase
  and AI APIs. Use when scaffolding, extending, or reviewing features split across
  sibling frontend (<Project>_FE) and backend (<Project>_BE) repositories.
---

# Role-Based Full-Stack Development Style

Follow strict **role-based aggregation** between the frontend repository (`<Project>_FE`) and the sibling backend repository (`<Project>_BE`):

> **Frontend owns UI, animations, and local component state. Backend owns core business algorithms, external AI APIs, scheduled jobs, and all protected writes.**

## Subskills

Load the matching subskill before implementing or modifying code in either role:

- **Frontend (`<Project>_FE`)**: [fe-develop](./fe-develop/SKILL.md) — UI components, pure interaction logic, isolated `src/services/` Firebase read/callable layer, local preview mode, and build verification.
- **Backend (`<Project>_BE`)**: [be-develop](./be-develop/SKILL.md) — Firebase Cloud Functions v2, Firestore Security Rules, Gemini API structured JSON batch jobs, pure testable business algorithms, and unit tests.

## Core Architecture Guardrails (Mandatory)

1. **Lock Down Client Writes in Firestore Security Rules**
   - Never rely on frontend convention alone to protect writes.
   - Set `allow write: if false;` on all protected collections (`users`, `daily_horoscopes`, `fortune_lots`, `fortune_draws`) and perform all writes exclusively through Cloud Functions (Admin SDK).
2. **Keep UI Logic and API/SDK Calls Separated**
   - Pure UI interaction state (animations, form validation, tab switching) lives inside components.
   - All Firebase SDK / HTTP / Callable Function interactions live in a dedicated `src/services/` layer.
3. **Optimize Read-Heavy vs. Write/Compute Paths**
   - **Writes, randomness, server-derived fields, and external AI calls** → Cloud Functions (`onCall` / `onSchedule`).
   - **Public read-only caches & user's own read-only records** → Direct Firestore SDK reads from frontend (plus client-side `localStorage` caching where appropriate) to avoid Cloud Function cold starts and billing overhead.
4. **Schema Forward-Compatibility**
   - Reserve planned extension fields (e.g., `birth_time`, `birth_place`) as nullable fields from MVP day one so future features integrate without breaking migrations.

## Skill Sync Rule

- Whenever this skill or its subskills (`fe-develop`, `be-develop`) are updated in either the **global** location (`C:\Users\User\.gemini\config\skills\development\`) or a **workspace** location (`.agents/skills/development/`), always mirror the exact same update to the other copy so both stay in sync.

