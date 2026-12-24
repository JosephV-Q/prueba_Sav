import React from 'react';
import { CheckCircle2, Download, Printer, X } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { exportInvoicePDF, printInvoiceDocument } from '../utils/exportReports';

export function InvoiceModal() {
  const { previewInvoice, setPreviewInvoice, notify } = useRestaurant();

  if (!previewInvoice) return null;

  const { invoice, order } = previewInvoice;

  return (
    <div className="fixed inset-0 z-50 bg-[#0F2A24]/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-[#E5E0D5] rounded-lg shadow-2xl max-w-md w-full overflow-hidden">
        <div className="bg-[#0F2A24] text-[#F6F4EF] px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold">
              Factura Electrónica
            </p>
            <h3 className="font-display text-2xl font-semibold">{invoice.id}</h3>
          </div>
          <button
            onClick={() => setPreviewInvoice(null)}
            className="p-1.5 rounded-md hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm">
          <div className="flex items-center justify-between border-b border-dashed border-[#E5E0D5] pb-3">
            <div>
              <p className="font-bold text-[#0F2A24]">SAVORA BISTRÓ & CAVA S.A.S.</p>
              <p className="text-xs text-[#5C6662]">NIT 901.448.210-7 · Régimen Común</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-sm bg-[#2D6A4F]/10 text-[#2D6A4F]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {invoice.status}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs bg-[#F6F4EF] p-3 rounded-md">
            <div>
              <span className="text-[#5C6662] block">Cliente</span>
              <span className="font-semibold text-[#141917]">{invoice.customer}</span>
            </div>
            <div>
              <span className="text-[#5C6662] block">NIT / Documento</span>
              <span className="font-semibold text-[#141917]">{invoice.taxId}</span>
            </div>
            <div>
              <span className="text-[#5C6662] block">Fecha & Hora</span>
              <span className="font-semibold text-[#141917]">{invoice.date}</span>
            </div>
            <div>
              <span className="text-[#5C6662] block">Método de Pago</span>
              <span className="font-semibold text-[#141917]">{invoice.method}</span>
            </div>
          </div>

          {order && (
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-wider font-semibold text-[#5C6662]">
                Detalle de Consumo ({order.id})
              </p>
              <div className="divide-y divide-[#F0ECE3] max-h-44 overflow-y-auto pr-1">
                {order.items.map((it, idx) => (
                  <div key={idx} className="py-1.5 flex justify-between text-xs">
                    <span>
                      <strong className="text-[#0F2A24]">{it.qty}x</strong> {it.name}
                    </span>
                    <span className="font-medium">${(it.qty * it.price).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="border-t border-[#E5E0D5] pt-3 space-y-1 text-xs">
            <div className="flex justify-between text-[#5C6662]">
              <span>Subtotal Gravado</span>
              <span>${invoice.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[#5C6662]">
              <span>IVA (19%)</span>
              <span>${invoice.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-[#0F2A24] pt-1">
              <span>Total Facturado</span>
              <span>${invoice.total.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              onClick={() => {
                exportInvoicePDF(invoice, order);
                notify('Factura descargada en PDF', `savora_factura_${invoice.id}.pdf`, 'emerald');
              }}
              className="flex-1 py-2.5 px-3 rounded-md bg-[#0F2A24] text-[#F6F4EF] font-semibold text-xs flex items-center justify-center gap-2 hover:bg-[#183D34] transition cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#C5A059]" />
              Descargar PDF
            </button>
            <button
              onClick={() => {
                printInvoiceDocument(invoice, order);
                notify('Vista de impresión preparada', invoice.id, 'emerald');
              }}
              className="px-3.5 py-2.5 rounded-md bg-[#F6F4EF] border border-[#E5E0D5] text-[#0F2A24] font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-[#EAE5DA] transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Imprimir
            </button>
            <button
              onClick={() => setPreviewInvoice(null)}
              className="px-3.5 py-2.5 rounded-md border border-[#E5E0D5] text-xs font-semibold hover:bg-[#F6F4EF] transition cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
