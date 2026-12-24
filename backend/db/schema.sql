-- Esquema Savora Suite para Neon PostgreSQL

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('cliente', 'mesero', 'cocina', 'admin', 'contador')),
  area TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL,
  avatar_initials TEXT NOT NULL DEFAULT 'SV',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_idx ON users (LOWER(email));

CREATE TABLE IF NOT EXISTS stock_ingredients (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  qty NUMERIC(10, 2) NOT NULL,
  min_qty NUMERIC(10, 2) NOT NULL,
  unit TEXT NOT NULL,
  unit_cost NUMERIC(10, 2) NOT NULL,
  supplier TEXT NOT NULL,
  last_update TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS menu_items (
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
);

CREATE TABLE IF NOT EXISTS restaurant_tables (
  id TEXT PRIMARY KEY,
  number TEXT UNIQUE NOT NULL,
  zone TEXT NOT NULL,
  seats INTEGER NOT NULL,
  status TEXT NOT NULL,
  waiter TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS employees (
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
);

CREATE TABLE IF NOT EXISTS orders (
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
);

CREATE TABLE IF NOT EXISTS invoices (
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
);

CREATE TABLE IF NOT EXISTS expenses (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  concept TEXT NOT NULL,
  category TEXT NOT NULL,
  amount NUMERIC(10, 2) NOT NULL,
  status TEXT NOT NULL,
  sort_seq SERIAL
);
