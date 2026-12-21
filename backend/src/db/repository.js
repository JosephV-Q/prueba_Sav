import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import {
  createMemoryStore,
  ensureDbReady,
  hasDatabaseUrl,
  memoryStore,
  seedOperationalData,
} from './client.js';

const mapUser = (row) => ({
  id: row.id,
  email: row.email,
  fullName: row.full_name ?? row.fullName,
  role: row.role,
  area: row.area,
  avatarInitials: row.avatar_initials ?? row.avatarInitials,
  isActive: row.is_active ?? row.isActive ?? true,
});

const mapMenu = (row) => ({
  id: row.id,
  name: row.name,
  category: row.category,
  price: Number(row.price),
  prepTime: Number(row.prep_time ?? row.prepTime),
  description: row.description,
  tags: Array.isArray(row.tags) ? row.tags : JSON.parse(row.tags || '[]'),
  accent: row.accent,
  badge: row.badge,
  available: Boolean(row.available),
  stockIngredientId: row.stock_ingredient_id ?? row.stockIngredientId,
});

const mapTable = (row) => ({
  id: row.id,
  number: row.number,
  zone: row.zone,
  seats: Number(row.seats),
  status: row.status,
  waiter: row.waiter,
});

const mapStock = (row) => ({
  id: row.id,
  name: row.name,
  category: row.category,
  qty: Number(row.qty),
  minQty: Number(row.min_qty ?? row.minQty),
  unit: row.unit,
  unitCost: Number(row.unit_cost ?? row.unitCost),
  supplier: row.supplier,
  lastUpdate: row.last_update ?? row.lastUpdate,
});

const mapEmployee = (row) => ({
  id: row.id,
  userId: row.user_id ?? row.userId ?? null,
  name: row.name,
  role: row.role,
  area: row.area,
  shift: row.shift,
  status: row.status,
  salary: Number(row.salary),
  tablesServed: Number(row.tables_served ?? row.tablesServed ?? 0),
  rating: Number(row.rating ?? 5.0),
});

const mapOrder = (row) => ({
  id: row.id,
  table: row.table_label ?? row.table,
  channel: row.channel,
  customerName: row.customer_name ?? row.customerName,
  waiter: row.waiter,
  status: row.status,
  createdAt: row.created_at ?? row.createdAt,
  elapsedMin: Number(row.elapsed_min ?? row.elapsedMin ?? 0),
  notes: row.notes || '',
  items: Array.isArray(row.items) ? row.items : JSON.parse(row.items || '[]'),
});

const mapInvoice = (row) => ({
  id: row.id,
  orderId: row.order_id ?? row.orderId,
  date: row.date,
  customer: row.customer,
  taxId: row.tax_id ?? row.taxId,
  subtotal: Number(row.subtotal),
  tax: Number(row.tax),
  total: Number(row.total),
  method: row.method,
  status: row.status,
});

const mapExpense = (row) => ({
  id: row.id,
  date: row.date,
  concept: row.concept,
  category: row.category,
  amount: Number(row.amount),
  status: row.status,
});

export async function findUserByEmail(email) {
  const normalized = email.trim().toLowerCase();
  if (!hasDatabaseUrl()) {
    return memoryStore.users.find((u) => u.email.toLowerCase() === normalized) || null;
  }
  const sql = await ensureDbReady();
  const rows = await sql.query('SELECT * FROM users WHERE LOWER(email) = $1 LIMIT 1', [normalized]);
  if (!rows[0]) return null;
  return {
    ...mapUser(rows[0]),
    passwordHash: rows[0].password_hash,
  };
}

export async function findUserById(id) {
  if (!hasDatabaseUrl()) {
    const u = memoryStore.users.find((item) => item.id === id);
    return u ? mapUser(u) : null;
  }
  const sql = await ensureDbReady();
  const rows = await sql.query('SELECT * FROM users WHERE id = $1 LIMIT 1', [id]);
  return rows[0] ? mapUser(rows[0]) : null;
}

