# Task Database Contract

## Scope

This contract defines task persistence in Firebase Cloud Firestore and local preference persistence in SQLite.

## Collection: `tasks`

Each task is a document whose Firestore document ID is the task `id`.

| Field | Type | Required | Description |
|--------|------|----------|-------------|
| title | string | Yes | Non-empty task title |
| description | string | No | Optional task details; defaults to empty string |
| startDate | string or null | No | Start date in ISO format (`YYYY-MM-DD`) |
| startTime | string or null | No | Start time (`HH:MM`, 24h) |
| dueDate | string or null | No | Target completion date in ISO format (`YYYY-MM-DD`) |
| priority | string | Yes | `low`, `medium`, or `high` |
| status | string | Yes | `pending`, `in_progress`, or `completed` |
| createdAt | string | Yes | Creation timestamp in ISO format |
| updatedAt | string | Yes | Last change timestamp in ISO format |

## Collection: `deletedTasks`

Deleted tasks are copied here with the same task fields and a `deletedAt` ISO timestamp so they can be restored to `tasks`.

## Local `app_settings` table

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| key | TEXT | Yes | Setting name, e.g. `theme`, `language` (primary key) |
| value | TEXT | Yes | Setting value, e.g. `light`/`dark`, `pt`/`en` |

A local SQLite generic key/value store for preferences rather than fixed columns. Reads default to the app's built-in default (`light` theme, `pt` language) when a key is absent; writes upsert (`INSERT ... ON CONFLICT DO UPDATE`).

## Data behaviors

- The title field MUST be non-empty when creating or updating a task.
- The priority field MUST use a supported enum value.
- The status field MUST use a supported enum value.
- The start date and due date, when present, MUST each be stored in ISO form for stable sorting.
- Task reads and writes MUST use the Cloud Firestore SDK.
- Preference reads and writes MUST use the local SQLite database.

## Query expectations

- Read task documents and order in the application by status then due date.
- Filter by priority, status, or due-date scope (today, this week, overdue, no date) in the application layer, combining active filters with AND.
- Update task documents when task properties change.
- Move a deleted task to `deletedTasks` with a `deletedAt` timestamp; restore by moving it back to `tasks`.
