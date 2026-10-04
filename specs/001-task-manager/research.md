# Research

## Decision: Use Expo + Expo Router + Firebase Cloud Firestore for task persistence

**Rationale**:
The current application uses Firebase Cloud Firestore for task data. The Firebase JS SDK provides asynchronous create, read, update, delete, and restore operations used by the screens. SQLite remains in use for local theme and language preferences.

**Alternatives considered**:
- Native Android/iOS implementation: rejected because it would add platform-specific setup and complexity beyond a small personal task tracker.
- SQLite for task persistence: was the original implementation, replaced by Firestore in commit `ce27277` to use the Firebase backend.
- Full state-management library such as Redux or Zustand: rejected as unnecessary for a single-user app with a small data model and simple screen flow.

## Decision: Keep task management as a small Firestore CRUD workflow

**Rationale**:
The feature focuses on daily task management and basic filters. A focused Firestore CRUD flow satisfies the current application behavior without introducing additional synchronization or state-management layers.

**Alternatives considered**:
- Multi-user collaborative task system: rejected because the feature description is personal and daily-use focused.
- Notification/reminder system: rejected for the initial version to stay within the project’s small scope.

## Decision: No automated tests for this version

**Rationale**:
The project constitution explicitly forbids automated test requirements for this project. Manual validation and code review are the approved quality gate for this version.

**Alternatives considered**:
- Minimal unit test setup: rejected because it conflicts with the constitution’s requirement to avoid automated test overhead for a very small project.

## Decision: Filter behavior will be local and UI-driven

**Rationale**:
The app can filter the task list in memory after reading tasks from Firestore, keeping implementation direct and easy to validate manually.

**Alternatives considered**:
- Server-side query layer or advanced filtering engine: rejected because the app is simple and its current task list is filtered in memory.
