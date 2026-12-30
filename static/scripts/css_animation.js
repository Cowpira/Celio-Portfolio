/** Functon to play animation CSS on single component **/
function triggerComponentAnimation(el) {
  const animationClasses = (el.dataset.animate || 'animate__fadeInUp').trim().split(/\s+/);
  el.classList.remove('animate__animated', ...animationClasses);
  void el.offsetWidth;
  el.classList.add('animate__animated', ...animationClasses);
}

/** Function to play animation CSS on page-load or nav-bar click  **/
function setupScrollAnimations(){
  const animatedEls = document.querySelectorAll('[data-animate]');
  if (!animatedEls.length) return;

  //animate once scroll the section into page viewport
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      triggerComponentAnimation(entry.target);
      //runs only once when page is scrolled into a section
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.05 });

  animatedEls.forEach(el => observer.observe(el));

  //Replay the animation when the user click in a nav-bar link
  const navLinks = document.querySelectorAll('a[href^="#"]');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetSection = document.querySelector(targetId);
      if (!targetSection) return;

      const sectionAnimatedEls = targetSection.querySelectorAll('[data-animate]');
      if (!sectionAnimatedEls.length) return;

      //reset components initial states to reanimate on page scroll
      sectionAnimatedEls.forEach(el => {
        const animationClasses = (el.dataset.animate || 'animate__fadeInUp').trim().split(/\s+/);
        el.classList.remove('animate__animated', ...animationClasses);
      });

      //trigger the animated entrance when scroll reaches the section
      setTimeout(() => {
        sectionAnimatedEls.forEach(el => triggerComponentAnimation(el));
      }, 350);
    });
  });
}

document.addEventListener('DOMContentLoaded', setupScrollAnimations);
