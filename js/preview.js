const invoiceData = loadInvoice();

function renderInvoicePreview() {
  document.querySelector(".invoice-holder").innerHTML = buildInvoiceHtml(
    invoiceData,
    loadTemplate(),
  );
}

function downloadInvoice() {
  const originalTitle = document.title;
  document.title = invoiceData.invoiceNumber;
  showToast('Choose "Save as PDF" as the destination');
  setTimeout(() => {
    window.print();
    document.title = originalTitle;
  }, 600);
}

function init() {
  if (!invoiceData) {
    window.location.replace("editor.html");
    return;
  }
  renderInvoicePreview();
  document
    .querySelector(".download-button")
    .addEventListener("click", downloadInvoice);
}

init();
