# Implementation Plan: Task Manager

**Branch**: 001-task-manager | **Date**: 2026-08-22 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from /specs/001-task-manager/spec.md

## Summary

The feature delivers a lightweight mobile task manager for daily activities using TypeScript, React Native and Expo. Tasks are stored in Firebase Cloud Firestore; app preferences are stored locally in SQLite. Users can create, edit, filter, and update tasks across pending, in progress, and completed states.

## Technical Context

**Language/Version**: TypeScript with Expo-managed React Native runtime

**Primary Dependencies**: Expo, Expo Router, Firebase JS SDK (Cloud Firestore), expo-sqlite, React Native, React

**Storage**: Firebase Cloud Firestore for tasks; SQLite via expo-sqlite for local theme and language preferences

**Testing**: Typecheck, Expo config/dependency checks, and manual validation; the project has no automated test suite

**Target Platform**: Expo Go compatible iOS and Android application

**Project Type**: Mobile app

**Performance Goals**: Fast local interactions with task lists and filters under normal mobile usage

**Constraints**: Minimal dependencies, simple navigation, Firestore configuration and access rules, small and readable codebase

**Scale/Scope**: Single-user personal task tracker with a small list of tasks and basic filtering

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Pass: The project remains intentionally small and focused on a single user outcome.
- Pass: Simplicity is the default; no speculative or unnecessary features are included.
- Pass: Manual validation and code review remain the project quality gate.
- Pass: Firestore is the task store; SQLite remains limited to local preferences.
- Pass: The design keeps the codebase readable, direct, and easy to validate manually.

## Project Structure

### Documentation (this feature)

```text
specs/001-task-manager/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── task-db.md
├── checklist/
│   └── requirements.md
└── spec.md
```

### Source Code (repository root)

```text
app/
├── _layout.tsx
├── index.tsx
├── profile.tsx
├── task/[id].tsx
components/
├── TaskForm.tsx
├── TaskList.tsx
├── FilterBar.tsx
├── TaskCard.tsx
constants/
├── priorities.ts
├── statuses.ts
contexts/
├── ThemeContext.tsx
├── LanguageContext.tsx
db/
├── index.ts
├── tasks.ts
├── settings.ts
lib/
├── date.ts
├── theme.ts
├── i18n.ts
types/
├── task.ts
```

**Structure Decision**: A minimal single-app Expo structure with a small Firestore repository, a local SQLite settings store, and lightweight UI components aligns with the constitution's simplicity requirement. Filter state and list filtering are plain component state plus a memoized derivation, not a dedicated hook; date formatting stays in `lib/date.ts` alongside date parsing since the two are small enough not to warrant separate files. Presentational concerns (form, list, card, filter bar) are split out of the screen files into `components/` because a single screen mixing form, filters, list, and inline styles stops being readable as those pieces grow — each extracted component still does one job, matching Principle II.

Theme and language state live in `contexts/` (React Context) because both are cross-cutting concerns read by nearly every screen and component — prop-drilling them would be more speculative complexity than a small context, not less. Their persistence reuses SQLite (`db/settings.ts`, a generic key/value table) instead of adding a new storage dependency like AsyncStorage. Tasks are accessed through Firestore in `db/tasks.ts`, initialized from the Firebase configuration in `lib/firebase.ts`. Labels/strings live in `lib/i18n.ts`; `constants/priorities.ts` and `constants/statuses.ts` hold only the enum value lists.

## Complexity Tracking

No constitution violations identified; no justified complexity exceptions required.
