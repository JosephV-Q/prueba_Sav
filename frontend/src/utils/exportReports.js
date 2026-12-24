import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const FOREST = [15, 42, 36];
const FOREST_LIGHT = [24, 61, 52];
const CHAMPAGNE = [197, 160, 89];
const ALABASTER = [246, 244, 239];
const INK = [20, 25, 23];
const MUTED = [92, 102, 98];

const todayStamp = () => new Date().toISOString().slice(0, 10);

function drawBrandHeader(doc, subtitle, rightTitle, rightMeta = '') {
  const pageWidth = doc.internal.pageSize.getWidth();
  doc.setFillColor(...FOREST);
  doc.rect(0, 0, pageWidth, 30, 'F');

  doc.setFillColor(...CHAMPAGNE);
  doc.rect(0, 29, pageWidth, 1.2, 'F');

  doc.setTextColor(246, 244, 239);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('SAVORA BISTRÓ & CAVA S.A.S.', 14, 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(215, 210, 200);
  doc.text(`NIT 901.448.210-7 · ${subtitle}`, 14, 20.5);

  doc.setTextColor(...CHAMPAGNE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(rightTitle, pageWidth - 14, 13, { align: 'right' });

  if (rightMeta) {
    doc.setTextColor(246, 244, 239);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(rightMeta, pageWidth - 14, 20.5, { align: 'right' });
  }
}

function addFooterPageNumbers(doc) {
  const pageCount = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  for (let i = 1; i <= pageCount; i += 1) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(
      `Savora Suite · Documento generado el ${new Date().toLocaleString('es-CO')}`,
      14,
      pageHeight - 8
    );
    doc.text(`Página ${i} de ${pageCount}`, pageWidth - 14, pageHeight - 8, { align: 'right' });
  }
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportInvoicesCSV(invoices) {
  const headers = ['Factura', 'Orden', 'Fecha', 'Cliente', 'NIT', 'Subtotal', 'IVA', 'Total', 'Metodo', 'Estado'];
  const lines = [headers.join(',')];

  for (const inv of invoices) {
    lines.push(
      [
        inv.id,
        inv.orderId,
        inv.date,
        inv.customer,
        inv.taxId,
        Number(inv.subtotal).toFixed(2),
        Number(inv.tax).toFixed(2),
        Number(inv.total).toFixed(2),
        inv.method,
        inv.status,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  // UTF-8 BOM para compatibilidad con Excel en Windows con acentos y eñes
  const blob = new Blob(['\uFEFF' + lines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `savora_libro_facturas_${todayStamp()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportInvoicePDF(invoice, order) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  drawBrandHeader(
    doc,
    'Régimen Común · Facturación Electrónica',
    `FACTURA ${invoice.id}`,
    `Estado: ${invoice.status || 'Pagada'}`
  );

  doc.setFillColor(...ALABASTER);
  doc.roundedRect(14, 37, pageWidth - 28, 28, 2, 2, 'F');

  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text('Cliente / Razón Social', 18, 44);
  doc.text('NIT / Documento', 110, 44);
  doc.text('Fecha y Hora', 18, 56);
  doc.text('Método de Pago', 110, 56);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...INK);
  doc.text(String(invoice.customer || 'Consumidor Final'), 18, 49);
  doc.text(String(invoice.taxId || '222222222-2'), 110, 49);
  doc.text(String(invoice.date || ''), 18, 61);
  doc.text(String(invoice.method || ''), 110, 61);

  const itemRows =
    order && Array.isArray(order.items) && order.items.length > 0
      ? order.items.map((it) => [
          `${it.qty}x`,
          it.name,
          `$${Number(it.price).toFixed(2)}`,
          `$${(Number(it.qty) * Number(it.price)).toFixed(2)}`,
        ])
      : [
          [
            '1x',
            `Consumo Gastronómico · Orden ${invoice.orderId}`,
            `$${Number(invoice.subtotal).toFixed(2)}`,
            `$${Number(invoice.subtotal).toFixed(2)}`,
          ],
        ];

  autoTable(doc, {
    startY: 72,
    head: [['Cant.', 'Descripción del Consumo', 'Valor Unit.', 'Subtotal']],
    body: itemRows,
    theme: 'grid',
    headStyles: { fillColor: FOREST, textColor: [246, 244, 239], fontStyle: 'bold', fontSize: 9 },
    bodyStyles: { textColor: INK, fontSize: 9 },
    columnStyles: {
      0: { cellWidth: 18, halign: 'center' },
      2: { cellWidth: 32, halign: 'right' },
      3: { cellWidth: 32, halign: 'right' },
    },
    margin: { left: 14, right: 14 },
  });

  const finalY = (doc.lastAutoTable?.finalY || 110) + 8;
  const boxX = pageWidth - 86;

  doc.setFillColor(...ALABASTER);
  doc.roundedRect(boxX, finalY, 72, 26, 2, 2, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text('Subtotal Gravado:', boxX + 4, finalY + 7);
  doc.text('IVA (19%):', boxX + 4, finalY + 13);

  doc.setTextColor(...INK);
  doc.text(`$${Number(invoice.subtotal).toFixed(2)}`, pageWidth - 18, finalY + 7, { align: 'right' });
  doc.text(`$${Number(invoice.tax).toFixed(2)}`, pageWidth - 18, finalY + 13, { align: 'right' });

  doc.setDrawColor(...CHAMPAGNE);
  doc.line(boxX + 4, finalY + 16, pageWidth - 18, finalY + 16);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...FOREST);
  doc.text('TOTAL:', boxX + 4, finalY + 22);
  doc.text(`$${Number(invoice.total).toFixed(2)}`, pageWidth - 18, finalY + 22, { align: 'right' });

  addFooterPageNumbers(doc);
  doc.save(`savora_factura_${invoice.id}.pdf`);
}

export function exportSalesLedgerPDF({
  invoices,
  expenses = [],
  summary = null,
  includeExpenses = false,
  title = 'Libro de Ventas & Tributación',
  filePrefix = 'savora_libro_ventas',
}) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  drawBrandHeader(doc, title, 'REPORTE CONTABLE', `Emisión: ${todayStamp()}`);

  let nextY = 36;

  if (summary) {
    const cards = [
      { label: 'Ingresos Netos (Mes + Hoy)', value: `$${Number(summary.monthlyRevenueBase).toLocaleString('en-US', { minimumFractionDigits: 2 })}` },
      { label: 'IVA Recaudado Hoy (19%)', value: `$${Number(summary.liveIva).toFixed(2)}` },
      { label: 'Egresos & Proveedores', value: `$${Number(summary.totalExpenses).toLocaleString('en-US', { minimumFractionDigits: 2 })}` },
      { label: 'Utilidad Operativa Est.', value: `$${Number(summary.netMargin).toLocaleString('en-US', { minimumFractionDigits: 2 })}` },
    ];
    const pageWidth = doc.internal.pageSize.getWidth();
    const cardW = (pageWidth - 28 - 12) / 4;
    cards.forEach((c, idx) => {
      const x = 14 + idx * (cardW + 4);
      doc.setFillColor(...ALABASTER);
      doc.roundedRect(x, nextY, cardW, 17, 2, 2, 'F');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...MUTED);
      doc.text(c.label, x + 3.5, nextY + 6);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(...FOREST);
      doc.text(c.value, x + 3.5, nextY + 13);
    });
    nextY += 23;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...FOREST);
  doc.text(`Facturas Emitidas (${invoices.length})`, 14, nextY);

  autoTable(doc, {
    startY: nextY + 3,
    head: [['Factura', 'Orden', 'Fecha', 'Cliente', 'NIT', 'Base', 'IVA 19%', 'Total', 'Método', 'Estado']],
    body: invoices.map((inv) => [
      inv.id,
      inv.orderId,
      inv.date,
      inv.customer,
      inv.taxId,
      `$${Number(inv.subtotal).toFixed(2)}`,
      `$${Number(inv.tax).toFixed(2)}`,
      `$${Number(inv.total).toFixed(2)}`,
      inv.method,
      inv.status,
    ]),
    theme: 'striped',
    headStyles: { fillColor: FOREST, textColor: [246, 244, 239], fontSize: 8.5 },
    bodyStyles: { textColor: INK, fontSize: 8 },
    columnStyles: {
      5: { halign: 'right' },
      6: { halign: 'right' },
      7: { halign: 'right', fontStyle: 'bold' },
    },
    margin: { left: 14, right: 14 },
  });

  if (includeExpenses && expenses.length > 0) {
    const expY = (doc.lastAutoTable?.finalY || nextY + 30) + 10;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...FOREST);
    doc.text(`Registro de Egresos & Proveedores (${expenses.length})`, 14, expY);

    autoTable(doc, {
      startY: expY + 3,
      head: [['ID', 'Fecha', 'Concepto', 'Categoría', 'Monto (USD)', 'Estado']],
      body: expenses.map((e) => [
        e.id,
        e.date,
        e.concept,
        e.category,
        `-$${Number(e.amount).toFixed(2)}`,
        e.status,
      ]),
      theme: 'striped',
      headStyles: { fillColor: FOREST_LIGHT, textColor: [246, 244, 239], fontSize: 8.5 },
      bodyStyles: { textColor: INK, fontSize: 8 },
      columnStyles: { 4: { halign: 'right', fontStyle: 'bold' } },
      margin: { left: 14, right: 14 },
    });
  }

  addFooterPageNumbers(doc);
  doc.save(`${filePrefix}_${todayStamp()}.pdf`);
}

export function exportExpensesPDF(expenses) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  drawBrandHeader(doc, 'Relación de Egresos y Compras', 'EGRESOS', `Emisión: ${todayStamp()}`);

  const total = expenses.reduce((s, e) => s + Number(e.amount), 0);

  autoTable(doc, {
    startY: 38,
    head: [['Comprobante', 'Fecha', 'Concepto', 'Categoría', 'Monto', 'Estado']],
    body: expenses.map((e) => [
      e.id,
      e.date,
      e.concept,
      e.category,
      `$${Number(e.amount).toFixed(2)}`,
      e.status,
    ]),
    foot: [['', '', 'Total Egresos Registrados', '', `$${total.toFixed(2)}`, '']],
    theme: 'striped',
    headStyles: { fillColor: FOREST, textColor: [246, 244, 239], fontSize: 8.5 },
    footStyles: { fillColor: ALABASTER, textColor: FOREST, fontStyle: 'bold', fontSize: 9 },
    bodyStyles: { textColor: INK, fontSize: 8.5 },
    columnStyles: { 4: { halign: 'right' } },
    margin: { left: 14, right: 14 },
  });

  addFooterPageNumbers(doc);
  doc.save(`savora_egresos_${todayStamp()}.pdf`);
}

export function exportStockReportPDF(stock) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  drawBrandHeader(doc, 'Inventario & Proveedores', 'REPORTE DE STOCK', `Emisión: ${todayStamp()}`);

  autoTable(doc, {
    startY: 38,
    head: [['Insumo', 'Categoría', 'Proveedor', 'Stock Actual', 'Mínimo', 'Costo Unit.', 'Estado']],
    body: stock.map((s) => {
      const low = Number(s.qty) <= Number(s.minQty);
      return [
        s.name,
        s.category,
        s.supplier,
        `${s.qty} ${s.unit}`,
        `${s.minQty} ${s.unit}`,
        `$${Number(s.unitCost).toFixed(2)}`,
        low ? 'Crítico' : 'Óptimo',
      ];
    }),
    theme: 'striped',
    headStyles: { fillColor: FOREST, textColor: [246, 244, 239], fontSize: 8.5 },
    bodyStyles: { textColor: INK, fontSize: 8 },
    columnStyles: { 5: { halign: 'right' } },
    margin: { left: 14, right: 14 },
  });

  addFooterPageNumbers(doc);
  doc.save(`savora_inventario_${todayStamp()}.pdf`);
}

export function printInvoiceDocument(invoice, order) {
  const items =
    order && Array.isArray(order.items) && order.items.length > 0
      ? order.items
      : [{ qty: 1, name: `Consumo · Orden ${invoice.orderId}`, price: invoice.subtotal }];

  const rowsHtml = items
    .map(
      (it) => `
      <tr>
        <td style="padding:6px 4px;border-bottom:1px solid #eee;">${it.qty}x ${String(it.name).replace(/</g, '&lt;')}</td>
        <td style="padding:6px 4px;border-bottom:1px solid #eee;text-align:right;">$${(Number(it.qty) * Number(it.price)).toFixed(2)}</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
  <html lang="es">
    <head>
      <meta charset="utf-8" />
      <title>Factura ${invoice.id}</title>
      <style>
        body { font-family: system-ui, -apple-system, sans-serif; color: #141917; margin: 24px; }
        .card { max-width: 480px; margin: 0 auto; border: 1px solid #e5e0d5; border-radius: 8px; overflow: hidden; }
        .head { background: #0f2a24; color: #f6f4ef; padding: 16px 20px; }
        .head small { color: #c5a059; text-transform: uppercase; letter-spacing: 2px; font-weight: 700; display: block; }
        .body { padding: 20px; font-size: 13px; }
        .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; background: #f6f4ef; padding: 10px; border-radius: 6px; margin: 12px 0; font-size: 12px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; margin: 12px 0; }
        .totals { border-top: 1px solid #e5e0d5; padding-top: 10px; font-size: 12px; }
        .totals div { display: flex; justify-content: space-between; margin-bottom: 4px; }
        .totals .grand { font-size: 15px; font-weight: 700; color: #0f2a24; margin-top: 6px; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="head">
          <small>Factura Electrónica</small>
          <h2 style="margin:4px 0 0;">${invoice.id}</h2>
        </div>
        <div class="body">
          <strong>SAVORA BISTRÓ & CAVA S.A.S.</strong><br/>
          <span style="color:#5c6662;font-size:12px;">NIT 901.448.210-7 · Régimen Común</span>
          <div class="meta">
            <div><span style="color:#5c6662;display:block;">Cliente</span><strong>${String(invoice.customer).replace(/</g, '&lt;')}</strong></div>
            <div><span style="color:#5c6662;display:block;">NIT / Doc</span><strong>${String(invoice.taxId).replace(/</g, '&lt;')}</strong></div>
            <div><span style="color:#5c6662;display:block;">Fecha</span><strong>${String(invoice.date).replace(/</g, '&lt;')}</strong></div>
            <div><span style="color:#5c6662;display:block;">Pago</span><strong>${String(invoice.method).replace(/</g, '&lt;')}</strong></div>
          </div>
          <table>${rowsHtml}</table>
          <div class="totals">
            <div><span>Subtotal Gravado</span><span>$${Number(invoice.subtotal).toFixed(2)}</span></div>
            <div><span>IVA (19%)</span><span>$${Number(invoice.tax).toFixed(2)}</span></div>
            <div class="grand"><span>Total Facturado</span><span>$${Number(invoice.total).toFixed(2)}</span></div>
          </div>
        </div>
      </div>
    </body>
  </html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.srcdoc = html;
  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 1000);
    }
  };
  document.body.appendChild(iframe);
}
