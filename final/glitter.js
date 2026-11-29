/* Twinkling glitter over the whole page. Decoration only: it never takes clicks. */
(function () {
  var c = document.createElement('canvas'), x = c.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9999';
  document.body.appendChild(c);
  var colors = ['#e8b923', '#f2cf55', '#ff9d5c', '#ffffff'], bits = [], w, h;

  function place(b) {
    b.x = Math.random() * w; b.y = Math.random() * h;
    b.big = Math.random() < 0.22;
    b.r = b.big ? 7 + Math.random() * 6 : 2.5 + Math.random() * 3.5;
    b.c = colors[Math.random() * colors.length | 0];
    b.life = 1400 + Math.random() * 2200;
    return b;
  }
  function size() {
    var d = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0);
    var n = Math.min(90, Math.max(28, w * h / 15000 | 0));
    bits = [];
    for (var i = 0; i < n; i++) { var b = place({}); b.age = Math.random() * b.life; bits.push(b); }
  }
  function star(b, a) {
    var r = b.r * (0.5 + a / 2);
    x.globalAlpha = a; x.fillStyle = b.c; x.shadowColor = b.c === '#ffffff' ? '#ffd56b' : b.c; x.shadowBlur = b.big ? 14 : 7;
    x.beginPath(); x.moveTo(b.x, b.y - r);
    x.quadraticCurveTo(b.x, b.y, b.x + r, b.y); x.quadraticCurveTo(b.x, b.y, b.x, b.y + r);
    x.quadraticCurveTo(b.x, b.y, b.x - r, b.y); x.quadraticCurveTo(b.x, b.y, b.x, b.y - r);
    x.fill();
  }
  var last = 0;
  function draw(t) {
    var step = Math.min(t - last, 50); last = t;
    x.clearRect(0, 0, w, h);
    bits.forEach(function (b) {
      b.age += step;
      if (b.age > b.life) { place(b); b.age = 0; }
      star(b, Math.sin(Math.PI * b.age / b.life) * 0.9);
    });
    if (!still) requestAnimationFrame(draw);
  }
  addEventListener('resize', function () { size(); if (still) draw(0); });
  size(); requestAnimationFrame(draw);
})();
