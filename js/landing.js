const demoLoopMs = 11000;

function scrollToSection(target) {
  document.querySelector(target).scrollIntoView({ behavior: "smooth" });
}

function restartDemo() {
  const demo = document.querySelector(".demo");
  demo.classList.remove("play");
  void demo.offsetWidth;
  demo.classList.add("play");
}

function startDemo() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelector(".demo").classList.add("static");
    return;
  }
  setInterval(restartDemo, demoLoopMs);
}

document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => scrollToSection(link.dataset.target));
});

startDemo();
