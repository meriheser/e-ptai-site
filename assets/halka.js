// EPtAi site: the light-line ring of the app (a ring is a circle of short radial lines; lit lines carry the colour).
// Used behind the hero phones, beside the activity numbers and inside the bottom menu. No dependencies.
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // outer to inner: violet, pink, coral (the app's ring palette)
  var PAL = [['#A06BFF', '#C9A2FF'], ['#FF4FA3', '#FF8CC3'], ['#FF7A6B', '#FFB27A']];
  var GEO = { 3: [[80, 97], [58, 75], [36, 53]], 1: [[56, 97]] };
  function mix(a, b, t) {
    var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), o = '#';
    [16, 8, 0].forEach(function (s) { var v = Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t); o += (v < 16 ? '0' : '') + v.toString(16); });
    return o;
  }
  function build(el) {
    if (el.__h) return el.__h;
    var rings = +(el.dataset.rings || 3), n = +(el.dataset.ticks || (rings === 1 ? 40 : 72)), w = rings === 1 ? 6.5 : 3.6;
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 200 200'); svg.setAttribute('aria-hidden', 'true');
    var lines = [];
    GEO[rings].forEach(function (g, k) {
      var row = [];
      for (var i = 0; i < n; i++) {
        var a = -Math.PI / 2 + i * 2 * Math.PI / n, l = document.createElementNS(NS, 'line');
        l.setAttribute('x1', (100 + g[0] * Math.cos(a)).toFixed(2)); l.setAttribute('y1', (100 + g[0] * Math.sin(a)).toFixed(2));
        l.setAttribute('x2', (100 + g[1] * Math.cos(a)).toFixed(2)); l.setAttribute('y2', (100 + g[1] * Math.sin(a)).toFixed(2));
        l.setAttribute('stroke-width', w); l.setAttribute('stroke', 'rgba(255,255,255,.13)');
        svg.appendChild(l); row.push(l);
      }
      lines.push(row);
    });
    el.textContent = ''; el.appendChild(svg);
    return (el.__h = { lines: lines, n: n, w: w, v: [] });
  }
  function paint(h, vals) {
    h.lines.forEach(function (row, k) {
      var lit = Math.round((vals[k] || 0) * h.n), p = PAL[rings(h) === 1 ? 1 : k];
      row.forEach(function (l, i) {
        var on = i < lit;
        l.setAttribute('stroke', on ? mix(p[0], p[1], i / (h.n - 1)) : 'rgba(255,255,255,.13)');
        l.setAttribute('stroke-width', on ? h.w : h.w * .6);
      });
    });
  }
  function rings(h) { return h.lines.length; }
  // set(el, [f1, f2, f3]): fill the rings to these fractions (0..1); the lines light up one after another unless motion is reduced
  function set(el, fr, quick) {
    var h = build(el), from = h.v.slice(), t0 = performance.now(), dur = still || quick ? 0 : 1100;
    h.target = fr; cancelAnimationFrame(h.raf);
    function step(now) {
      var t = dur ? Math.min(1, (now - t0) / dur) : 1, e = 1 - Math.pow(1 - t, 3);
      h.v = fr.map(function (f, k) { return (from[k] || 0) + (f - (from[k] || 0)) * e; });
      paint(h, h.v);
      if (t < 1) h.raf = requestAnimationFrame(step);
    }
    h.raf = requestAnimationFrame(step);
  }
  window.EPHalka = { set: set };

  function init() {
    var root = document.documentElement;
    // hero: the ring behind the phones; it fills as the screens go round
    var hero = document.querySelector('.stage .light');
    if (hero) {
      hero.classList.add('halka');
      var nPh = document.querySelectorAll('.stage .ph').length || 5;
      var heroSet = function (r, quick) { var f = (r + 1) / nPh * .6 + .4; set(hero, [f, f * .82, f * .62], quick); };
      heroSet(0);
      root.addEventListener('heroslide', function (e) { heroSet(e.detail); });
    }
    // activity page: the ring beside the numbers (sample values, like the numbers)
    var vis = document.querySelector('#saat-widget .pg-vis.free');
    if (vis && !vis.querySelector('.halka-w')) {
      var w = document.createElement('div'); w.className = 'halka halka-w'; w.setAttribute('aria-hidden', 'true');
      vis.insertBefore(w, vis.firstChild);
      var done = false, show = function () { if (!done) { done = true; set(w, [.84, .7, .52]); } };
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es, ob) { if (es.some(function (x) { return x.isIntersecting; })) { show(); ob.disconnect(); } }, { threshold: .4 }).observe(vis); else show();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