export async function listDemoUsers() {
  if (!hasDatabaseUrl()) {
    return memoryStore.users.map(mapUser);
  }
  const sql = await ensureDbReady();
  const rows = await sql.query(
    `SELECT id, email, full_name, role, area, avatar_initials, is_active
     FROM users
     ORDER BY CASE role
       WHEN 'cliente' THEN 1
       WHEN 'mesero' THEN 2
       WHEN 'cocina' THEN 3
       WHEN 'admin' THEN 4
       WHEN 'contador' THEN 5
       ELSE 6 END, full_name ASC`
  );
  return rows.map(mapUser);
}

export const ALLOWED_ROLES = ['cliente', 'mesero', 'cocina', 'admin', 'contador'];
export const EMPLOYEE_ROLES = ['mesero', 'cocina', 'admin', 'contador'];

// Estructura estándar local@dominio.tld (admite gmail, hotmail, corporativos, .com, .co, .org, .com.co, etc.)
export const EMAIL_REGEX =
  /^[a-zA-Z0-9._%+-]+@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;

const ROLE_DEFAULT_AREA = {
  cliente: 'Cliente Web',
  mesero: 'Salón Principal',
  cocina: 'Cocina & Pase',
  admin: 'Gerencia Operativa',
  contador: 'Finanzas & Tributación',
};

const EMPLOYEE_DEFAULTS_BY_ROLE = {
  mesero: { roleLabel: 'Mesero', shift: 'Noche (16:00 - 00:00)', salary: 950 },
  cocina: { roleLabel: 'Cocina', shift: 'Completo (12:00 - 23:00)', salary: 1450 },
  admin: { roleLabel: 'Administrativo', shift: 'Oficina (09:00 - 18:00)', salary: 1950 },
  contador: { roleLabel: 'Contador', shift: 'Oficina (09:00 - 17:30)', salary: 1850 },
};

export function isValidEmailFormat(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

export async function createUser({ fullName, email, password, role = 'cliente', area = '' }) {
  const normalizedRole = String(role || 'cliente').trim().toLowerCase();
  if (!ALLOWED_ROLES.includes(normalizedRole)) {
    const err = new Error('Rol inválido.');
    err.statusCode = 400;
    throw err;
  }

  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!isValidEmailFormat(normalizedEmail)) {
    const err = new Error(
      'Formato de correo inválido. Usa una estructura válida como usuario@gmail.com, usuario@hotmail.com o nombre@empresa.co.'
    );
    err.statusCode = 400;
    throw err;
  }

  if (typeof password !== 'string' || password.trim().length < 6) {
    const err = new Error('La contraseña debe tener al menos 6 caracteres válidos.');
    err.statusCode = 400;
    throw err;
  }

  const cleanName = String(fullName || '').trim();
  const resolvedArea = (area && area.trim()) || ROLE_DEFAULT_AREA[normalizedRole];
  const initials =
    cleanName
      .split(/\s+/)
      .map((n) => n[0]?.toUpperCase() || '')
      .slice(0, 2)
      .join('') || 'SV';
  const passwordHash = await bcrypt.hash(password, 10);
  const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
  const id = `u-${normalizedRole}-${uniqueSuffix}`;
  const empDefaults = EMPLOYEE_DEFAULTS_BY_ROLE[normalizedRole];

  if (!hasDatabaseUrl()) {
    if (memoryStore.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      const err = new Error('El correo ya está registrado.');
      err.statusCode = 409;
      throw err;
    }
    const newUser = {
      id,
      email: normalizedEmail,
      fullName: cleanName,
      role: normalizedRole,
      area: resolvedArea,
      avatarInitials: initials,
      passwordHash,
      isActive: true,
    };
    memoryStore.users.push(newUser);

    // Los clientes no hacen parte de la nómina; solo los roles operativos/administrativos pasan a employees.
    if (EMPLOYEE_ROLES.includes(normalizedRole) && empDefaults) {
      memoryStore.employees.push({
        id: `e-${uniqueSuffix}`,
        userId: id,
        name: cleanName,
        role: empDefaults.roleLabel,
        area: resolvedArea,
        shift: empDefaults.shift,
        status: 'activo',
        salary: empDefaults.salary,
        tablesServed: 0,
        rating: 5.0,
      });
    }

    return mapUser(newUser);
  }

  const sql = await ensureDbReady();
  const existing = await sql.query('SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1', [
    normalizedEmail,
  ]);
  if (existing.length > 0) {
    const err = new Error('El correo ya está registrado.');
    err.statusCode = 409;
    throw err;
  }

  const rows = await sql.query(
    `INSERT INTO users (id, email, full_name, role, area, password_hash, avatar_initials)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, email, full_name, role, area, avatar_initials, is_active`,
    [id, normalizedEmail, cleanName, normalizedRole, resolvedArea, passwordHash, initials]
  );

  if (EMPLOYEE_ROLES.includes(normalizedRole) && empDefaults) {
    await sql.query(
      `INSERT INTO employees (id, user_id, name, role, area, shift, status, salary, tables_served, rating)
       VALUES ($1, $2, $3, $4, $5, $6, 'activo', $7, 0, 5.0)`,
      [
        `e-${uniqueSuffix}`,
        id,
        cleanName,
        empDefaults.roleLabel,
        resolvedArea,
        empDefaults.shift,
        empDefaults.salary,
      ]
    );
  }

  return mapUser(rows[0]);
}

