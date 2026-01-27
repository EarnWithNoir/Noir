import initSqlJs, { Database as SqlJsDatabase } from 'sql.js';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const DB_PATH = process.env.DB_PATH || join(__dirname, '../../data/noir.db');

let db: SqlJsDatabase;

// Ensure data directory exists
mkdirSync(dirname(DB_PATH), { recursive: true });

// Save database to file
function saveDb(): void {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    writeFileSync(DB_PATH, buffer);
  }
}

// Initialize database
export async function initializeDb(): Promise<void> {
  const SQL = await initSqlJs();

  // Load existing database or create new one
  if (existsSync(DB_PATH)) {
    const buffer = readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  // Read and execute schema
  const schemaPath = join(__dirname, 'schema.sql');
  const schema = readFileSync(schemaPath, 'utf-8');
  db.run(schema);

  saveDb();
  console.log('Database initialized');
}

// Helper to run queries and save
function run(sql: string, params: unknown[] = []): void {
  db.run(sql, params as (string | number | null | Uint8Array)[]);
  saveDb();
}

function get<T>(sql: string, params: unknown[] = []): T | undefined {
  const stmt = db.prepare(sql);
  stmt.bind(params as (string | number | null | Uint8Array)[]);
  if (stmt.step()) {
    const row = stmt.getAsObject() as T;
    stmt.free();
    return row;
  }
  stmt.free();
  return undefined;
}

function all<T>(sql: string, params: unknown[] = []): T[] {
  const results: T[] = [];
  const stmt = db.prepare(sql);
  stmt.bind(params as (string | number | null | Uint8Array)[]);
  while (stmt.step()) {
    results.push(stmt.getAsObject() as T);
  }
  stmt.free();
  return results;
}

// User operations
export interface User {
  id: string;
  wallet_address: string;
  created_at: string;
  tier: string;
  last_active: string | null;
}

export function getUserByWallet(walletAddress: string): User | undefined {
  return get<User>('SELECT * FROM users WHERE wallet_address = ?', [walletAddress]);
}

export function getUserById(userId: string): User | undefined {
  return get<User>('SELECT * FROM users WHERE id = ?', [userId]);
}

export function createUser(id: string, walletAddress: string): User {
  run('INSERT INTO users (id, wallet_address) VALUES (?, ?)', [id, walletAddress]);
  return getUserById(id)!;
}

export function updateUserLastActive(userId: string): void {
  run('UPDATE users SET last_active = datetime("now") WHERE id = ?', [userId]);
}

// Contribution operations
export interface Contribution {
  id: string;
  user_id: string;
  period_date: string;
  browsing_count: number;
  shopping_count: number;
  usage_minutes: number;
  contribution_score: number;
}

export function getContributionForDate(
  userId: string,
  date: string
): Contribution | undefined {
  return get<Contribution>(
    'SELECT * FROM contributions WHERE user_id = ? AND period_date = ?',
    [userId, date]
  );
}

export function upsertContribution(
  userId: string,
  date: string,
  browsingDelta: number,
  shoppingDelta: number,
  usageMinutesDelta: number
): Contribution {
  const existing = getContributionForDate(userId, date);

  if (existing) {
    run(
      `UPDATE contributions
       SET browsing_count = browsing_count + ?,
           shopping_count = shopping_count + ?,
           usage_minutes = usage_minutes + ?,
           updated_at = datetime("now")
       WHERE user_id = ? AND period_date = ?`,
      [browsingDelta, shoppingDelta, usageMinutesDelta, userId, date]
    );
  } else {
    const id = crypto.randomUUID();
    run(
      `INSERT INTO contributions (id, user_id, period_date, browsing_count, shopping_count, usage_minutes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, userId, date, browsingDelta, shoppingDelta, usageMinutesDelta]
    );
  }

  return getContributionForDate(userId, date)!;
}

export function getWeeklyContributions(userId: string): Contribution[] {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekAgoStr = weekAgo.toISOString().split('T')[0];

  return all<Contribution>(
    `SELECT * FROM contributions
     WHERE user_id = ? AND period_date >= ?
     ORDER BY period_date DESC`,
    [userId, weekAgoStr]
  );
}

export function getTotalContributions(userId: string): {
  browsingCount: number;
  shoppingCount: number;
  usageMinutes: number;
} {
  const result = get<{
    browsingCount: number;
    shoppingCount: number;
    usageMinutes: number;
  }>(
    `SELECT
       COALESCE(SUM(browsing_count), 0) as browsingCount,
       COALESCE(SUM(shopping_count), 0) as shoppingCount,
       COALESCE(SUM(usage_minutes), 0) as usageMinutes
     FROM contributions
     WHERE user_id = ?`,
    [userId]
  );

  return result || { browsingCount: 0, shoppingCount: 0, usageMinutes: 0 };
}

// Reward operations
export interface Reward {
  id: string;
  user_id: string;
  amount: number;
  status: string;
  period_start: string;
  period_end: string;
  created_at: string;
}

export function createReward(
  userId: string,
  amount: number,
  periodStart: string,
  periodEnd: string
): Reward {
  const id = crypto.randomUUID();
  run(
    `INSERT INTO rewards (id, user_id, amount, period_start, period_end)
     VALUES (?, ?, ?, ?, ?)`,
    [id, userId, amount, periodStart, periodEnd]
  );

  return get<Reward>('SELECT * FROM rewards WHERE id = ?', [id])!;
}

export function getUserRewards(userId: string): Reward[] {
  return all<Reward>(
    'SELECT * FROM rewards WHERE user_id = ? ORDER BY created_at DESC',
    [userId]
  );
}

export function getTotalEarned(userId: string): number {
  const result = get<{ total: number }>(
    'SELECT COALESCE(SUM(amount), 0) as total FROM rewards WHERE user_id = ?',
    [userId]
  );
  return result?.total || 0;
}

export function getPendingRewards(userId: string): number {
  const result = get<{ total: number }>(
    "SELECT COALESCE(SUM(amount), 0) as total FROM rewards WHERE user_id = ? AND status = 'pending'",
    [userId]
  );
  return result?.total || 0;
}
