import * as SQLite from 'expo-sqlite';

export const db = SQLite.openDatabaseSync('task-manager.db');

export function initializeDb() {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);
}

initializeDb();
