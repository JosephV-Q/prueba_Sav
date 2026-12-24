import React, { useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  Download,
  Eye,
  FileDown,
  FileSpreadsheet,
  FileText,
  Landmark,
  Plus,
  ReceiptText,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import {
  exportExpensesPDF,
  exportInvoicePDF,
  exportInvoicesCSV,
  exportSalesLedgerPDF,
} from '../utils/exportReports';

export function AccountantView() {
  const {
    invoices,
    expenses,
    orders,
    employees,
    markExpensePaid,
    addManualExpense,
    setPreviewInvoice,
    notify,
  } = useRestaurant();

  const [concept, setConcept] = useState('');
  const [category, setCategory] = useState('Operación');
  const [amount, setAmount] = useState('');

  const liveIncome = invoices.reduce((s, i) => s + i.subtotal, 0);
  const liveIva = invoices.reduce((s, i) => s + i.tax, 0);
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const monthlyRevenueBase = 24800 + liveIncome;
  const monthlyPayroll = employees.reduce((s, e) => s + e.salary, 0);
  const netMargin = monthlyRevenueBase - totalExpenses - monthlyPayroll * 0.5;

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!concept.trim() || !amount) return;
    await addManualExpense({
      concept,
      category,
      amount: Number(amount),
      status: 'Pendiente',
    });
    setConcept('');
    setAmount('');
  };

  const handleExportCSV = () => {
    exportInvoicesCSV(invoices);
    notify('Libro Fiscal Exportado', 'Archivo CSV descargado correctamente', 'emerald');
  };

  const handleExportLedgerPDF = () => {
    exportSalesLedgerPDF({
      invoices,
      expenses,
      includeExpenses: true,
      summary: { monthlyRevenueBase, liveIva, totalExpenses, netMargin },
      title: 'Libro Diario, Impuestos & Facturas',
      filePrefix: 'savora_libro_contable',
    });
    notify('Libro Contable en PDF', 'Reporte completo descargado en PDF', 'emerald');
  };

  const handleExportExpensesPDF = () => {
    exportExpensesPDF(expenses);
    notify('Egresos Exportados', 'Reporte de egresos descargado en PDF', 'emerald');
  };

  return (
    <div className="space-y-6">
      {/* Financial Header */}
      <div className="bg-[#0F2A24] text-[#F6F4EF] rounded-lg p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-[#183D34]">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-[#183D34] border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059]">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C5A059] font-bold">
              Contabilidad & Tributación
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-semibold">
              Libro Diario, Impuestos & Facturas
            </h2>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 self-start md:self-auto">
          <button
            onClick={handleExportLedgerPDF}
            className="px-4 py-2.5 rounded-md bg-[#C5A059] text-[#0F2A24] text-xs font-bold flex items-center gap-2 hover:bg-[#d6b36f] transition cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            Exportar Libro (PDF)
          </button>
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-md bg-[#183D34] border border-[#C5A059]/40 text-[#F6F4EF] text-xs font-bold flex items-center gap-2 hover:bg-[#215145] transition cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#C5A059]" />
            Exportar Ventas (CSV)
          </button>
        </div>
      </div>

      {/* Accounting KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-[#E5E0D5] p-5">
          <span className="text-xs text-[#5C6662]">Ingresos Netos (Mes + Hoy)</span>
          <p className="font-display text-3xl font-bold text-[#0F2A24] mt-1">
            ${monthlyRevenueBase.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
          <span className="text-[11px] text-[#2D6A4F] font-semibold">Base gravable acumulada</span>
        </div>

        <div className="bg-white rounded-lg border border-[#E5E0D5] p-5">
          <span className="text-xs text-[#5C6662]">IVA Recaudado Hoy (19%)</span>
          <p className="font-display text-3xl font-bold text-[#183D34] mt-1">
            ${liveIva.toFixed(2)}
          </p>
          <span className="text-[11px] text-[#5C6662]">Provisión fiscal por declarar</span>
        </div>

        <div className="bg-white rounded-lg border border-[#E5E0D5] p-5">
          <span className="text-xs text-[#5C6662]">Egresos & Proveedores</span>
          <p className="font-display text-3xl font-bold text-[#8B2635] mt-1">
            ${totalExpenses.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
          <span className="text-[11px] text-[#5C6662]">
            {expenses.filter((e) => e.status === 'Pendiente').length} cuentas por pagar
          </span>
        </div>

        <div className="bg-white rounded-lg border border-[#E5E0D5] p-5">
          <span className="text-xs text-[#5C6662]">Utilidad Operativa Est.</span>
          <p className="font-display text-3xl font-bold text-[#2D6A4F] mt-1">
            ${netMargin.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
          <span className="text-[11px] text-[#5C6662]">Margen neto saludable</span>
        </div>
      </div>

      {/* Main Split: Expenses Ledger & Tax Invoices */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Libro de Egresos & Cuentas por Pagar */}
        <div className="xl:col-span-7 bg-white rounded-lg border border-[#E5E0D5] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-base text-[#0F2A24] flex items-center gap-2">
                <Landmark className="w-4 h-4 text-[#C5A059]" />
                Registro de Egresos & Compras a Proveedores
              </h3>
              <p className="text-xs text-[#5C6662]">
                Incluye reposiciones de stock realizadas por Gerencia/Cocina.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportExpensesPDF}
              className="px-3 py-1.5 rounded-md bg-[#F6F4EF] border border-[#E5E0D5] hover:border-[#0F2A24] text-[11px] font-semibold text-[#0F2A24] flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5 text-[#8B2635]" />
              PDF Egresos
            </button>
          </div>

          {/* Quick Manual Expense Form */}
          <form
            onSubmit={handleAddExpense}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2 bg-[#F6F4EF] p-3 rounded-md"
          >
            <input
              type="text"
              value={concept}
              onChange={(e) => setConcept(e.target.value)}
              placeholder="Nuevo gasto o factura proveedor..."
              className="sm:col-span-5 px-3 py-2 text-xs rounded-md bg-white border border-[#E5E0D5]"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="sm:col-span-3 px-2 py-2 text-xs rounded-md bg-white border border-[#E5E0D5]"
            >
              <option>Materia Prima</option>
              <option>Bebidas & Bodega</option>
              <option>Operación</option>
              <option>Nómina</option>
            </select>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="USD"
              className="sm:col-span-2 px-3 py-2 text-xs rounded-md bg-white border border-[#E5E0D5]"
            />
            <button
              type="submit"
              className="sm:col-span-2 py-2 rounded-md bg-[#0F2A24] text-[#F6F4EF] text-xs font-bold flex items-center justify-center gap-1 hover:bg-[#183D34] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Registrar
            </button>
          </form>

          <div className="divide-y divide-[#F0ECE3]">
            {expenses.map((exp) => (
              <div
                key={exp.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#0F2A24]">{exp.id}</span>
                    <span className="px-2 py-0.5 rounded-sm bg-[#F6F4EF] text-[10px] font-semibold text-[#5C6662]">
                      {exp.category}
                    </span>
                    <span className="text-[11px] text-[#5C6662]">{exp.date}</span>
                  </div>
                  <p className="font-medium text-[#141917] mt-0.5">{exp.concept}</p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-bold text-sm text-[#8B2635]">
                    -${exp.amount.toFixed(2)}
                  </span>
                  {exp.status === 'Pendiente' ? (
                    <button
                      onClick={() => markExpensePaid(exp.id)}
                      className="px-3 py-1.5 rounded-md bg-[#2D6A4F] text-white font-semibold hover:opacity-90 cursor-pointer"
                    >
                      Conciliar Pago
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2D6A4F]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Pagado
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Tributación & Facturas Emitidas */}
        <div className="xl:col-span-5 bg-white rounded-lg border border-[#E5E0D5] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-[#0F2A24] flex items-center gap-2">
                <ReceiptText className="w-4 h-4 text-[#C5A059]" />
                Facturación & Detalle Tributario
              </h3>
              <p className="text-xs text-[#5C6662]">Desglose de base gravable e IVA (19%)</p>
            </div>
            <FileSpreadsheet className="w-5 h-5 text-[#183D34]" />
          </div>

          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {invoices.map((inv) => {
              const ord = orders.find((o) => o.id === inv.orderId);
              return (
                <div
                  key={inv.id}
                  className="p-3.5 rounded-md bg-[#F6F4EF]/70 border border-[#E5E0D5] space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-[#0F2A24]">{inv.id}</span>
                    <span className="text-[11px] text-[#5C6662]">{inv.method}</span>
                  </div>
                  <div className="flex flex-wrap justify-between gap-1">
                    <span className="font-medium text-[#141917]">{inv.customer}</span>
                    <span className="text-[#5C6662]">NIT: {inv.taxId}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E5E0D5] text-[11px]">
                    <div>
                      <span className="text-[#5C6662] block">Base</span>
                      <strong>${inv.subtotal.toFixed(2)}</strong>
                    </div>
                    <div>
                      <span className="text-[#5C6662] block">IVA 19%</span>
                      <strong>${inv.tax.toFixed(2)}</strong>
                    </div>
                    <div className="text-right">
                      <span className="text-[#5C6662] block">Total</span>
                      <strong className="text-[#0F2A24]">${inv.total.toFixed(2)}</strong>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPreviewInvoice({ invoice: inv, order: ord })}
                      className="flex-1 py-1.5 rounded-md bg-white border border-[#E5E0D5] hover:border-[#0F2A24] text-[11px] font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Inspeccionar
                    </button>
                    <button
                      onClick={() => {
                        exportInvoicePDF(inv, ord);
                        notify('Factura PDF descargada', inv.id, 'emerald');
                      }}
                      className="px-3 py-1.5 rounded-md bg-[#0F2A24] text-[#F6F4EF] hover:bg-[#183D34] text-[11px] font-semibold flex items-center justify-center gap-1 transition cursor-pointer"
                    >
                      <FileDown className="w-3.5 h-3.5 text-[#C5A059]" /> PDF
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
