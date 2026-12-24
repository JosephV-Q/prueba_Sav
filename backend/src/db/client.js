import { neon } from '@neondatabase/serverless';
import {
  INITIAL_EMPLOYEES,
  INITIAL_EXPENSES,
  INITIAL_INVOICES,
  INITIAL_MENU,
  INITIAL_ORDERS,
  INITIAL_STOCK,
  INITIAL_TABLES,
  SEED_USERS,
} from './seedData.js';

let sqlClient = null;
let initPromise = null;

const clone = (val) => JSON.parse(JSON.stringify(val));

export function createMemoryStore() {
  return {
    users: clone(SEED_USERS),
    menu: clone(INITIAL_MENU),
    tables: clone(INITIAL_TABLES),
    orders: clone(INITIAL_ORDERS),
    stock: clone(INITIAL_STOCK),
    employees: clone(INITIAL_EMPLOYEES),
    invoices: clone(INITIAL_INVOICES),
    expenses: clone(INITIAL_EXPENSES),
  };
}

export const memoryStore = createMemoryStore();

export function hasDatabaseUrl() {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

export function getSql() {
  if (!hasDatabaseUrl()) return null;
  if (!sqlClient) {
    sqlClient = neon(process.env.DATABASE_URL.trim());
  }
  return sqlClient;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('cliente', 'mesero', 'cocina', 'admin', 'contador')),
    area TEXT NOT NULL DEFAULT '',
    password_hash TEXT NOT NULL,
    avatar_initials TEXT NOT NULL DEFAULT 'SV',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_idx ON users (LOWER(email))`,
  `CREATE TABLE IF NOT EXISTS stock_ingredients (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    qty NUMERIC(10, 2) NOT NULL,
    min_qty NUMERIC(10, 2) NOT NULL,
    unit TEXT NOT NULL,
    unit_cost NUMERIC(10, 2) NOT NULL,
    supplier TEXT NOT NULL,
    last_update TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS menu_items (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    prep_time INTEGER NOT NULL,
    description TEXT NOT NULL,
    tags JSONB NOT NULL DEFAULT '[]'::jsonb,
    accent TEXT NOT NULL,
    badge TEXT NOT NULL,
    available BOOLEAN NOT NULL DEFAULT TRUE,
    image_url TEXT NOT NULL DEFAULT '',
    stock_ingredient_id TEXT REFERENCES stock_ingredients(id) ON DELETE SET NULL
  )`,
  `ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS image_url TEXT NOT NULL DEFAULT ''`,
  `CREATE TABLE IF NOT EXISTS restaurant_tables (
    id TEXT PRIMARY KEY,
    number TEXT UNIQUE NOT NULL,
    zone TEXT NOT NULL,
    seats INTEGER NOT NULL,
    status TEXT NOT NULL,
    waiter TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS employees (
    id TEXT PRIMARY KEY,
    user_id TEXT UNIQUE REFERENCES users(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    area TEXT NOT NULL,
    shift TEXT NOT NULL,
    status TEXT NOT NULL,
    salary NUMERIC(10, 2) NOT NULL,
    tables_served INTEGER NOT NULL DEFAULT 0,
    rating NUMERIC(3, 1) NOT NULL DEFAULT 5.0
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    table_label TEXT NOT NULL,
    channel TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    waiter TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    elapsed_min INTEGER NOT NULL DEFAULT 0,
    notes TEXT NOT NULL DEFAULT '',
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    sort_seq SERIAL
  )`,
  `CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL,
    date TEXT NOT NULL,
    customer TEXT NOT NULL,
    tax_id TEXT NOT NULL,
    subtotal NUMERIC(10, 2) NOT NULL,
    tax NUMERIC(10, 2) NOT NULL,
    total NUMERIC(10, 2) NOT NULL,
    method TEXT NOT NULL,
    status TEXT NOT NULL,
    sort_seq SERIAL
  )`,
  `CREATE TABLE IF NOT EXISTS expenses (
    id TEXT PRIMARY KEY,
    date TEXT NOT NULL,
    concept TEXT NOT NULL,
    category TEXT NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    status TEXT NOT NULL,
    sort_seq SERIAL
  )`,
];

export async function seedOperationalData(sql, { reset = false } = {}) {
  if (reset) {
    await sql.query('TRUNCATE TABLE orders, invoices, expenses, employees, menu_items, restaurant_tables, stock_ingredients RESTART IDENTITY');
  }

  for (const u of SEED_USERS) {
    await sql.query(
      `INSERT INTO users (id, email, full_name, role, area, password_hash, avatar_initials)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT DO NOTHING`,
      [u.id, u.email, u.fullName, u.role, u.area, u.passwordHash, u.avatarInitials]
    );
  }

  const [{ count: menuCount }] = await sql.query('SELECT COUNT(*)::int AS count FROM menu_items');
  if (reset || menuCount === 0) {
    for (const s of INITIAL_STOCK) {
      await sql.query(
        `INSERT INTO stock_ingredients (id, name, category, qty, min_qty, unit, unit_cost, supplier, last_update)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (id) DO NOTHING`,
        [s.id, s.name, s.category, s.qty, s.minQty, s.unit, s.unitCost, s.supplier, s.lastUpdate]
      );
    }

    for (const m of INITIAL_MENU) {
      await sql.query(
        `INSERT INTO menu_items (id, name, category, price, prep_time, description, tags, accent, badge, available, image_url, stock_ingredient_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11, $12)
         ON CONFLICT (id) DO NOTHING`,
        [m.id, m.name, m.category, m.price, m.prepTime, m.description, JSON.stringify(m.tags), m.accent, m.badge, m.available, m.imageUrl || '', m.stockIngredientId]
      );
    }

    for (const t of INITIAL_TABLES) {
      await sql.query(
        `INSERT INTO restaurant_tables (id, number, zone, seats, status, waiter)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (id) DO NOTHING`,
        [t.id, t.number, t.zone, t.seats, t.status, t.waiter]
      );
    }

    for (const e of INITIAL_EMPLOYEES) {
      await sql.query(
        `INSERT INTO employees (id, user_id, name, role, area, shift, status, salary, tables_served, rating)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         ON CONFLICT (id) DO NOTHING`,
        [e.id, e.userId || null, e.name, e.role, e.area, e.shift, e.status, e.salary, e.tablesServed, e.rating]
      );
    }

    for (const o of INITIAL_ORDERS) {
      await sql.query(
        `INSERT INTO orders (id, table_label, channel, customer_name, waiter, status, created_at, elapsed_min, notes, items)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb)
         ON CONFLICT (id) DO NOTHING`,
        [o.id, o.table, o.channel, o.customerName, o.waiter, o.status, o.createdAt, o.elapsedMin, o.notes, JSON.stringify(o.items)]
      );
    }

    for (const inv of INITIAL_INVOICES) {
      await sql.query(
        `INSERT INTO invoices (id, order_id, date, customer, tax_id, subtotal, tax, total, method, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         ON CONFLICT (id) DO NOTHING`,
        [inv.id, inv.orderId, inv.date, inv.customer, inv.taxId, inv.subtotal, inv.tax, inv.total, inv.method, inv.status]
      );
    }

    for (const exp of INITIAL_EXPENSES) {
      await sql.query(
        `INSERT INTO expenses (id, date, concept, category, amount, status)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (id) DO NOTHING`,
        [exp.id, exp.date, exp.concept, exp.category, exp.amount, exp.status]
      );
    }
  }
}

export async function ensureDbReady() {
  const sql = getSql();
  if (!sql) return null;
  if (!initPromise) {
    initPromise = (async () => {
      for (const stmt of SCHEMA_STATEMENTS) {
        await sql.query(stmt);
      }
      await seedOperationalData(sql, { reset: false });
      return sql;
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}
