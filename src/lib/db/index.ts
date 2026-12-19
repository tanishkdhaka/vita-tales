import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';
import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_DATA_DIR = path.join(process.cwd(), 'data');

export const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(
      process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : DEFAULT_DATA_DIR,
      'biography.db'
    );

const DB_DIR = path.dirname(DB_PATH);
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

declare global {
  var _sqliteClient: Database.Database | undefined;
  var _drizzleDb: BetterSQLite3Database<typeof schema> | undefined;
}

function initSqlite(): Database.Database {
  if (!globalThis._sqliteClient) {
    const client = new Database(DB_PATH);
    client.pragma('journal_mode = WAL');
    client.pragma('foreign_keys = ON');
    client.pragma('busy_timeout = 5000');

    // Create tables immediately if they do not exist
    client.exec(`
      CREATE TABLE IF NOT EXISTS articles (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        htmlContent TEXT NOT NULL,
        sanitizedContent TEXT,
        tocJson TEXT,
        heroImage TEXT NOT NULL,
        heroImageAlt TEXT NOT NULL,
        heroSubtitle TEXT,
        excerpt TEXT NOT NULL,
        seoTitle TEXT,
        seoDescription TEXT,
        canonicalUrl TEXT,
        author TEXT NOT NULL DEFAULT 'Admin',
        category TEXT,
        tags TEXT,
        readingTime INTEGER,
        featured INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'draft',
        publishedAt TEXT,
        updatedAt TEXT,
        createdAt TEXT NOT NULL,
        imagePosition TEXT NOT NULL DEFAULT 'center'
      );

      CREATE TABLE IF NOT EXISTS admin_users (
        id TEXT PRIMARY KEY NOT NULL,
        username TEXT NOT NULL UNIQUE,
        passwordHash TEXT NOT NULL,
        createdAt TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY NOT NULL,
        userId TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
        expiresAt TEXT NOT NULL,
        createdAt TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS subscribers (
        id TEXT PRIMARY KEY NOT NULL,
        email TEXT NOT NULL UNIQUE,
        status TEXT NOT NULL DEFAULT 'active',
        unsubscribeToken TEXT NOT NULL UNIQUE,
        consentGivenAt TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_articles_slug ON articles(slug);
      CREATE INDEX IF NOT EXISTS idx_articles_status_publishedAt ON articles(status, publishedAt);
      CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category);
      CREATE INDEX IF NOT EXISTS idx_sessions_userId ON sessions(userId);
      CREATE INDEX IF NOT EXISTS idx_sessions_expiresAt ON sessions(expiresAt);
      CREATE INDEX IF NOT EXISTS idx_subscribers_email ON subscribers(email);
      CREATE INDEX IF NOT EXISTS idx_subscribers_token ON subscribers(unsubscribeToken);
    `);

    globalThis._sqliteClient = client;
  }
  return globalThis._sqliteClient;
}

export const sqlite = initSqlite();

function initDrizzle(): BetterSQLite3Database<typeof schema> {
  if (!globalThis._drizzleDb) {
    globalThis._drizzleDb = drizzle(sqlite, { schema });
  }
  return globalThis._drizzleDb;
}

export const db = initDrizzle();
