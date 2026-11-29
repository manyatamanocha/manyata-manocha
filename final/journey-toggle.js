/* Opens and closes My Journey to Product on the home page. */
(function () {
  var btn = document.getElementById('jn-open'), sec = document.getElementById('journey'); if (!btn || !sec) return;
  function set(open) {
    sec.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.querySelector('span').textContent = open ? '\u2191' : '\u2193';
    if (open) window.dispatchEvent(new Event('resize'));   // the timeline measures itself again once it is visible
  }
  function show() { set(true); btn.parentNode.scrollIntoView({ behavior: 'smooth' }); }
  btn.addEventListener('click', function () { set(sec.hidden); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#journey"]'); if (!a) return;
    e.preventDefault(); history.replaceState(null, '', '#journey'); show();
  });
  window.addEventListener('hashchange', function () { if (location.hash === '#journey') show(); });
  if (location.hash === '#journey') show();
})();
