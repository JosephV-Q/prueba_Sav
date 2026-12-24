import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  PackageCheck,
  Power,
  Utensils,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';

export function ChefView() {
  const {
    orders,
    menu,
    stock,
    updateOrderStatus,
    toggleMenuAvailability,
    restockIngredient,
  } = useRestaurant();

  const pendingOrders = orders.filter((o) => o.status === 'pendiente');
  const preparingOrders = orders.filter((o) => o.status === 'preparando');
  const readyOrders = orders.filter((o) => o.status === 'listo');
  const lowStock = stock.filter((s) => s.qty <= s.minQty);

  const renderTicket = (ord, accentBorder, actionBtn) => (
    <div
      key={ord.id}
      className={`rounded-lg bg-[#18221E] border ${accentBorder} p-4 space-y-3 shadow-md`}
    >
      <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-2.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm text-[#F6F4EF]">{ord.table}</span>
            <span className="text-[11px] font-mono text-[#C5A059]">{ord.id}</span>
          </div>
          <p className="text-[11px] text-[#F6F4EF]/60">
            {ord.channel} · Mesero: {ord.waiter}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-white/10 text-[#F6F4EF]">
          <Clock className="w-3 h-3 text-[#C5A059]" />
          {ord.elapsedMin}m
        </span>
      </div>

      <ul className="space-y-1.5">
        {ord.items.map((it, idx) => (
          <li key={idx} className="flex items-start gap-2 text-xs text-[#F6F4EF]">
            <span className="w-6 h-6 rounded-md bg-[#0F2A24] border border-[#C5A059]/40 text-[#C5A059] font-bold flex items-center justify-center shrink-0">
              {it.qty}
            </span>
            <span className="pt-0.5 font-medium">{it.name}</span>
          </li>
        ))}
      </ul>

      {ord.notes && (
        <div className="rounded-md bg-[#8B2635]/25 border border-[#8B2635]/50 px-3 py-2 text-[11px] text-[#F6F4EF]">
          <strong className="text-[#E6A4AE]">Nota:</strong> {ord.notes}
        </div>
      )}

      {actionBtn}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Dark Kitchen KDS Shell */}
      <div className="rounded-xl bg-[#111715] text-[#F6F4EF] p-5 md:p-6 border border-[#24332D] shadow-xl space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-lg bg-[#183D34] border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059]">
              <ChefHat className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#C5A059] font-bold">
                Kitchen Display System (KDS)
              </p>
              <h2 className="font-display text-2xl md:text-3xl font-semibold">
                Estación de Cocina & Pase
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 text-xs">
            <div className="px-3.5 py-2 rounded-md bg-[#18221E] border border-white/10">
              <span className="text-[#F6F4EF]/60 block text-[10px]">En Cola</span>
              <span className="font-bold text-base text-[#C5A059]">{pendingOrders.length}</span>
            </div>
            <div className="px-3.5 py-2 rounded-md bg-[#18221E] border border-white/10">
              <span className="text-[#F6F4EF]/60 block text-[10px]">En Fuegos</span>
              <span className="font-bold text-base text-[#74C69D]">{preparingOrders.length}</span>
            </div>
            <div className="px-3.5 py-2 rounded-md bg-[#18221E] border border-white/10">
              <span className="text-[#F6F4EF]/60 block text-[10px]">Insumos Críticos</span>
              <span className="font-bold text-base text-[#E6A4AE]">{lowStock.length}</span>
            </div>
          </div>
        </div>

        {/* 3-Column KDS Kanban */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Column 1: Pendiente */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold uppercase tracking-wider text-[#C5A059] flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                Recibidas ({pendingOrders.length})
              </span>
            </div>
            <div className="space-y-3">
              {pendingOrders.length === 0 ? (
                <div className="rounded-lg border border-dashed border-white/15 p-6 text-center text-xs text-white/40">
                  Sin comandas en espera
                </div>
              ) : (
                pendingOrders.map((ord) =>
                  renderTicket(
                    ord,
                    'border-[#C5A059]/40',
                    <button
                      onClick={() => updateOrderStatus(ord.id, 'preparando')}
                      className="w-full py-2.5 rounded-md bg-[#C5A059] text-[#0F2A24] text-xs font-bold hover:bg-[#d6b36f] transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Flame className="w-4 h-4" />
                      Iniciar Preparación
                    </button>
                  )
                )
              )}
            </div>
          </div>

          {/* Column 2: En Preparación */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold uppercase tracking-wider text-[#74C69D] flex items-center gap-1.5">
                <Flame className="w-4 h-4" />
                En Preparación ({preparingOrders.length})
              </span>
            </div>
            <div className="space-y-3">
              {preparingOrders.length === 0 ? (
                <div className="rounded-lg border border-dashed border-white/15 p-6 text-center text-xs text-white/40">
                  Ningún plato en cocción
                </div>
              ) : (
                preparingOrders.map((ord) =>
                  renderTicket(
                    ord,
                    'border-[#2D6A4F]',
                    <button
                      onClick={() => updateOrderStatus(ord.id, 'listo')}
                      className="w-full py-2.5 rounded-md bg-[#2D6A4F] text-white text-xs font-bold hover:bg-[#37805f] transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Marcar Listo (Avisar Mesero)
                    </button>
                  )
                )
              )}
            </div>
          </div>

          {/* Column 3: Listos en Pase */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold uppercase tracking-wider text-[#F6F4EF] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#74C69D]" />
                Listos en Pase ({readyOrders.length})
              </span>
            </div>
            <div className="space-y-3">
              {readyOrders.length === 0 ? (
                <div className="rounded-lg border border-dashed border-white/15 p-6 text-center text-xs text-white/40">
                  Pase despejado
                </div>
              ) : (
                readyOrders.map((ord) =>
                  renderTicket(
                    ord,
                    'border-white/20 opacity-90',
                    <div className="w-full py-2 rounded-md bg-white/10 text-center text-[11px] font-semibold text-[#C5A059]">
                      Esperando retiro del mesero ({ord.waiter})
                    </div>
                  )
                )
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Split: Availability Toggle + Critical Ingredients */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Menu Availability Control */}
        <div className="bg-white rounded-lg border border-[#E5E0D5] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-[#0F2A24] flex items-center gap-2">
                <Utensils className="w-4 h-4 text-[#C5A059]" />
                Disponibilidad de Carta (86 / Pausar Platos)
              </h3>
              <p className="text-xs text-[#5C6662]">
                Pausa un plato si se agotó el insumo; se oculta al instante para Clientes y Meseros.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
            {menu.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-md bg-[#F6F4EF]/70 border border-[#E5E0D5]"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#141917] truncate">{m.name}</p>
                  <p className="text-[10px] text-[#5C6662]">{m.category}</p>
                </div>
                <button
                  onClick={() => toggleMenuAvailability(m.id)}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 transition shrink-0 cursor-pointer ${
                    m.available
                      ? 'bg-[#2D6A4F]/15 text-[#2D6A4F]'
                      : 'bg-[#8B2635] text-white'
                  }`}
                >
                  <Power className="w-3 h-3" />
                  {m.available ? 'Activo' : 'Pausado'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock Alert Panel */}
        <div className="bg-white rounded-lg border border-[#E5E0D5] p-5 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-base text-[#0F2A24] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#8B2635]" />
              Control Rápido de Insumos en Cocina
            </h3>
            <p className="text-xs text-[#5C6662]">
              Insumos por debajo del mínimo recomendado o críticos para el turno.
            </p>
          </div>

          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {stock.map((s) => {
              const isLow = s.qty <= s.minQty;
              return (
                <div
                  key={s.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-md border ${
                    isLow
                      ? 'bg-[#8B2635]/5 border-[#8B2635]/30'
                      : 'bg-[#F6F4EF]/50 border-[#E5E0D5]'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#141917]">{s.name}</span>
                      {isLow && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-sm bg-[#8B2635] text-white">
                          Stock Bajo
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#5C6662]">
                      Actual: <strong>{s.qty} {s.unit}</strong> · Mínimo: {s.minQty} {s.unit}
                    </p>
                  </div>
                  <button
                    onClick={() => restockIngredient(s.id, 5)}
                    className="px-3 py-1.5 rounded-md bg-[#0F2A24] text-[#F6F4EF] text-[11px] font-semibold hover:bg-[#183D34] flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <PackageCheck className="w-3.5 h-3.5 text-[#C5A059]" />
                    Solicitar +5 {s.unit}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
