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
3. Enable Cloud Firestore and configure its security rules for the intended access.
4. Start the Expo development server with `npm start`.
5. Launch the app using Expo Go, or run `npm run ios` to open the iOS simulator on macOS.

## Validation scenarios

1. Create a task with title, description, date, priority, and status.
2. Confirm that the task appears in the list with the correct fields.
3. Change the task status from pending to in progress and then to completed.
4. Apply a filter by priority and verify only matching tasks remain visible.
5. Apply a filter by status and verify only matching tasks remain visible.
6. Apply a filter by date and verify only tasks for the chosen date are displayed.
7. Edit an existing task and confirm the updated values are reflected immediately.

## Expected outcomes

- Tasks are stored in Firebase Cloud Firestore and remain available after reopening the app when the device can reach Firebase.
- Theme and language preferences are stored locally in SQLite.
- The task list is easy to read and supports quick daily tracking.
- Filters improve visibility without introducing complexity.
- Manual verification confirms the feature works end-to-end without automated tests.