export async function createCustomerUser({ fullName, email, password }) {
  return createUser({ fullName, email, password, role: 'cliente', area: 'Cliente Web' });
}

export async function getFullState() {
  if (!hasDatabaseUrl()) {
    return {
      menu: memoryStore.menu,
      tables: memoryStore.tables,
      orders: memoryStore.orders,
      stock: memoryStore.stock,
      employees: memoryStore.employees,
      invoices: memoryStore.invoices,
      expenses: memoryStore.expenses,
      storageMode: 'memory-demo',
    };
  }

  const sql = await ensureDbReady();
  const [menuRows, tableRows, orderRows, stockRows, empRows, invRows, expRows] = await Promise.all([
    sql.query('SELECT * FROM menu_items ORDER BY id ASC'),
    sql.query('SELECT * FROM restaurant_tables ORDER BY id ASC'),
    sql.query('SELECT * FROM orders ORDER BY sort_seq DESC'),
    sql.query('SELECT * FROM stock_ingredients ORDER BY id ASC'),
    sql.query('SELECT * FROM employees ORDER BY id ASC'),
    sql.query('SELECT * FROM invoices ORDER BY sort_seq DESC'),
    sql.query('SELECT * FROM expenses ORDER BY sort_seq DESC'),
  ]);

  return {
    menu: menuRows.map(mapMenu),
    tables: tableRows.map(mapTable),
    orders: orderRows.map(mapOrder),
    stock: stockRows.map(mapStock),
    employees: empRows.map(mapEmployee),
    invoices: invRows.map(mapInvoice),
    expenses: expRows.map(mapExpense),
    storageMode: 'neon-postgres',
  };
}

