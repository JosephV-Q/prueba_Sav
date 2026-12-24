import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getStoredToken, setStoredToken } from '../services/api';

const RestaurantContext = createContext(null);

export function RestaurantProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [stateLoading, setStateLoading] = useState(false);
  const [storageMode, setStorageMode] = useState('neon-postgres');

  const [activeRole, setActiveRole] = useState('cliente');
  const [mockupFrameMode, setMockupFrameMode] = useState(false);

  const [menu, setMenu] = useState([]);
  const [tables, setTables] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stock, setStock] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [expenses, setExpenses] = useState([]);

  const [toast, setToast] = useState(null);
  const [previewInvoice, setPreviewInvoice] = useState(null);

  const notify = useCallback((title, detail = '', tone = 'emerald') => {
    const id = Date.now();
    setToast({ id, title, detail, tone });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3500);
  }, []);

  const applyState = useCallback((state) => {
    if (!state) return;
    setMenu(state.menu || []);
    setTables(state.tables || []);
    setOrders(state.orders || []);
    setStock(state.stock || []);
    setEmployees(state.employees || []);
    setInvoices(state.invoices || []);
    setExpenses(state.expenses || []);
    if (state.storageMode) {
      setStorageMode(state.storageMode);
    }
  }, []);

  const fetchState = useCallback(
    async (tokenOverride) => {
      setStateLoading(true);
      try {
        const state = await apiRequest('/api/state', { token: tokenOverride });
        applyState(state);
      } finally {
        setStateLoading(false);
      }
    },
    [applyState]
  );

  useEffect(() => {
    let cancelled = false;
    const bootstrapSession = async () => {
      const token = getStoredToken();
      if (!token) {
        if (!cancelled) setAuthLoading(false);
        return;
      }
      try {
        const { user: currentUser } = await apiRequest('/api/auth/me', { token });
        if (cancelled) return;
        setUser(currentUser);
        setActiveRole(currentUser.role);
        await fetchState(token);
      } catch {
        setStoredToken('');
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setAuthLoading(false);
      }
    };
    bootstrapSession();
    return () => {
      cancelled = true;
    };
  }, [fetchState]);

  const login = async (email, password) => {
    const { token, user: loggedUser } = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email, password },
      token: '',
    });
    setStoredToken(token);
    try {
      await fetchState(token);
    } catch (err) {
      setStoredToken('');
      throw err;
    }
    setUser(loggedUser);
    setActiveRole(loggedUser.role);
    notify(`Bienvenido, ${loggedUser.fullName}`, `Sesión iniciada como ${loggedUser.role}`, 'emerald');
    return loggedUser;
  };

  const registerUser = async ({ fullName, email, password, role = 'cliente', area = '' }) => {
    const { token, user: createdUser } = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: { fullName, email, password, role, area },
      token: '',
    });
    setStoredToken(token);
    try {
      await fetchState(token);
    } catch (err) {
      setStoredToken('');
      throw err;
    }
    setUser(createdUser);
    setActiveRole(createdUser.role);
    notify(
      `Cuenta creada para ${createdUser.fullName}`,
      `Rol asignado: ${createdUser.role} · Bienvenido a Savora`,
      'emerald'
    );
    return createdUser;
  };

  const registerCustomer = async ({ fullName, email, password }) => {
    return registerUser({ fullName, email, password, role: 'cliente', area: 'Cliente Web' });
  };

  const logout = () => {
    setStoredToken('');
    setUser(null);
    setPreviewInvoice(null);
    setMenu([]);
    setTables([]);
    setOrders([]);
    setStock([]);
    setEmployees([]);
    setInvoices([]);
    setExpenses([]);
  };

  const placeOrder = async ({
    table,
    channel,
    customerName,
    waiter,
    items,
    notes = '',
    payNow = false,
    paymentMethod = 'Tarjeta Crédito',
    taxId = '222222222-2',
  }) => {
    if (!items || items.length === 0) return null;
    try {
      const data = await apiRequest('/api/orders', {
        method: 'POST',
        body: {
          table,
          channel,
          customerName,
          waiter: waiter || (user?.role === 'mesero' ? user.fullName : 'Web Auto'),
          items,
          notes,
          payNow,
          paymentMethod,
          taxId,
        },
      });
      applyState(data.state);
      notify(
        `Pedido ${data.order.id} enviado a cocina`,
        `${table} · ${items.reduce((s, i) => s + i.qty, 0)} platos`,
        'emerald'
      );
      return data.order;
    } catch (err) {
      notify('No se pudo crear el pedido', err.message, 'burgundy');
      return null;
    }
  };

  const updateOrderStatus = async (orderId, nextStatus) => {
    try {
      const data = await apiRequest(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      applyState(data.state);
      const target = data.order;
      if (nextStatus === 'listo') {
        notify(`Comanda ${orderId} lista para servir`, `${target.table} espera al mesero`, 'champagne');
      } else if (nextStatus === 'servido') {
        notify(`${orderId} entregado en ${target.table}`, 'Mesa marcada para facturación', 'emerald');
      }
    } catch (err) {
      notify('Error actualizando comanda', err.message, 'burgundy');
    }
  };

  const settleOrderAndInvoice = async (orderId, { customer, taxId, method }) => {
    try {
      const data = await apiRequest(`/api/orders/${orderId}/settle`, {
        method: 'POST',
        body: { customer, taxId, method },
      });
      applyState(data.state);
      notify(
        `Factura ${data.invoice.id} emitida`,
        `Total cobrado: $${data.invoice.total.toFixed(2)}`,
        'emerald'
      );
      setPreviewInvoice({ invoice: data.invoice, order: data.order });
      return data.invoice;
    } catch (err) {
      notify('Error al facturar', err.message, 'burgundy');
      return null;
    }
  };

  const toggleMenuAvailability = async (menuId) => {
    try {
      const data = await apiRequest(`/api/menu/${menuId}/toggle`, {
        method: 'PATCH',
      });
      applyState(data.state);
      const item = data.item;
      if (item) {
        notify(
          `${item.name} ${item.available ? 'reactivado en carta' : 'pausado en carta'}`,
          'Sincronizado con Clientes y Meseros',
          item.available ? 'emerald' : 'burgundy'
        );
      }
    } catch (err) {
      notify('Error cambiando disponibilidad', err.message, 'burgundy');
    }
  };

  const updateMenuItem = async (menuId, updates) => {
    try {
      const data = await apiRequest(`/api/menu/${menuId}`, {
        method: 'PATCH',
        body: updates,
      });
      applyState(data.state);
      notify(
        `Producto actualizado: ${data.item.name}`,
        'Cambios reflejados en Carta, Meseros y Cocina',
        'emerald'
      );
      return data.item;
    } catch (err) {
      notify('No se pudo actualizar el producto', err.message, 'burgundy');
      return null;
    }
  };

  const createMenuItem = async (payload) => {
    try {
      const data = await apiRequest('/api/menu', {
        method: 'POST',
        body: payload,
      });
      applyState(data.state);
      notify(
        `Nuevo plato agregado: ${data.item.name}`,
        'Disponible al instante en toda la suite',
        'emerald'
      );
      return data.item;
    } catch (err) {
      notify('No se pudo crear el producto', err.message, 'burgundy');
      return null;
    }
  };

  const restockIngredient = async (stockId, addAmount) => {
    try {
      const data = await apiRequest(`/api/stock/${stockId}/restock`, {
        method: 'POST',
        body: { amount: addAmount },
      });
      applyState(data.state);
      notify(
        `Stock actualizado: ${data.ingredient.name}`,
        `+${addAmount} ${data.ingredient.unit} · Orden de compra $${data.expense.amount.toFixed(2)} enviada a Contabilidad`,
        'emerald'
      );
    } catch (err) {
      notify('Error reponiendo inventario', err.message, 'burgundy');
    }
  };

  const toggleEmployeeStatus = async (empId) => {
    try {
      const data = await apiRequest(`/api/employees/${empId}/status`, {
        method: 'PATCH',
      });
      applyState(data.state);
    } catch (err) {
      notify('Error cambiando turno', err.message, 'burgundy');
    }
  };

  const addEmployee = async (emp) => {
    try {
      const data = await apiRequest('/api/employees', {
        method: 'POST',
        body: emp,
      });
      applyState(data.state);
      notify('Colaborador registrado', `${emp.name} (${emp.role})`, 'emerald');
    } catch (err) {
      notify('Error registrando colaborador', err.message, 'burgundy');
    }
  };

  const markExpensePaid = async (expId) => {
    try {
      const data = await apiRequest(`/api/expenses/${expId}/pay`, {
        method: 'PATCH',
      });
      applyState(data.state);
      notify('Egreso conciliado', `Comprobante ${expId} marcado como pagado`, 'emerald');
    } catch (err) {
      notify('Error conciliando egreso', err.message, 'burgundy');
    }
  };

  const addManualExpense = async (expense) => {
    try {
      const data = await apiRequest('/api/expenses', {
        method: 'POST',
        body: expense,
      });
      applyState(data.state);
      notify('Asiento contable registrado', `${expense.concept} · $${expense.amount}`, 'emerald');
    } catch (err) {
      notify('Error registrando gasto', err.message, 'burgundy');
    }
  };

  const resetDemo = async () => {
    try {
      const data = await apiRequest('/api/reset', { method: 'POST' });
      applyState(data.state);
      notify('Datos restablecidos', 'Todas las vistas sincronizadas', 'champagne');
    } catch (err) {
      notify('Error al reiniciar', err.message, 'burgundy');
    }
  };

  return (
    <RestaurantContext.Provider
      value={{
        user,
        authLoading,
        stateLoading,
        storageMode,
        login,
        registerUser,
        registerCustomer,
        logout,
        fetchState,
        activeRole,
        setActiveRole,
        mockupFrameMode,
        setMockupFrameMode,
        menu,
        tables,
        orders,
        stock,
        employees,
        invoices,
        expenses,
        toast,
        previewInvoice,
        setPreviewInvoice,
        placeOrder,
        updateOrderStatus,
        settleOrderAndInvoice,
        toggleMenuAvailability,
        updateMenuItem,
        createMenuItem,
        restockIngredient,
        toggleEmployeeStatus,
        addEmployee,
        markExpensePaid,
        addManualExpense,
        resetDemo,
        notify,
      }}
    >
      {children}
    </RestaurantContext.Provider>
  );
}

export const useRestaurant = () => useContext(RestaurantContext);
