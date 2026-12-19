// EPtAi site, 19.12 onaylı arayüz örneği: her başlık tek satır.
(function () {
  // her başlık tek satır: sığmıyorsa punto küçülür (en az 16 px)
  var hs = document.querySelectorAll('.hero h1,#hareketler h2,#takip-dersi h2');
  var rng = document.createRange();
  function textW(h) { rng.selectNodeContents(h); return rng.getBoundingClientRect().width; }
  // ölçüm anlık olsun: azaltılmış harekette sitedeki ".01ms geçiş" kuralı yeni puntoyu bir kare geciktirir
  hs.forEach(function (h) { h.style.setProperty('transition', 'none', 'important'); });
  function fit() {
    hs.forEach(function (h) {
      h.style.fontSize = '';
      var s = parseFloat(getComputedStyle(h).fontSize), w = h.clientWidth;
      if (!w) return;
      if (textW(h) > w) { s = Math.floor(s * w / textW(h)); h.style.fontSize = s + 'px'; }
      while (textW(h) > w && s > 16) h.style.fontSize = --s + 'px';
    });
  }
  fit();
  addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
