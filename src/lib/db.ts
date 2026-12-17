import { createClient, type Client, type InValue } from "@libsql/client";
import fs from "node:fs";
import path from "node:path";

type DbGlobal = typeof globalThis & {
  __ihDb?: Client;
  __ihDbReady?: Promise<Client>;
};

const g = globalThis as DbGlobal;

function createDb(): Client {
  const remoteUrl = process.env.TURSO_DATABASE_URL || process.env.LIBSQL_URL;
  if (remoteUrl) {
    return createClient({
      url: remoteUrl,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  }

  // Fallback lokal: SQLite via libSQL di folder ./data (statis, agar tracing
  // Turbopack tidak menarik seluruh proyek). Tidak dipakai untuk produksi
  // serverless karena filesystem read-only — gunakan Turso di produksi.
  const dbFileName = (process.env.LOCAL_DB_FILE || "infohariini.db").replace(
    /[^a-zA-Z0-9._-]/g,
    "_",
  );
  try {
    fs.mkdirSync(path.join(process.cwd(), "data"), { recursive: true });
  } catch {
    // Biarkan error muncul saat query jika filesystem tidak bisa ditulis.
  }
  return createClient({
    url: `file:data/${dbFileName}`,
  });
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS cache_entries (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS news_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    summary TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL,
    category TEXT NOT NULL,
    image_url TEXT,
    published_at INTEGER NOT NULL,
    fetched_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_news_published ON news_items (published_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_news_category ON news_items (category, published_at DESC)`,
  `CREATE TABLE IF NOT EXISTS traffic_snapshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    segment_id TEXT NOT NULL,
    captured_at INTEGER NOT NULL,
    index_value REAL NOT NULL,
    current_speed REAL,
    free_flow_speed REAL,
    road_closure INTEGER NOT NULL DEFAULT 0,
    confidence REAL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_traffic_captured ON traffic_snapshots (captured_at, segment_id)`,
];

async function initDb(): Promise<Client> {
  const client = createDb();
  await client.batch(SCHEMA_STATEMENTS, "write");
  return client;
}

export async function getDb(): Promise<Client> {
  if (!g.__ihDbReady) {
    g.__ihDbReady = initDb().catch((err) => {
      g.__ihDbReady = undefined;
      g.__ihDb = undefined;
      throw err;
    });
  }
  const client = await g.__ihDbReady;
  g.__ihDb = client;
  return client;
}

function rowsToObjects<T>(columns: string[], rows: unknown[][] | ArrayLike<unknown>): T[] {
  const result: T[] = [];
  for (let i = 0; i < rows.length; i++) {
    const raw = rows[i] as ArrayLike<unknown>;
    const obj: Record<string, unknown> = {};
    for (let c = 0; c < columns.length; c++) {
      obj[columns[c]] = raw[c];
    }
    result.push(obj as T);
  }
  return result;
}

export async function dbAll<T>(
  sql: string,
  args: InValue[] = [],
): Promise<T[]> {
  const db = await getDb();
  const res = await db.execute({ sql, args });
  return rowsToObjects<T>(res.columns, res.rows as unknown as ArrayLike<unknown>);
}

export async function dbGet<T>(
  sql: string,
  args: InValue[] = [],
): Promise<T | null> {
  const rows = await dbAll<T>(sql, args);
  return rows[0] ?? null;
}

export async function dbRun(
  sql: string,
  args: InValue[] = [],
): Promise<void> {
  const db = await getDb();
  await db.execute({ sql, args });
}

export async function dbBatch(
  statements: { sql: string; args?: InValue[] }[],
): Promise<void> {
  if (statements.length === 0) return;
  const db = await getDb();
  await db.batch(
    statements.map((s) => ({ sql: s.sql, args: s.args ?? [] })),
    "write",
  );
}

export function toInValue(value: unknown): InValue {
  if (value === undefined || value === null) return null;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "number" || typeof value === "string" || typeof value === "bigint") {
    return value;
  }
  return String(value);
}
