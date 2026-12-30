document.addEventListener("click", (event) => {
  const navbar = document.querySelector(".navbar");
  const navToggler = document.querySelector(".navbar-toggler");
  // Auto-detects the open collapse menu regardless of its ID
  const openMenu = document.querySelector(".navbar-collapse.show, .navbar-collapse.open");

  if (!openMenu) return;

  const clickedLink = event.target.closest(".navbar-collapse a");
  const clickedOutside = navbar && !navbar.contains(event.target);

  if (clickedLink || clickedOutside) {
    if (window.bootstrap && bootstrap.Collapse) {
      bootstrap.Collapse.getOrCreateInstance(openMenu).hide();
    } else if (navToggler && navToggler.getAttribute("aria-expanded") === "true") {
      // Simulates a real toggle click so custom JS or Bootstrap handles closing cleanly
      navToggler.click();
    } else {
      openMenu.classList.remove("show", "open");

      if (navToggler) {
        navToggler.setAttribute("aria-expanded", "false");
        navToggler.classList.remove("active");
      }
    }
  }
});
