# Quickstart

## Prerequisites

- Node.js LTS installed (npm is included)
- A Firebase project with Cloud Firestore enabled
- Expo Go installed on a mobile device or emulator
- Xcode installed on macOS to run the iOS simulator (optional when using a physical iPhone)
- PowerShell 7 (`pwsh`) installed on macOS only when using the Spec Kit helper workflows

## Setup

1. Install the locked project dependencies with `npm ci`.
2. Copy `.env.example` to `.env` and fill in the `EXPO_PUBLIC_FIREBASE_*` values from the Firebase Web app configuration.
3. Publish the repository rules to the intended Firebase project: `npx firebase-tools login`, then `npx firebase-tools deploy --only firestore:rules --project PROJECT_ID`.
4. Start the Expo development server with `npm start` and launch with Expo Go or the iOS simulator. No account is required.

> These rules intentionally allow unauthenticated access to shared task data. Do not store sensitive or personal information in this project.

## Validation scenarios

1. Open the app; confirm no sign-in screen is shown.
2. Create a task with title, description, date, priority, and status; confirm it appears with the correct fields.
3. Change the task status from pending to in progress and then to completed.
4. Apply filters by priority, status, and date; verify only matching tasks remain visible.
5. Edit an existing task and confirm the updated values are reflected immediately.

## Expected outcomes

- Tasks are stored in Firebase Cloud Firestore and remain available after reopening the app when the device can reach Firebase.
- Tasks are shared by all clients using the Firebase project; no account or `ownerUid` is used.
- Theme and language preferences are stored locally in SQLite.
- The task list is easy to read and supports quick daily tracking.
- Filters improve visibility without introducing complexity.
- Manual verification confirms the feature works end-to-end without automated tests.
