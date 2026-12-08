const invoiceData = loadInvoice();
let selectedTemplate = loadTemplate();

function renderTemplateThumbnails() {
  document.querySelectorAll(".template-card").forEach((card) => {
    card.querySelector(".template-thumb-inner").innerHTML = buildInvoiceHtml(
      invoiceData,
      card.dataset.template,
    );
  });
}

function highlightSelectedTemplate() {
  document.querySelectorAll(".template-card").forEach((card) => {
    card.classList.toggle(
      "selected",
      card.dataset.template === selectedTemplate,
    );
  });
}

function selectTemplate(card) {
  selectedTemplate = card.dataset.template;
  saveTemplate(selectedTemplate);
  highlightSelectedTemplate();
}

function init() {
  if (!invoiceData) {
    window.location.replace("editor.html");
    return;
  }
  renderTemplateThumbnails();
  highlightSelectedTemplate();
  document.querySelectorAll(".template-card").forEach((card) => {
    card.addEventListener("click", () => selectTemplate(card));
  });
}

init();
