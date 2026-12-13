// Fade and lift each block into view once, as the visitor scrolls to it.
(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const picks = document.querySelectorAll('.hang-head, .hitem, .hbadge, .mind h2, .mind .cc-sub, .jn-toggle, #about-title, .ab-text, .contact .ct-bar');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('rv-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  picks.forEach((el, i) => {
    if (el.getBoundingClientRect().top < innerHeight) return; // already on screen: leave it alone
    el.classList.add('rv');
    el.style.transitionDelay = (el.classList.contains('hitem') ? (i % 3) * 90 : 0) + 'ms';
    io.observe(el);
  });
})();