export async function createOrder({
  table,
  channel,
  customerName,
  waiter = 'Web Auto',
  items,
  notes = '',
  payNow = false,
  paymentMethod = 'Tarjeta Crédito',
  taxId = '222222222-2',
  userId = null,
}) {
  const now = new Date();
  const createdAt = now.toTimeString().slice(0, 5);
  const datePrefix = now.toISOString().slice(0, 10);

  if (!hasDatabaseUrl()) {
    const orderNum = 1045 + memoryStore.orders.length;
    const orderId = `ORD-${orderNum}`;
    const newOrder = {
      id: orderId,
      table,
      channel,
      customerName,
      waiter,
      status: 'pendiente',
      createdAt,
      elapsedMin: 0,
      notes,
      items,
    };
    memoryStore.orders.unshift(newOrder);

    if (table && (table.startsWith('Mesa') || table === 'Barra 01' || table === 'Salón VIP')) {
      memoryStore.tables = memoryStore.tables.map((t) =>
        t.number === table ? { ...t, status: 'ocupada' } : t
      );
    }

    memoryStore.stock = memoryStore.stock.map((ing) => {
      const usedQty = items.reduce((acc, item) => {
        const menuEntry = memoryStore.menu.find((m) => m.id === item.menuId);
        return menuEntry && menuEntry.stockIngredientId === ing.id ? acc + item.qty * 0.25 : acc;
      }, 0);
      return usedQty > 0
        ? { ...ing, qty: Math.max(0, Number((ing.qty - usedQty).toFixed(1))) }
        : ing;
    });

    let invoice = null;
    if (payNow) {
      const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
      const tax = Number((subtotal * 0.19).toFixed(2));
      const total = Number((subtotal + tax).toFixed(2));
      invoice = {
        id: `FAC-2026-0${892 + memoryStore.invoices.length}`,
        orderId,
        date: `${datePrefix} ${createdAt}`,
        customer: customerName,
        taxId,
        subtotal: Number(subtotal.toFixed(2)),
        tax,
        total,
        method: paymentMethod,
        status: 'Pagada',
      };
      memoryStore.invoices.unshift(invoice);
    }

    return { order: newOrder, invoice };
  }

  const sql = await ensureDbReady();
  const [{ count: orderCount }] = await sql.query('SELECT COUNT(*)::int AS count FROM orders');
  const orderId = `ORD-${1045 + orderCount}`;

  const orderRows = await sql.query(
    `INSERT INTO orders (id, table_label, channel, customer_name, waiter, status, created_at, elapsed_min, notes, items, created_by_user_id)
     VALUES ($1, $2, $3, $4, $5, 'pendiente', $6, 0, $7, $8::jsonb, $9)
     RETURNING *`,
    [orderId, table, channel, customerName, waiter, createdAt, notes, JSON.stringify(items), userId]
  );

  if (table && (table.startsWith('Mesa') || table === 'Barra 01' || table === 'Salón VIP')) {
    await sql.query(`UPDATE restaurant_tables SET status = 'ocupada' WHERE number = $1`, [table]);
  }

  const menuRows = await sql.query('SELECT id, stock_ingredient_id FROM menu_items');
  const menuById = new Map(menuRows.map((m) => [m.id, m.stock_ingredient_id]));
  const decrements = new Map();
  for (const item of items) {
    const ingId = menuById.get(item.menuId);
    if (ingId) {
      decrements.set(ingId, (decrements.get(ingId) || 0) + item.qty * 0.25);
    }
  }
  for (const [ingId, usedQty] of decrements.entries()) {
    await sql.query(
      `UPDATE stock_ingredients
       SET qty = GREATEST(0, ROUND((qty - $1)::numeric, 1))
       WHERE id = $2`,
      [usedQty, ingId]
    );
  }

  let invoice = null;
  if (payNow) {
    const [{ count: invCount }] = await sql.query('SELECT COUNT(*)::int AS count FROM invoices');
    const subtotal = Number(items.reduce((sum, i) => sum + i.price * i.qty, 0).toFixed(2));
    const tax = Number((subtotal * 0.19).toFixed(2));
    const total = Number((subtotal + tax).toFixed(2));
    const invId = `FAC-2026-0${892 + invCount}`;
    const invRows = await sql.query(
      `INSERT INTO invoices (id, order_id, date, customer, tax_id, subtotal, tax, total, method, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'Pagada')
       RETURNING *`,
      [invId, orderId, `${datePrefix} ${createdAt}`, customerName, taxId, subtotal, tax, total, paymentMethod]
    );
    invoice = mapInvoice(invRows[0]);
  }

  return { order: mapOrder(orderRows[0]), invoice };
}

export async function changeOrderStatus(orderId, nextStatus) {
  if (!hasDatabaseUrl()) {
    const target = memoryStore.orders.find((o) => o.id === orderId);
    if (!target) return null;
    target.status = nextStatus;
    if (nextStatus === 'servido') {
      memoryStore.tables = memoryStore.tables.map((t) =>
        t.number === target.table ? { ...t, status: 'pendiente_cuenta' } : t
      );
    }
    return target;
  }

  const sql = await ensureDbReady();
  const rows = await sql.query(`UPDATE orders SET status = $1 WHERE id = $2 RETURNING *`, [
    nextStatus,
    orderId,
  ]);
  if (!rows[0]) return null;
  const order = mapOrder(rows[0]);
  if (nextStatus === 'servido') {
    await sql.query(`UPDATE restaurant_tables SET status = 'pendiente_cuenta' WHERE number = $1`, [
      order.table,
    ]);
  }
  return order;
}

