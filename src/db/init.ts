import Database from 'better-sqlite3';
import { readFileSync, mkdirSync } from 'fs';
import { join } from 'path';

let db: Database.Database | null = null;

export function getDatabase(): Database.Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase first.');
  }
  return db;
}

export function initDatabase(dbPath?: string): Database.Database {
  const dataDir = join(process.cwd(), 'data');
  const path = dbPath || join(dataDir, 'grade-review.db');

  // Ensure data directory exists
  mkdirSync(dataDir, { recursive: true });

  db = new Database(path);

  // Enable foreign keys
  db.pragma('foreign_keys = ON');

  // Run schema - read from src/db/schema.sql (works from both src and dist)
  const schemaPath = join(process.cwd(), 'src', 'db', 'schema.sql');
  const schema = readFileSync(schemaPath, 'utf-8');
  db.exec(schema);

  return db;
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}