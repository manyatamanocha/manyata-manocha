/* Inside My Mind. Without this script every explanation is simply shown. */
(function () {
  var root = document.getElementById('mind'); if (!root) return;
  var all = function (el, sel) { return [].slice.call(el.querySelectorAll(sel)); };

  // the three panels: press a word to look closer, press it again to see the whole picture
  all(root, '.mx-panel').forEach(function (panel) {
    var buttons = all(panel, '.mx-parts button'), parts = all(panel, '[data-part]'), caption = panel.querySelector('.mx-caption'), pinned = -1;
    function show(n) {
      panel.classList.toggle('picking', n > -1);
      parts.forEach(function (p) { p.classList.toggle('on', +p.getAttribute('data-part') === n); });
      caption.textContent = n > -1 ? buttons[n].getAttribute('data-line') : caption.getAttribute('data-rest');
    }
    buttons.forEach(function (b, i) {
      b.addEventListener('click', function () {
        pinned = pinned === i ? -1 : i;
        buttons.forEach(function (x, k) { x.setAttribute('aria-pressed', String(k === pinned)); });
        show(pinned);
      });
      b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') show(i); });
      b.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') show(pinned); });
    });
  });

  // the toolkit: one model open at a time
  var cards = all(root, '.mx-model');
  function open(card) {
    cards.forEach(function (c) {
      var on = c === card;
      c.setAttribute('aria-expanded', String(on));
      document.getElementById(c.getAttribute('aria-controls')).hidden = !on;
    });
  }
  cards.forEach(function (c) { c.addEventListener('click', function () { open(c.getAttribute('aria-expanded') === 'true' ? null : c); }); });
  all(root, '.mx-tag').forEach(function (t) {
    t.addEventListener('click', function () {
      var card = document.getElementById('mx-b-' + t.getAttribute('data-open'));
      open(card); card.focus({ preventScroll: true });
      document.getElementById(card.getAttribute('aria-controls')).scrollIntoView({ block: 'center' });
    });
  });
  open(null);
})();
