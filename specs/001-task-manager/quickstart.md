# Quickstart

## Prerequisites

- Node.js LTS installed (npm is included)
- A Firebase project with Cloud Firestore and Email/Password Authentication enabled
- Expo Go installed on a mobile device or emulator
- Xcode installed on macOS to run the iOS simulator (optional when using a physical iPhone)
- PowerShell 7 (`pwsh`) installed on macOS only when using the Spec Kit helper workflows

## Setup

1. Install the locked project dependencies with `npm ci`.
2. Copy `.env.example` to `.env` and fill in the `EXPO_PUBLIC_FIREBASE_*` values from the Firebase Web app configuration.
3. Enable Email/Password in Firebase Authentication.
4. Publish the repository rules to the intended Firebase project: `npx firebase-tools login`, then `npx firebase-tools deploy --only firestore:rules --project PROJECT_ID`.
5. Start the Expo development server with `npm start` and launch with Expo Go or the iOS simulator.
6. Create an account in the app. For a database that already contains anonymous tasks, follow the dry-run-first migration instructions in the repository README.

## Validation scenarios

1. Create an account, sign out, and sign back in with the same credentials.
2. Request a password-reset email and confirm the reset flow.
3. Create a task with title, description, date, priority, and status; confirm it appears with the correct fields.
4. Change the task status from pending to in progress and then to completed.
5. Apply filters by priority, status, and date; verify only matching tasks remain visible.
6. Edit an existing task and confirm the updated values are reflected immediately.
7. Sign in as a different account and confirm the first account's tasks are not visible or editable.

## Expected outcomes

- Tasks are stored in Firebase Cloud Firestore and remain available after reopening the app when the device can reach Firebase.
- Only the authenticated owner can access each task; documents have an `ownerUid`.
- Theme and language preferences are stored locally in SQLite.
- The task list is easy to read and supports quick daily tracking.
- Filters improve visibility without introducing complexity.
- Manual verification confirms the feature works end-to-end without automated tests.
