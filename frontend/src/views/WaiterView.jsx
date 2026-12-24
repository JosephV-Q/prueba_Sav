import React, { useEffect, useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  ClipboardList,
  Plus,
  Receipt,
  UserCheck,
  UtensilsCrossed,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { DishIllustration } from '../components/DishIllustration';

const STATUS_BADGE = {
  libre: { label: 'Disponible', bg: 'bg-[#2D6A4F]/10 text-[#2D6A4F] border-[#2D6A4F]/25' },
  ocupada: { label: 'Ocupada', bg: 'bg-[#0F2A24] text-[#F6F4EF] border-[#0F2A24]' },
  pendiente_cuenta: {
    label: 'Por Cobrar',
    bg: 'bg-[#8B2635]/15 text-[#8B2635] border-[#8B2635]/30',
  },
};

export function WaiterView() {
  const {
    user,
    tables,
    orders,
    menu,
    placeOrder,
    updateOrderStatus,
    settleOrderAndInvoice,
  } = useRestaurant();

  const [selectedTableId, setSelectedTableId] = useState(tables[0]?.id || 't1');
  const [quickCart, setQuickCart] = useState([]);
  const [orderNotes, setOrderNotes] = useState('');
  const [billingOrder, setBillingOrder] = useState(null);
  const [billCustomer, setBillCustomer] = useState('Consumidor Final');
  const [billTaxId, setBillTaxId] = useState('222222222-2');
  const [billMethod, setBillMethod] = useState('Tarjeta Crédito');

  useEffect(() => {
    if (tables.length > 0 && !tables.some((t) => t.id === selectedTableId)) {
      setSelectedTableId(tables[0].id);
    }
  }, [tables, selectedTableId]);

  const selectedTable = tables.find((t) => t.id === selectedTableId) || tables[0];

  const readyToServe = orders.filter((o) => o.status === 'listo');
  const activeSalonOrders = orders.filter((o) => o.status !== 'pagado');

  const addQuickItem = (item) => {
    if (!item.available) return;
    setQuickCart((prev) => {
      const existing = prev.find((i) => i.menuId === item.id);
      if (existing) {
        return prev.map((i) => (i.menuId === item.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { menuId: item.id, name: item.name, price: item.price, qty: 1 }];
    });
  };

  const sendWaiterOrder = async () => {
    if (quickCart.length === 0 || !selectedTable) return;
    await placeOrder({
      table: selectedTable.number,
      channel: 'Salón',
      customerName: `${selectedTable.number} (Salón)`,
      waiter: user?.role === 'mesero' ? user.fullName : selectedTable.waiter,
      items: quickCart,
      notes: orderNotes,
      payNow: false,
    });
    setQuickCart([]);
    setOrderNotes('');
  };

  const handleSettle = async (e) => {
    e.preventDefault();
    if (!billingOrder) return;
    await settleOrderAndInvoice(billingOrder.id, {
      customer: billCustomer,
      taxId: billTaxId,
      method: billMethod,
    });
    setBillingOrder(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Ready-to-Serve Alert Strip */}
      {readyToServe.length > 0 && (
        <div className="bg-[#0F2A24] text-[#F6F4EF] rounded-lg p-4 border border-[#C5A059]/40 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-[#C5A059] text-[#0F2A24] flex items-center justify-center shrink-0 animate-pulse">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#C5A059] font-bold">
                Pase de Cocina · Listo para Entregar ({readyToServe.length})
              </p>
              <p className="text-sm font-medium">
                {readyToServe.map((o) => `${o.table} (${o.id})`).join(' · ')}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {readyToServe.map((ord) => (
              <button
                key={ord.id}
                onClick={() => updateOrderStatus(ord.id, 'servido')}
                className="px-3.5 py-2 rounded-md bg-[#C5A059] text-[#0F2A24] text-xs font-bold hover:bg-[#d4b26f] transition flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Servir {ord.table}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Floor Plan + Active Orders */}
        <div className="xl:col-span-7 space-y-6">
          {/* Interactive Floor Map */}
          <div className="bg-white rounded-lg border border-[#E5E0D5] p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#0F2A24]">
                  Mapa de Salón & Terraza
                </h2>
                <p className="text-xs text-[#5C6662]">
                  Selecciona una mesa para tomar comanda o gestionar su cuenta
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-medium">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#2D6A4F]" /> Libre
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0F2A24]" /> Ocupada
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#8B2635]" /> Por Cobrar
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {tables.map((t) => {
                const st = STATUS_BADGE[t.status] || STATUS_BADGE.libre;
                const isSelected = selectedTable?.id === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTableId(t.id)}
                    className={`p-3.5 rounded-lg border text-left transition cursor-pointer ${
                      isSelected
                        ? 'ring-2 ring-[#C5A059] border-[#0F2A24] bg-[#F6F4EF]'
                        : 'border-[#E5E0D5] bg-white hover:bg-[#F6F4EF]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-sm text-[#141917]">{t.number}</span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-sm border ${st.bg}`}>
                        {st.label}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#5C6662]">{t.zone}</p>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#F0ECE3] text-[10px] text-[#5C6662]">
                      <span>{t.seats} sillas</span>
                      <span className="font-semibold text-[#183D34] truncate max-w-[75px]">{t.waiter}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Table Orders & Billing */}
          <div className="bg-white rounded-lg border border-[#E5E0D5] p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-[#0F2A24] flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-[#C5A059]" />
                Comandas Activas en Servicio ({activeSalonOrders.length})
              </h3>
            </div>

            <div className="space-y-3">
              {activeSalonOrders.map((ord) => {
                const ordSubtotal = ord.items.reduce((s, i) => s + i.qty * i.price, 0);
                const ordTotal = ordSubtotal * 1.19;
                return (
                  <div
                    key={ord.id}
                    className="p-4 rounded-md bg-[#F6F4EF]/70 border border-[#E5E0D5] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-[#0F2A24]">{ord.table}</span>
                        <span className="text-xs text-[#5C6662] font-mono">{ord.id}</span>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm bg-white border border-[#E5E0D5] text-[#183D34]">
                          {ord.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#3D4743]">
                        {ord.items.map((i) => `${i.qty}x ${i.name}`).join(' · ')}
                      </p>
                      {ord.notes && (
                        <p className="text-[11px] italic text-[#8B2635]">Nota: {ord.notes}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-bold text-sm text-[#0F2A24] mr-1">
                        ${ordTotal.toFixed(2)}
                      </span>
                      {ord.status === 'listo' && (
                        <button
                          onClick={() => updateOrderStatus(ord.id, 'servido')}
                          className="px-3 py-1.5 rounded-md bg-[#2D6A4F] text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
                        >
                          Servir
                        </button>
                      )}
                      {(ord.status === 'servido' || ord.status === 'listo') && (
                        <button
                          onClick={() => {
                            setBillingOrder(ord);
                            setBillCustomer(ord.customerName);
                          }}
                          className="px-3 py-1.5 rounded-md bg-[#0F2A24] text-[#F6F4EF] text-xs font-semibold hover:bg-[#183D34] flex items-center gap-1.5 cursor-pointer"
                        >
                          <Receipt className="w-3.5 h-3.5 text-[#C5A059]" />
                          Facturar
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Quick Waiter POS Terminal */}
        <div className="xl:col-span-5 bg-white rounded-lg border border-[#E5E0D5] p-5 shadow-xs space-y-4 xl:sticky xl:top-24">
          <div className="flex items-center justify-between border-b border-[#F0ECE3] pb-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#C5A059]">
                Comandera POS Móvil
              </p>
              <h3 className="font-bold text-lg text-[#0F2A24]">
                {selectedTable ? `${selectedTable.number} · ${selectedTable.zone}` : 'Selecciona Mesa'}
              </h3>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-sm bg-[#F6F4EF] text-[#183D34] font-semibold flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5" />
              {user?.role === 'mesero' ? user.fullName : selectedTable?.waiter}
            </span>
          </div>

          {/* Quick Menu Picker */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
            {menu.map((m) => (
              <button
                key={m.id}
                disabled={!m.available}
                onClick={() => addQuickItem(m)}
                className={`p-2.5 rounded-md border text-left transition cursor-pointer ${
                  m.available
                    ? 'border-[#E5E0D5] bg-[#F6F4EF]/50 hover:border-[#0F2A24] hover:bg-[#F6F4EF]'
                    : 'border-dashed border-[#E5E0D5] opacity-40 cursor-not-allowed'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <DishIllustration item={m} compact />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-bold text-[#C5A059] uppercase truncate">
                        {m.category}
                      </span>
                      <Plus className="w-3.5 h-3.5 text-[#0F2A24] shrink-0" />
                    </div>
                    <p className="text-xs font-semibold text-[#141917] truncate mt-0.5">{m.name}</p>
                    <p className="text-xs font-bold text-[#0F2A24] mt-1">${m.price.toFixed(2)}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Current Draft Order */}
          <div className="border-t border-[#E5E0D5] pt-3 space-y-2">
            <p className="text-xs font-bold text-[#0F2A24]">Resumen de Comanda Nueva</p>
            {quickCart.length === 0 ? (
              <p className="text-xs text-[#5C6662] bg-[#F6F4EF] rounded-md p-3 text-center">
                Toca los platos arriba para armar la comanda de {selectedTable?.number}.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {quickCart.map((c) => (
                  <div
                    key={c.menuId}
                    className="flex items-center justify-between text-xs bg-[#F6F4EF] px-3 py-2 rounded-md"
                  >
                    <span>
                      <strong>{c.qty}x</strong> {c.name}
                    </span>
                    <span className="font-semibold">${(c.qty * c.price).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}

            <input
              type="text"
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              placeholder="Indicaciones especiales para cocina..."
              className="w-full px-3 py-2 text-xs rounded-md bg-[#F6F4EF] border border-[#E5E0D5] focus:outline-none focus:border-[#0F2A24]"
            />

            <button
              onClick={sendWaiterOrder}
              disabled={quickCart.length === 0}
              className="w-full py-3 rounded-md bg-[#0F2A24] text-[#F6F4EF] text-xs font-bold uppercase tracking-wider hover:bg-[#183D34] disabled:opacity-40 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <UtensilsCrossed className="w-4 h-4 text-[#C5A059]" />
              Enviar Comanda a Cocina
            </button>
          </div>
        </div>
      </div>

      {/* Billing Modal for Waiter */}
      {billingOrder && (
        <div className="fixed inset-0 z-50 bg-[#0F2A24]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSettle}
            className="bg-white rounded-lg border border-[#E5E0D5] shadow-2xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#C5A059]">
                  Cierre de Mesa & Facturación
                </p>
                <h3 className="font-display text-2xl font-bold text-[#0F2A24]">
                  {billingOrder.table} · {billingOrder.id}
                </h3>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-[#5C6662] block mb-1">
                  Razón Social / Cliente
                </label>
                <input
                  type="text"
                  required
                  value={billCustomer}
                  onChange={(e) => setBillCustomer(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-[#F6F4EF] border border-[#E5E0D5]"
                />
              </div>
              <div>
                <label className="font-semibold text-[#5C6662] block mb-1">
                  NIT / Cédula / RFC
                </label>
                <input
                  type="text"
                  required
                  value={billTaxId}
                  onChange={(e) => setBillTaxId(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-[#F6F4EF] border border-[#E5E0D5]"
                />
              </div>
              <div>
                <label className="font-semibold text-[#5C6662] block mb-1">
                  Método de Pago
                </label>
                <select
                  value={billMethod}
                  onChange={(e) => setBillMethod(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-[#F6F4EF] border border-[#E5E0D5]"
                >
                  <option>Tarjeta Crédito</option>
                  <option>Tarjeta Débito</option>
                  <option>Efectivo</option>
                  <option>Transferencia</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-md bg-[#0F2A24] text-[#F6F4EF] font-semibold text-xs hover:bg-[#183D34] cursor-pointer"
              >
                Cobrar y Emitir Factura
              </button>
              <button
                type="button"
                onClick={() => setBillingOrder(null)}
                className="px-4 py-2.5 rounded-md border border-[#E5E0D5] text-xs font-semibold hover:bg-[#F6F4EF] cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
