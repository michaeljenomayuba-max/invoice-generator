const templateTiers = {
  "member-classic": "MEMBER",
  "member-plus": "MEMBER",
  "vip-noir": "VIP",
  "vip-ivory": "VIP",
};

function buildInvoiceHtml(data, template) {
  const totals = calculateTotals(data);
  const money = (amount) => formatMoney(amount, data.currency);
  const contact = [data.businessEmail, data.businessPhone, data.businessAddress]
    .filter(Boolean)
    .join("\n");
  const customerLines = [
    data.customerEmail,
    data.customerPhone,
    data.customerAddress,
  ]
    .filter(Boolean)
    .join("\n");

  const rows = data.items
    .map(
      (item) => `
    <div class="invoice-row">
      <div>${escapeHtml(item.description)}</div>
      <div class="invoice-cell-right">${item.quantity}</div>
      <div class="invoice-cell-right">${money(item.unitPrice)}</div>
      <div class="invoice-cell-right">${money(calculateItemTotal(item.quantity, item.unitPrice))}</div>
    </div>`,
    )
    .join("");

  const taxLine = data.taxPercent
    ? `<div class="invoice-total-line"><div>Tax (${data.taxPercent}%)</div><div>${money(totals.tax)}</div></div>`
    : "";
  const discountLine = totals.discount
    ? `<div class="invoice-total-line"><div>Discount</div><div>-${money(totals.discount)}</div></div>`
    : "";
  const logo = data.logo
    ? `<img class="invoice-logo" src="${data.logo}" alt="">`
    : "";
  const tier = templateTiers[template]
    ? `<div class="invoice-tier">${templateTiers[template]}</div>`
    : "";
  const notes = data.notes
    ? `<div class="invoice-notes">${escapeHtml(data.notes)}</div>`
    : "";

  return `
    <div class="invoice template-${template}">
      <div class="invoice-header">
        <div class="invoice-brand">${logo}<div>
          <div class="invoice-business-name">${escapeHtml(data.businessName)}</div>
          <div class="invoice-muted">${escapeHtml(contact)}</div>
        </div></div>
        <div class="invoice-title-block">
          <div class="invoice-title">INVOICE</div>
          <div class="invoice-number">${escapeHtml(data.invoiceNumber)}</div>
          ${tier}
        </div>
      </div>
      <div class="invoice-meta">
        <div><div class="invoice-label">Billed to</div><div class="invoice-strong">${escapeHtml(data.customerName)}</div><div class="invoice-muted">${escapeHtml(customerLines)}</div></div>
        <div><div class="invoice-label">Issue date</div><div>${formatDate(data.issueDate)}</div></div>
        <div><div class="invoice-label">Due date</div><div>${formatDate(data.dueDate)}</div></div>
      </div>
      <div class="invoice-items">
        <div class="invoice-row invoice-row-head">
          <div>Description</div><div class="invoice-cell-right">Qty</div><div class="invoice-cell-right">Unit price</div><div class="invoice-cell-right">Total</div>
        </div>
        ${rows}
      </div>
      <div class="invoice-totals">
        <div class="invoice-total-line"><div>Subtotal</div><div>${money(totals.subtotal)}</div></div>
        ${taxLine}${discountLine}
        <div class="invoice-total-line invoice-total-final"><div>Total</div><div>${money(totals.grandTotal)}</div></div>
      </div>
      ${notes}
    </div>`;
}
