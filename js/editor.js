let logoData = "";

function addInvoiceItem(
  item = { description: "", quantity: 1, unitPrice: "" },
) {
  const row = document.createElement("div");
  row.className = "item-row";
  row.innerHTML = `
    <div class="cell-description"><div class="cell-label">Description</div><input class="input item-description" placeholder="Item or service" value="${escapeHtml(item.description)}"></div>
    <div><div class="cell-label">Qty</div><input class="input item-quantity" type="number" min="0" step="any" value="${item.quantity}"></div>
    <div><div class="cell-label">Unit price</div><input class="input item-price" type="number" min="0" step="any" value="${item.unitPrice}"></div>
    <div><div class="cell-label">Total</div><div class="item-total"></div></div>
    <div><div class="remove-button" role="button" tabindex="0">×</div></div>`;
  document.querySelector(".items-list").appendChild(row);
  updateSummary();
}

function handleAddItem() {
  addInvoiceItem();
  showToast("Item added");
  const rows = document.querySelectorAll(".item-row");
  rows[rows.length - 1].querySelector(".item-description").focus();
}

function removeInvoiceItem(row) {
  row.remove();
  updateSummary();
  saveDraft();
  showToast("Item removed");
}

function updateItemRow(row) {
  const quantity = Number(row.querySelector(".item-quantity").value) || 0;
  const price = Number(row.querySelector(".item-price").value) || 0;
  const currency = document.querySelector('[data-field="currency"]').value;
  row.querySelector(".item-total").textContent = formatMoney(
    calculateItemTotal(quantity, price),
    currency,
  );
}

function updateSummary() {
  document.querySelectorAll(".item-row").forEach(updateItemRow);
  const data = collectInvoiceData();
  const totals = calculateTotals(data);
  document.querySelector(".summary-subtotal").textContent = formatMoney(
    totals.subtotal,
    data.currency,
  );
  document.querySelector(".summary-tax").textContent = formatMoney(
    totals.tax,
    data.currency,
  );
  document.querySelector(".summary-discount").textContent =
    "-" + formatMoney(totals.discount, data.currency);
  document.querySelector(".summary-grand-total").textContent = formatMoney(
    totals.grandTotal,
    data.currency,
  );
}

function collectInvoiceData() {
  const data = {};
  document.querySelectorAll("[data-field]").forEach((field) => {
    data[field.dataset.field] = field.value.trim();
  });
  data.taxPercent = Number(data.taxPercent) || 0;
  data.discountValue = Number(data.discountValue) || 0;
  data.logo = logoData;
  data.items = [...document.querySelectorAll(".item-row")].map((row) => ({
    description: row.querySelector(".item-description").value.trim(),
    quantity: Number(row.querySelector(".item-quantity").value) || 0,
    unitPrice: Number(row.querySelector(".item-price").value) || 0,
  }));
  return data;
}

function fillEditor(data) {
  document.querySelectorAll("[data-field]").forEach((field) => {
    if (data[field.dataset.field] !== undefined)
      field.value = data[field.dataset.field];
  });
  logoData = data.logo || "";
  showLogoNote();
  document.querySelector(".items-list").innerHTML = "";
  data.items.forEach((item) => addInvoiceItem(item));
  updateSummary();
}

function showLogoNote() {
  document.querySelector(".logo-note").textContent = logoData
    ? "Logo added"
    : "";
}

function generateInvoiceNumber() {
  return `INV-${new Date().getFullYear()}-${Math.floor(Math.random() * 900) + 100}`;
}

function setDefaults() {
  const today = new Date();
  const due = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
  document.querySelector('[data-field="invoiceNumber"]').value =
    generateInvoiceNumber();
  document.querySelector('[data-field="issueDate"]').value = today
    .toISOString()
    .slice(0, 10);
  document.querySelector('[data-field="dueDate"]').value = due
    .toISOString()
    .slice(0, 10);
  document.querySelector('[data-field="currency"]').value = "NGN";
  document.querySelector('[data-field="businessName"]').value = "";
}

function saveDraft() {
  saveInvoice(collectInvoiceData());
}

function clearInvoice() {
  clearSavedInvoice();
  document.querySelectorAll("[data-field]").forEach((field) => {
    field.value = "";
  });
  document.querySelector(".logo-input").value = "";
  document.querySelector(".items-list").innerHTML = "";
  logoData = "";
  showLogoNote();
  setDefaults();
  document.querySelector('[data-field="discountType"]').value = "amount";
  addInvoiceItem();
  showErrors([]);
  showToast("Invoice cleared");
}

function validateInvoice(data) {
  const errors = [];
  const required = [
    ["businessName", "Enter your business name."],
    ["businessEmail", "Enter a valid business email."],
    ["customerName", "Enter the customer's full name."],
    ["customerEmail", "Enter a valid customer email."],
    ["invoiceNumber", "Enter an invoice number."],
    ["issueDate", "Pick an issue date."],
    ["dueDate", "Pick a payment due date."],
  ];

  document
    .querySelectorAll(".invalid")
    .forEach((el) => el.classList.remove("invalid"));

  required.forEach(([field, message]) => {
    const isEmail = field.toLowerCase().includes("email");
    if (!data[field] || (isEmail && !data[field].includes("@")))
      errors.push({ field, message });
  });

  if (data.issueDate && data.dueDate && data.dueDate < data.issueDate) {
    errors.push({
      field: "dueDate",
      message: "Due date cannot be before the issue date.",
    });
  }
  if (data.items.length === 0) {
    errors.push({ field: null, message: "Add at least one item." });
  } else if (
    data.items.some((item) => !item.description || item.quantity <= 0)
  ) {
    errors.push({
      field: null,
      message: "Every item needs a description and a quantity above 0.",
    });
  }

  showErrors(errors);
  return errors.length === 0;
}

function showErrors(errors) {
  const box = document.querySelector(".error-box");
  box.classList.toggle("show", errors.length > 0);
  box.innerHTML = errors.map((error) => `<div>${error.message}</div>`).join("");
  errors.forEach((error) => {
    if (error.field)
      document
        .querySelector(`[data-field="${error.field}"]`)
        .classList.add("invalid");
  });
  if (errors.length > 0)
    box.scrollIntoView({ behavior: "smooth", block: "center" });
}

function goToTemplates() {
  const data = collectInvoiceData();
  if (!validateInvoice(data)) return;
  saveInvoice(data);
  window.location.href = "templates.html";
}

function handleLogoUpload(input) {
  const file = input.files[0];
  if (!file) {
    logoData = "";
    showLogoNote();
    saveDraft();
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    logoData = reader.result;
    showLogoNote();
    saveDraft();
  };
  reader.readAsDataURL(file);
}

document
  .querySelector(".add-item-button")
  .addEventListener("click", handleAddItem);
document
  .querySelector(".continue-button")
  .addEventListener("click", goToTemplates);
document.querySelector(".clear-button").addEventListener("click", clearInvoice);
document
  .querySelector(".logo-input")
  .addEventListener("change", (event) => handleLogoUpload(event.target));

document.querySelector(".items-list").addEventListener("click", (event) => {
  const button = event.target.closest(".remove-button");
  if (button) removeInvoiceItem(button.closest(".item-row"));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && event.target.classList.contains("remove-button"))
    event.target.click();
});

document.addEventListener("input", (event) => {
  event.target.classList.remove("invalid");
  updateSummary();
  saveDraft();
});

function init() {
  setDefaults();
  const saved = loadInvoice();
  if (saved) fillEditor(saved);
  else addInvoiceItem();
  updateSummary();
}

init();
