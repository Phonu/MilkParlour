import { openDatabaseAsync, type SQLiteDatabase } from "expo-sqlite";

let dbPromise: Promise<SQLiteDatabase> | null = null;

async function runMigrations(db: SQLiteDatabase) {
  const { user_version: version } = (await db.getFirstAsync<{
    user_version: number;
  }>("PRAGMA user_version"))!;

  if (version < 1) {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;

      CREATE TABLE products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        price REAL NOT NULL DEFAULT 0,
        current_stock REAL NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE stock_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL REFERENCES products(id),
        quantity REAL NOT NULL,
        entry_date TEXT NOT NULL DEFAULT (date('now')),
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE bills (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        total REAL NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE bill_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        bill_id INTEGER NOT NULL REFERENCES bills(id),
        product_id INTEGER NOT NULL REFERENCES products(id),
        quantity REAL NOT NULL,
        unit_price REAL NOT NULL,
        line_total REAL NOT NULL
      );

      PRAGMA user_version = 1;
    `);
  }

  if (version < 2) {
    for (const name of SEED_PRODUCT_NAMES) {
      await db.runAsync(
        "INSERT OR IGNORE INTO products (name, price) VALUES (?, 0)",
        name,
      );
    }

    await db.execAsync("PRAGMA user_version = 2");
  }

  if (version < 3) {
    await db.execAsync(`
      ALTER TABLE bills ADD COLUMN customer_name TEXT;

      PRAGMA user_version = 3;
    `);
  }
}

const SEED_PRODUCT_NAMES = [
  "Shakti 500 ml",
  "Shakti 1 L",
  "Shakti 6 L",
  "Tazza 500 ml",
  "Tazza 1 L",
  "Tazza 6 L",
  "Dahi 400 gm",
  "Dahi 1 kg",
  "Cup Dahi 85 gm",
  "Cup Dahi 200 gm",
  "Cup Dahi 400 gm",
  "Misti Dahi 400 gm",
  "Lassi 180 ml",
  "Paneer 200 gm",
  "Paneer 1 kg",
];

export function getDb(): Promise<SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = openDatabaseAsync("milkparlour.db").then(async (db) => {
      await runMigrations(db);
      return db;
    });
  }

  return dbPromise;
}