export async function settleOrder(orderId, { customer, taxId, method }) {
  const now = new Date();
  const timeStr = now.toTimeString().slice(0, 5);
  const datePrefix = now.toISOString().slice(0, 10);

  if (!hasDatabaseUrl()) {
    const target = memoryStore.orders.find((o) => o.id === orderId);
    if (!target) return null;
    const subtotal = Number(target.items.reduce((s, i) => s + i.price * i.qty, 0).toFixed(2));
    const tax = Number((subtotal * 0.19).toFixed(2));
    const total = Number((subtotal + tax).toFixed(2));

    const newInvoice = {
      id: `FAC-2026-0${892 + memoryStore.invoices.length}`,
      orderId,
      date: `${datePrefix} ${timeStr}`,
      customer: customer || target.customerName,
      taxId: taxId || '222222222-2',
      subtotal,
      tax,
      total,
      method,
      status: 'Pagada',
    };
    memoryStore.invoices.unshift(newInvoice);
    target.status = 'pagado';
    memoryStore.tables = memoryStore.tables.map((t) =>
      t.number === target.table ? { ...t, status: 'libre' } : t
    );
    return { invoice: newInvoice, order: target };
  }

  const sql = await ensureDbReady();
  const orderRows = await sql.query('SELECT * FROM orders WHERE id = $1 LIMIT 1', [orderId]);
  if (!orderRows[0]) return null;
  const target = mapOrder(orderRows[0]);

  const subtotal = Number(target.items.reduce((s, i) => s + i.price * i.qty, 0).toFixed(2));
  const tax = Number((subtotal * 0.19).toFixed(2));
  const total = Number((subtotal + tax).toFixed(2));
  const [{ count: invCount }] = await sql.query('SELECT COUNT(*)::int AS count FROM invoices');
  const invId = `FAC-2026-0${892 + invCount}`;

  const invRows = await sql.query(
    `INSERT INTO invoices (id, order_id, date, customer, tax_id, subtotal, tax, total, method, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'Pagada')
     RETURNING *`,
    [
      invId,
      orderId,
      `${datePrefix} ${timeStr}`,
      customer || target.customerName,
      taxId || '222222222-2',
      subtotal,
      tax,
      total,
      method,
    ]
  );

  const updatedOrders = await sql.query(`UPDATE orders SET status = 'pagado' WHERE id = $1 RETURNING *`, [
    orderId,
  ]);
  await sql.query(`UPDATE restaurant_tables SET status = 'libre' WHERE number = $1`, [target.table]);

  return { invoice: mapInvoice(invRows[0]), order: mapOrder(updatedOrders[0]) };
}

export async function toggleMenuItem(menuId) {
  if (!hasDatabaseUrl()) {
    const item = memoryStore.menu.find((m) => m.id === menuId);
    if (!item) return null;
    item.available = !item.available;
    return item;
  }

  const sql = await ensureDbReady();
  const rows = await sql.query(
    `UPDATE menu_items SET available = NOT available WHERE id = $1 RETURNING *`,
    [menuId]
  );
  return rows[0] ? mapMenu(rows[0]) : null;
}

export async function restockStockItem(stockId, addAmount) {
  const dateStr = new Date().toISOString().slice(0, 10);

  if (!hasDatabaseUrl()) {
    const ing = memoryStore.stock.find((s) => s.id === stockId);
    if (!ing) return null;
    const cost = Number((addAmount * ing.unitCost).toFixed(2));
    ing.qty = Number((ing.qty + addAmount).toFixed(1));
    ing.lastUpdate = 'Ahora';
    const newExp = {
      id: `EGR-${306 + memoryStore.expenses.length}`,
      date: dateStr,
      concept: `Reposición ${ing.name} (+${addAmount} ${ing.unit})`,
      category: 'Materia Prima',
      amount: cost,
      status: 'Pendiente',
    };
    memoryStore.expenses.unshift(newExp);
    return { ingredient: ing, expense: newExp };
  }

  const sql = await ensureDbReady();
  const stockRows = await sql.query(
    `UPDATE stock_ingredients
     SET qty = ROUND((qty + $1)::numeric, 1), last_update = 'Ahora'
     WHERE id = $2
     RETURNING *`,
    [addAmount, stockId]
  );
  if (!stockRows[0]) return null;
  const ing = mapStock(stockRows[0]);
  const cost = Number((addAmount * ing.unitCost).toFixed(2));
  const [{ count: expCount }] = await sql.query('SELECT COUNT(*)::int AS count FROM expenses');
  const expId = `EGR-${306 + expCount}`;
  const expRows = await sql.query(
    `INSERT INTO expenses (id, date, concept, category, amount, status)
     VALUES ($1, $2, $3, 'Materia Prima', $4, 'Pendiente')
     RETURNING *`,
    [expId, dateStr, `Reposición ${ing.name} (+${addAmount} ${ing.unit})`, cost]
  );

  return { ingredient: ing, expense: mapExpense(expRows[0]) };
}

