import { Router } from 'express';
import {
  changeOrderStatus,
  createEmployee,
  createExpense,
  createMenuItem,
  createOrder,
  getFullState,
  payExpense,
  resetAllData,
  restockStockItem,
  rotateEmployeeStatus,
  settleOrder,
  toggleMenuItem,
  updateMenuItem,
} from '../db/repository.js';
import { requireAuth, requireRoles } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/state', async (_req, res, next) => {
  try {
    const state = await getFullState();
    res.json(state);
  } catch (err) {
    next(err);
  }
});

router.post('/orders', requireRoles('cliente', 'mesero', 'admin'), async (req, res, next) => {
  try {
    const { table, channel, customerName, waiter, items, notes, payNow, paymentMethod, taxId } =
      req.body || {};

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'El pedido debe incluir al menos un plato.' });
    }

    const result = await createOrder({
      table: table || 'Sin mesa',
      channel: channel || 'Web / Compra Directa',
      customerName: customerName || req.user.fullName,
      waiter: waiter || (req.user.role === 'mesero' ? req.user.fullName : 'Web Auto'),
      items,
      notes: notes || '',
      payNow: Boolean(payNow),
      paymentMethod: paymentMethod || 'Tarjeta Crédito',
      taxId: taxId || '222222222-2',
      userId: req.user.id,
    });

    const state = await getFullState();
    return res.status(201).json({ ...result, state });
  } catch (err) {
    return next(err);
  }
});

router.patch(
  '/orders/:id/status',
  requireRoles('cocina', 'mesero', 'admin'),
  async (req, res, next) => {
    try {
      const { status } = req.body || {};
      const allowed = ['pendiente', 'preparando', 'listo', 'servido', 'pagado'];
      if (!allowed.includes(status)) {
        return res.status(400).json({ error: 'Estado de pedido inválido.' });
      }
      const order = await changeOrderStatus(req.params.id, status);
      if (!order) {
        return res.status(404).json({ error: 'Pedido no encontrado.' });
      }
      const state = await getFullState();
      return res.json({ order, state });
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  '/orders/:id/settle',
  requireRoles('mesero', 'admin', 'contador'),
  async (req, res, next) => {
    try {
      const { customer, taxId, method } = req.body || {};
      const result = await settleOrder(req.params.id, {
        customer,
        taxId,
        method: method || 'Tarjeta Crédito',
      });
      if (!result) {
        return res.status(404).json({ error: 'Comanda no encontrada.' });
      }
      const state = await getFullState();
      return res.json({ ...result, state });
    } catch (err) {
      return next(err);
    }
  }
);

router.patch('/menu/:id/toggle', requireRoles('cocina', 'admin'), async (req, res, next) => {
  try {
    const item = await toggleMenuItem(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Plato no encontrado.' });
    }
    const state = await getFullState();
    return res.json({ item, state });
  } catch (err) {
    return next(err);
  }
});

router.patch('/menu/:id', requireRoles('admin'), async (req, res, next) => {
  try {
    const item = await updateMenuItem(req.params.id, req.body || {});
    if (!item) {
      return res.status(404).json({ error: 'Producto no encontrado.' });
    }
    const state = await getFullState();
    return res.json({ item, state });
  } catch (err) {
    return next(err);
  }
});

router.post('/menu', requireRoles('admin'), async (req, res, next) => {
  try {
    const item = await createMenuItem(req.body || {});
    const state = await getFullState();
    return res.status(201).json({ item, state });
  } catch (err) {
    return next(err);
  }
});

router.post('/stock/:id/restock', requireRoles('cocina', 'admin'), async (req, res, next) => {
  try {
    const amount = Number(req.body?.amount || 5);
    if (Number.isNaN(amount) || amount <= 0) {
      return res.status(400).json({ error: 'Cantidad de reposición inválida.' });
    }
    const result = await restockStockItem(req.params.id, amount);
    if (!result) {
      return res.status(404).json({ error: 'Insumo no encontrado.' });
    }
    const state = await getFullState();
    return res.json({ ...result, state });
  } catch (err) {
    return next(err);
  }
});

router.post('/employees', requireRoles('admin'), async (req, res, next) => {
  try {
    const { name, role, area, shift, salary } = req.body || {};
    if (!name || !role) {
      return res.status(400).json({ error: 'Nombre y rol son requeridos.' });
    }
    const employee = await createEmployee({
      name,
      role,
      area: area || 'Salón Principal',
      shift: shift || 'Turno Tarde (14:00 - 22:00)',
      salary: Number(salary || 950),
    });
    const state = await getFullState();
    return res.status(201).json({ employee, state });
  } catch (err) {
    return next(err);
  }
});

router.patch('/employees/:id/status', requireRoles('admin'), async (req, res, next) => {
  try {
    const employee = await rotateEmployeeStatus(req.params.id);
    if (!employee) {
      return res.status(404).json({ error: 'Colaborador no encontrado.' });
    }
    const state = await getFullState();
    return res.json({ employee, state });
  } catch (err) {
    return next(err);
  }
});

router.post('/expenses', requireRoles('contador', 'admin'), async (req, res, next) => {
  try {
    const { concept, category, amount, status } = req.body || {};
    if (!concept || !amount) {
      return res.status(400).json({ error: 'Concepto y monto son requeridos.' });
    }
    const expense = await createExpense({
      concept,
      category: category || 'Operación',
      amount: Number(amount),
      status: status || 'Pendiente',
    });
    const state = await getFullState();
    return res.status(201).json({ expense, state });
  } catch (err) {
    return next(err);
  }
});

router.patch('/expenses/:id/pay', requireRoles('contador', 'admin'), async (req, res, next) => {
  try {
    const expense = await payExpense(req.params.id);
    if (!expense) {
      return res.status(404).json({ error: 'Egreso no encontrado.' });
    }
    const state = await getFullState();
    return res.json({ expense, state });
  } catch (err) {
    return next(err);
  }
});

router.post('/reset', async (_req, res, next) => {
  try {
    const state = await resetAllData();
    return res.json({ state });
  } catch (err) {
    return next(err);
  }
});

export default router;
