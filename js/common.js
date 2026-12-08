const storageKeys = { invoice: "invoiceData", template: "invoiceTemplate" };

function saveInvoice(data) {
  localStorage.setItem(storageKeys.invoice, JSON.stringify(data));
}

function loadInvoice() {
  const saved = localStorage.getItem(storageKeys.invoice);
  return saved ? JSON.parse(saved) : null;
}

function clearSavedInvoice() {
  localStorage.removeItem(storageKeys.invoice);
}
function saveTemplate(name) {
  localStorage.setItem(storageKeys.template, name);
}
const templateNames = [
  "essential",
  "member-classic",
  "member-plus",
  "vip-noir",
  "vip-ivory",
];

function loadTemplate() {
  const saved = localStorage.getItem(storageKeys.template);
  return templateNames.includes(saved) ? saved : "essential";
}

function calculateItemTotal(quantity, unitPrice) {
  return Math.max(0, quantity * unitPrice);
}

function calculateSubtotal(items) {
  return items.reduce(
    (sum, item) => sum + calculateItemTotal(item.quantity, item.unitPrice),
    0,
  );
}

function calculateTax(subtotal, taxPercent) {
  return (subtotal * Math.max(0, taxPercent)) / 100;
}

function calculateDiscount(subtotal, tax, discountType, discountValue) {
  const value = Math.max(0, discountValue);
  const discount =
    discountType === "percent"
      ? (subtotal * Math.min(value, 100)) / 100
      : value;
  return Math.min(discount, subtotal + tax);
}

function calculateGrandTotal(subtotal, tax, discount) {
  return Math.max(0, subtotal + tax - discount);
}

function calculateTotals(data) {
  const subtotal = calculateSubtotal(data.items);
  const tax = calculateTax(subtotal, data.taxPercent);
  const discount = calculateDiscount(
    subtotal,
    tax,
    data.discountType,
    data.discountValue,
  );
  return {
    subtotal,
    tax,
    discount,
    grandTotal: calculateGrandTotal(subtotal, tax, discount),
  };
}

function formatMoney(amount, currency) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency }).format(
    amount,
  );
}

function formatDate(value) {
  return new Date(value + "T00:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML.replace(/"/g, "&quot;");
}

function showToast(message) {
  const toast = document.querySelector(".toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}