export async function rotateEmployeeStatus(empId) {
  const order = ['activo', 'descanso', 'turno_extra'];
  if (!hasDatabaseUrl()) {
    const emp = memoryStore.employees.find((e) => e.id === empId);
    if (!emp) return null;
    emp.status = order[(order.indexOf(emp.status) + 1) % order.length];
    return emp;
  }

  const sql = await ensureDbReady();
  const rows = await sql.query('SELECT * FROM employees WHERE id = $1 LIMIT 1', [empId]);
  if (!rows[0]) return null;
  const current = rows[0].status;
  const next = order[(order.indexOf(current) + 1) % order.length];
  const updated = await sql.query('UPDATE employees SET status = $1 WHERE id = $2 RETURNING *', [
    next,
    empId,
  ]);
  return mapEmployee(updated[0]);
}

export async function createEmployee({ name, role, area, shift, status = 'activo', salary }) {
  if (!hasDatabaseUrl()) {
    const newEmp = {
      id: `e${memoryStore.employees.length + 1}`,
      name,
      role,
      area,
      shift,
      status,
      salary: Number(salary),
      tablesServed: 0,
      rating: 5.0,
    };
    memoryStore.employees.unshift(newEmp);
    return newEmp;
  }

  const sql = await ensureDbReady();
  const [{ count }] = await sql.query('SELECT COUNT(*)::int AS count FROM employees');
  const id = `e${count + 1}`;
  const rows = await sql.query(
    `INSERT INTO employees (id, name, role, area, shift, status, salary, tables_served, rating)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 0, 5.0)
     RETURNING *`,
    [id, name, role, area, shift, status, Number(salary)]
  );
  return mapEmployee(rows[0]);
}

export async function payExpense(expId) {
  if (!hasDatabaseUrl()) {
    const exp = memoryStore.expenses.find((e) => e.id === expId);
    if (!exp) return null;
    exp.status = 'Pagado';
    return exp;
  }

  const sql = await ensureDbReady();
  const rows = await sql.query(`UPDATE expenses SET status = 'Pagado' WHERE id = $1 RETURNING *`, [
    expId,
  ]);
  return rows[0] ? mapExpense(rows[0]) : null;
}

export async function createExpense({ concept, category, amount, status = 'Pendiente' }) {
  const dateStr = new Date().toISOString().slice(0, 10);

  if (!hasDatabaseUrl()) {
    const newExp = {
      id: `EGR-${306 + memoryStore.expenses.length}`,
      date: dateStr,
      concept,
      category,
      amount: Number(amount),
      status,
    };
    memoryStore.expenses.unshift(newExp);
    return newExp;
  }

  const sql = await ensureDbReady();
  const [{ count }] = await sql.query('SELECT COUNT(*)::int AS count FROM expenses');
  const id = `EGR-${306 + count}`;
  const rows = await sql.query(
    `INSERT INTO expenses (id, date, concept, category, amount, status)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [id, dateStr, concept, category, Number(amount), status]
  );
  return mapExpense(rows[0]);
}

export async function resetAllData() {
  if (!hasDatabaseUrl()) {
    const fresh = createMemoryStore();
    memoryStore.menu = fresh.menu;
    memoryStore.tables = fresh.tables;
    memoryStore.orders = fresh.orders;
    memoryStore.stock = fresh.stock;
    memoryStore.employees = fresh.employees;
    memoryStore.invoices = fresh.invoices;
    memoryStore.expenses = fresh.expenses;
    return getFullState();
  }

  const sql = await ensureDbReady();
  await seedOperationalData(sql, { reset: true });
  return getFullState();
}
