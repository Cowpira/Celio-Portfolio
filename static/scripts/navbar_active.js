document.addEventListener("DOMContentLoaded", () => {
  const navLinks = document.querySelectorAll('.navbar-nav .nav-link[href^="#"]');
  const sections = Array.from(navLinks)
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  // Highlight immediately on click
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const targetId = link.getAttribute("href").slice(1);
      setActiveLink(targetId);
    });
  });

  // Automatically update active link while scrolling through sections
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    },
    {
      rootMargin: "-35% 0px -55% 0px", // Triggers when section enters the upper-middle viewport
      threshold: 0
    }
  );

  sections.forEach((section) => observer.observe(section));
});


// this is a script to add active class to the skills nav menu
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    // Switch active button highlight
    document.querySelector('.nav-btn.active')?.classList.remove('active');
    btn.classList.add('active');

    // Filter items with class="skill-item" and data-category="..."
    const category = btn.dataset.filter;
    document.querySelectorAll('.skill-item').forEach(item => {
      item.style.display = (category === 'all' || item.dataset.category === category)
        ? ''
        : 'none';
    });
  });
});

//Script to set Skills navbar active
document.addEventListener('DOMContentLoaded', () => {
  const filterButtons = document.querySelectorAll('#skills .nav-btn');
  const skillCards = document.querySelectorAll('#skills .skill-bubble');

  filterButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();

      // Update active tab
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const selected = btn.dataset.filter;

      // Show/hide matching cards
      skillCards.forEach(card => {
        const matches = selected === 'all' || card.dataset.category === selected;
        if (matches) {
          card.style.display = 'block';
          card.classList.remove('is-visible');
          void card.offsetWidth;
          card.classList.add('is-visible');
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
});
