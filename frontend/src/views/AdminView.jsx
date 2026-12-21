import React, { useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Boxes,
  DollarSign,
  Eye,
  FileText,
  PackagePlus,
  Plus,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { WEEKLY_SALES } from '../data/mockData';

const ADMIN_TABS = [
  { id: 'dashboard', label: 'Dashboard de Ventas', icon: BarChart3 },
  { id: 'stock', label: 'Stock & Proveedores', icon: Boxes },
  { id: 'employees', label: 'Empleados & Turnos', icon: Users },
  { id: 'billing', label: 'Facturación', icon: FileText },
];

export function AdminView() {
  const {
    orders,
    stock,
    employees,
    invoices,
    menu,
    restockIngredient,
    toggleEmployeeStatus,
    addEmployee,
    setPreviewInvoice,
  } = useRestaurant();

  const [tab, setTab] = useState('dashboard');
  const [showNewEmp, setShowNewEmp] = useState(false);
  const [empName, setEmpName] = useState('');
  const [empRole, setEmpRole] = useState('Mesero');
  const [empArea] = useState('Salón Principal');
  const [empSalary, setEmpSalary] = useState(950);

  const totalBilledToday = invoices.reduce((s, inv) => s + inv.total, 0);
  const avgTicket = invoices.length ? totalBilledToday / invoices.length : 0;
  const lowStockCount = stock.filter((s) => s.qty <= s.minQty).length;
  const activeEmployees = employees.filter((e) => e.status !== 'descanso').length;

  const maxWeekly = Math.max(...WEEKLY_SALES.map((d) => d.salon + d.web));

  const handleCreateEmployee = async (e) => {
    e.preventDefault();
    if (!empName.trim()) return;
    await addEmployee({
      name: empName,
      role: empRole,
      area: empArea,
      shift: 'Turno Tarde (14:00 - 22:00)',
      status: 'activo',
      salary: Number(empSalary),
    });
    setEmpName('');
    setShowNewEmp(false);
  };

  return (
    <div className="space-y-6">
      {/* Sub-Navigation Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2.5 rounded-lg border border-[#E5E0D5] shadow-xs">
        <div className="flex flex-wrap gap-1.5">
          {ADMIN_TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-2 rounded-md text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
                  active
                    ? 'bg-[#0F2A24] text-[#F6F4EF] shadow-xs'
                    : 'text-[#5C6662] hover:bg-[#F6F4EF] hover:text-[#141917]'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-[#C5A059]' : ''}`} />
                {t.label}
              </button>
            );
          })}
        </div>
        <span className="text-[11px] font-semibold text-[#5C6662] px-3">
          Gerencia Operativa · Savora
        </span>
      </div>

      {/* TAB 1: SALES DASHBOARD */}
      {tab === 'dashboard' && (
        <div className="space-y-6">
          {/* KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg border border-[#E5E0D5] p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#5C6662]">
                <span>Facturado Hoy</span>
                <DollarSign className="w-4 h-4 text-[#2D6A4F]" />
              </div>
              <p className="font-display text-3xl font-bold text-[#0F2A24]">
                ${totalBilledToday.toFixed(2)}
              </p>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2D6A4F]">
                <TrendingUp className="w-3.5 h-3.5" /> +14.2% vs semana pasada
              </span>
            </div>

            <div className="bg-white rounded-lg border border-[#E5E0D5] p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#5C6662]">
                <span>Ticket Promedio</span>
                <BarChart3 className="w-4 h-4 text-[#C5A059]" />
              </div>
              <p className="font-display text-3xl font-bold text-[#0F2A24]">
                ${avgTicket.toFixed(2)}
              </p>
              <span className="text-[11px] text-[#5C6662]">
                Basado en {invoices.length} facturas emitidas
              </span>
            </div>

            <div className="bg-white rounded-lg border border-[#E5E0D5] p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#5C6662]">
                <span>Alertas de Stock</span>
                <AlertCircle className="w-4 h-4 text-[#8B2635]" />
              </div>
              <p className="font-display text-3xl font-bold text-[#8B2635]">
                {lowStockCount}
              </p>
              <button
                onClick={() => setTab('stock')}
                className="text-[11px] font-semibold text-[#0F2A24] underline cursor-pointer"
              >
                Revisar inventario ahora →
              </button>
            </div>

            <div className="bg-white rounded-lg border border-[#E5E0D5] p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#5C6662]">
                <span>Equipo en Turno</span>
                <Users className="w-4 h-4 text-[#183D34]" />
              </div>
              <p className="font-display text-3xl font-bold text-[#0F2A24]">
                {activeEmployees} / {employees.length}
              </p>
              <span className="text-[11px] text-[#5C6662]">
                {orders.filter((o) => o.status !== 'pagado').length} órdenes activas en curso
              </span>
            </div>
          </div>

          {/* Charts & Top Dishes */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Stacked Bar Chart */}
            <div className="lg:col-span-7 bg-white rounded-lg border border-[#E5E0D5] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-base text-[#0F2A24]">
                    Rendimiento Semanal por Canal
                  </h3>
                  <p className="text-xs text-[#5C6662]">Ingresos en USD (Salón vs Compras Web)</p>
                </div>
                <div className="flex items-center gap-4 text-[11px] font-semibold">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-[#0F2A24]" /> Salón
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-[#C5A059]" /> Web / Domicilio
                  </span>
                </div>
              </div>

              <div className="h-56 flex items-end justify-between gap-3 pt-4 border-b border-[#E5E0D5] pb-2">
                {WEEKLY_SALES.map((d) => {
                  const salonPct = (d.salon / maxWeekly) * 100;
                  const webPct = (d.web / maxWeekly) * 100;
                  const totalDay = d.salon + d.web;
                  return (
                    <div key={d.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                      <span className="text-[10px] font-bold text-[#0F2A24] opacity-0 group-hover:opacity-100 transition">
                        ${totalDay}
                      </span>
                      <div className="w-full max-w-[42px] flex flex-col-reverse rounded-t-md overflow-hidden bg-[#F6F4EF] h-full justify-start">
                        <div
                          style={{ height: `${salonPct}%` }}
                          className="w-full bg-[#0F2A24] transition-all"
                          title={`Salón: $${d.salon}`}
                        />
                        <div
                          style={{ height: `${webPct}%` }}
                          className="w-full bg-[#C5A059] transition-all"
                          title={`Web: $${d.web}`}
                        />
                      </div>
                      <span className="text-xs font-semibold text-[#5C6662]">{d.day}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top Performing Menu Items */}
            <div className="lg:col-span-5 bg-white rounded-lg border border-[#E5E0D5] p-5 space-y-4">
              <div>
                <h3 className="font-bold text-base text-[#0F2A24]">Platos Estrella del Mes</h3>
                <p className="text-xs text-[#5C6662]">Participación en ventas y margen</p>
              </div>
              <div className="space-y-3">
                {[
                  { item: menu[3], sold: 142, pct: 88 },
                  { item: menu[2], sold: 126, pct: 76 },
                  { item: menu[0], sold: 98, pct: 60 },
                  { item: menu[8], sold: 91, pct: 54 },
                ]
                  .filter((entry) => Boolean(entry.item))
                  .map(({ item, sold, pct }) => (
                    <div key={item.id} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-[#141917]">{item.name}</span>
                        <span className="font-bold text-[#0F2A24]">{sold} uds</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F6F4EF] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#183D34]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: STOCK & PROVEEDORES */}
      {tab === 'stock' && (
        <div className="bg-white rounded-lg border border-[#E5E0D5] p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-2xl font-bold text-[#0F2A24]">
                Control de Stock & Reposición
              </h3>
              <p className="text-xs text-[#5C6662]">
                Al reponer stock se genera automáticamente la orden de compra en el módulo del Contador.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E0D5] text-[#5C6662] uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-2">Insumo</th>
                  <th className="py-3 px-2">Categoría</th>
                  <th className="py-3 px-2">Proveedor</th>
                  <th className="py-3 px-2">Nivel Actual</th>
                  <th className="py-3 px-2">Costo Unit.</th>
                  <th className="py-3 px-2 text-right">Reponer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE3]">
                {stock.map((s) => {
                  const isLow = s.qty <= s.minQty;
                  const pct = Math.min(100, Math.round((s.qty / (s.minQty * 2)) * 100));
                  return (
                    <tr key={s.id} className="hover:bg-[#F6F4EF]/50">
                      <td className="py-3 px-2 font-semibold text-[#141917]">
                        {s.name}
                        {isLow && (
                          <span className="ml-2 text-[10px] font-bold px-2 py-0.5 rounded-sm bg-[#8B2635]/15 text-[#8B2635]">
                            Crítico
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-2 text-[#5C6662]">{s.category}</td>
                      <td className="py-3 px-2 text-[#5C6662]">{s.supplier}</td>
                      <td className="py-3 px-2 w-48">
                        <div className="flex justify-between mb-1">
                          <span className="font-bold text-[#0F2A24]">
                            {s.qty} {s.unit}
                          </span>
                          <span className="text-[10px] text-[#5C6662]">Mín: {s.minQty}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#F6F4EF] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              isLow ? 'bg-[#8B2635]' : 'bg-[#2D6A4F]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-2 font-medium">${s.unitCost.toFixed(2)}</td>
                      <td className="py-3 px-2 text-right">
                        <button
                          onClick={() => restockIngredient(s.id, 10)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#0F2A24] text-[#F6F4EF] font-semibold hover:bg-[#183D34] cursor-pointer"
                        >
                          <PackagePlus className="w-3.5 h-3.5 text-[#C5A059]" />
                          +10 {s.unit}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ADMINISTRACIÓN DE EMPLEADOS */}
      {tab === 'employees' && (
        <div className="space-y-4">
          <div className="bg-white rounded-lg border border-[#E5E0D5] p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-2xl font-bold text-[#0F2A24]">
                Administración de Personal & Turnos
              </h3>
              <p className="text-xs text-[#5C6662]">
                Haz clic en el estado de un colaborador para rotar entre Activo, Descanso y Turno Extra.
              </p>
            </div>
            <button
              onClick={() => setShowNewEmp(!showNewEmp)}
              className="px-4 py-2 rounded-md bg-[#0F2A24] text-[#F6F4EF] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#183D34] cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-[#C5A059]" />
              Nuevo Colaborador
            </button>
          </div>

          {showNewEmp && (
            <form
              onSubmit={handleCreateEmployee}
              className="bg-white rounded-lg border border-[#C5A059] p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
            >
              <div>
                <label className="text-[11px] font-semibold text-[#5C6662] block mb-1">
                  Nombre Completo
                </label>
                <input
                  type="text"
                  required
                  value={empName}
                  onChange={(e) => setEmpName(e.target.value)}
                  placeholder="Ej. Andrés Silva"
                  className="w-full px-3 py-2 text-xs rounded-md bg-[#F6F4EF] border border-[#E5E0D5]"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#5C6662] block mb-1">Rol</label>
                <select
                  value={empRole}
                  onChange={(e) => setEmpRole(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-md bg-[#F6F4EF] border border-[#E5E0D5]"
                >
                  <option>Mesero</option>
                  <option>Jefe de Cocina</option>
                  <option>Cocinero</option>
                  <option>Administrativo</option>
                  <option>Contador</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#5C6662] block mb-1">
                  Salario Base (USD)
                </label>
                <input
                  type="number"
                  value={empSalary}
                  onChange={(e) => setEmpSalary(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-md bg-[#F6F4EF] border border-[#E5E0D5]"
                />
              </div>
              <button
                type="submit"
                className="py-2 px-4 rounded-md bg-[#2D6A4F] text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Guardar
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {employees.map((e) => {
              const statusStyle =
                e.status === 'activo'
                  ? 'bg-[#2D6A4F]/15 text-[#2D6A4F]'
                  : e.status === 'turno_extra'
                  ? 'bg-[#C5A059]/25 text-[#6e541e]'
                  : 'bg-[#F6F4EF] text-[#5C6662]';
              return (
                <div
                  key={e.id}
                  className="bg-white rounded-lg border border-[#E5E0D5] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#0F2A24] text-[#C5A059] font-bold text-xs flex items-center justify-center">
                        {e.name
                          .split(' ')
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join('')}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-[#141917]">{e.name}</h4>
                        <p className="text-[11px] font-semibold text-[#183D34]">{e.role}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleEmployeeStatus(e.id)}
                      className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-sm cursor-pointer ${statusStyle}`}
                    >
                      {e.status.replace('_', ' ')}
                    </button>
                  </div>

                  <div className="text-xs text-[#5C6662] space-y-1 bg-[#F6F4EF]/70 p-3 rounded-md">
                    <p>
                      Área: <strong className="text-[#141917]">{e.area}</strong>
                    </p>
                    <p>
                      Horario: <strong className="text-[#141917]">{e.shift}</strong>
                    </p>
                    <div className="flex justify-between pt-1 border-t border-[#E5E0D5]">
                      <span>Nómina: ${e.salary}/mes</span>
                      <span className="text-[#C5A059] font-bold">★ {e.rating.toFixed(1)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: FACTURACIÓN */}
      {tab === 'billing' && (
        <div className="bg-white rounded-lg border border-[#E5E0D5] p-5 shadow-xs space-y-4">
          <div>
            <h3 className="font-display text-2xl font-bold text-[#0F2A24]">
              Historial de Facturación Electrónica
            </h3>
            <p className="text-xs text-[#5C6662]">
              Comprobantes emitidos desde Compras Web y Punto de Venta Salón.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E0D5] text-[#5C6662] uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-2">Factura</th>
                  <th className="py-3 px-2">Cliente</th>
                  <th className="py-3 px-2">Fecha</th>
                  <th className="py-3 px-2">Método</th>
                  <th className="py-3 px-2">Total</th>
                  <th className="py-3 px-2 text-right">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE3]">
                {invoices.map((inv) => {
                  const ord = orders.find((o) => o.id === inv.orderId);
                  return (
                    <tr key={inv.id} className="hover:bg-[#F6F4EF]/50">
                      <td className="py-3 px-2 font-mono font-bold text-[#0F2A24]">{inv.id}</td>
                      <td className="py-3 px-2 font-medium">{inv.customer}</td>
                      <td className="py-3 px-2 text-[#5C6662]">{inv.date}</td>
                      <td className="py-3 px-2">{inv.method}</td>
                      <td className="py-3 px-2 font-bold text-[#0F2A24]">
                        ${inv.total.toFixed(2)}
                      </td>
                      <td className="py-3 px-2 text-right">
                        <button
                          onClick={() => setPreviewInvoice({ invoice: inv, order: ord })}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F6F4EF] hover:bg-[#0F2A24] hover:text-white transition font-semibold cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> Ver
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
