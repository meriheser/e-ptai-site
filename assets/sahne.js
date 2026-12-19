// EPtAi home, scene layout (owner order 19.12.2026). Widgets, one-line headings, videos that play only in view, hero scroll progress.
(function () {
  var d = document, root = d.documentElement;
  function all(s, c) { return [].slice.call((c || d).querySelectorAll(s)); }
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wide = matchMedia('(min-width: 980px)');

  // Move tabs: one clip row per group.
  all('.tabs:not([data-seg])').forEach(function (t) {
    var sec = t.closest('section'), bs = all('[data-tab]', t);
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        bs.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        all('[data-group]', sec).forEach(function (g) { g.hidden = g.dataset.group !== b.dataset.tab; });
      });
    });
  });

  // Pane tabs: swap the text, bring the matching screen forward (desktop) or slide to it (mobile).
  all('[data-seg]').forEach(function (t) {
    var sec = t.closest('section'), bs = all('button[data-pane]', t);
    sec.dataset.akt = '0';
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        bs.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        all('[data-pane]', sec).forEach(function (p) { if (p.tagName !== 'BUTTON') p.hidden = p.dataset.pane !== b.dataset.pane; });
        sec.dataset.akt = b.dataset.pane;
        var f = sec.querySelector('.vit [data-p="' + b.dataset.pane + '"]'), r = f && f.parentNode;
        if (r && r.scrollWidth > r.clientWidth) r.scrollTo({ left: f.offsetLeft - r.offsetLeft - (r.clientWidth - f.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
      });
    });
  });

  // Questions: one answer at a time.
  all('.faq-w').forEach(function (w) {
    var bs = all('.faq-q button', w), a = w.querySelector('.faq-a'), src = all('.faq-src p', w);
    function pick(i) { bs.forEach(function (b, k) { b.setAttribute('aria-selected', k === i); }); a.innerHTML = src[i] ? src[i].innerHTML : ''; }
    bs.forEach(function (b, i) { b.addEventListener('click', function () { pick(i); }); });
    pick(0);
  });

  // Follow-along class: work and rest seconds per tempo, move count from the length.
  all('form.builder').forEach(function (form) {
    var sec = form.closest('section'), out = form.querySelector('.out'), T = [[30, 30], [40, 20], [45, 15]];
    function calc() {
      var m = +form.elements.len.value, p = T[+form.elements.int.value], c = Math.max(3, Math.round((m * 60 - 10 + p[1]) / (p[0] + p[1])));
      out.textContent = sec.dataset.out.replace('{n}', c).replace('{w}', p[0]).replace('{r}', p[1]);
    }
    form.addEventListener('change', calc); calc();
  });

  // Every heading on one line: shrink to fit; below the floor it may wrap.
  var hs = all('h1, .bas'), rng = d.createRange();
  function textW(h) { rng.selectNodeContents(h); return rng.getBoundingClientRect().width; }
  function fit() {
    var floor = wide.matches ? 26 : 13;
    hs.forEach(function (h) {
      h.classList.remove('sar'); h.style.fontSize = '';
      var w = h.clientWidth, s = parseFloat(getComputedStyle(h).fontSize);
      if (!w || textW(h) <= w) return;
      var fl = Math.min(floor, Math.floor(s));
      s = Math.max(fl, Math.floor(s * w / textW(h)));
      h.style.fontSize = s + 'px';
      while (textW(h) > w && s > fl) h.style.fontSize = --s + 'px';
      if (textW(h) > w) { h.classList.add('sar'); if (!wide.matches) h.style.fontSize = '18px'; } // too long even at the floor: two readable lines
    });
  }
  fit(); addEventListener('resize', fit); addEventListener('load', fit);
  if (d.fonts) { d.fonts.ready.then(fit); d.fonts.addEventListener('loadingdone', fit); }

  // The phone rail in the hero opens on its middle screen (the welcome video).
  var hf = d.querySelector('.h-fan');
  if (hf && hf.scrollWidth > hf.clientWidth) hf.scrollLeft = (hf.scrollWidth - hf.clientWidth) / 2 * (root.dir === 'rtl' ? -1 : 1);

  if ('IntersectionObserver' in window) {
    // Videos play only while they are on screen; with reduced motion the poster stays.
    if (!still) {
      var vio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); });
      }, { threshold: 0.2 });
      all('video').forEach(function (v) { vio.observe(v); });
    }
    // Scenes rise in once.
    root.classList.add('rv-on');
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('gor'); sio.unobserve(e.target); } });
    }, { threshold: 0.12 });
    all('.sec').forEach(function (s) { sio.observe(s); });
  }

  var hero = d.querySelector('.hero');
  // The top bar turns solid once content scrolls under it, so no heading shows half-cut behind it.
  function bar() { root.classList.toggle('kay', wide.matches && hero ? hero.getBoundingClientRect().bottom <= innerHeight + 1 : scrollY > 24); }
  addEventListener('scroll', bar, { passive: true }); addEventListener('resize', bar); bar();

  // Desktop hero: scroll progress 0..1 drives the pinned scene (CSS reads --p).
  if (hero && !still) {
    var wait = false;
    var upd = function () {
      wait = false;
      var r = hero.getBoundingClientRect(), span = r.height - innerHeight;
      var p = wide.matches && span > 10 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      hero.style.setProperty('--p', p.toFixed(3));
      hero.classList.toggle('b', p > 0.35);
    };
    addEventListener('scroll', function () { if (!wait) { wait = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener('resize', upd); upd();
  }
})();
