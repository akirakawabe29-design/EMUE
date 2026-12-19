(function () {
  'use strict';
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header menu */
  var overlay = document.getElementById('hd-overlay');
  document.querySelectorAll('[data-menu-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!overlay) return;
      var open = overlay.hasAttribute('hidden');
      overlay.toggleAttribute('hidden', !open);
      document.body.classList.toggle('no-scroll', open);
      document.querySelectorAll('.hd-menu').forEach(function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (overlay && !overlay.hasAttribute('hidden')) { overlay.setAttribute('hidden', ''); document.body.classList.remove('no-scroll'); }
    closeSheet();
  });

  /* horizontal scrollers */
  function move(k, d) {
    var el = document.querySelector('[data-hs="' + k + '"]');
    if (!el) return;
    el.scrollBy({ left: d * Math.max(320, el.clientWidth * 0.6), behavior: still ? 'auto' : 'smooth' });
  }
  document.querySelectorAll('[data-hs-prev]').forEach(function (b) { b.addEventListener('click', function () { move(b.getAttribute('data-hs-prev'), -1); }); });
  document.querySelectorAll('[data-hs-next]').forEach(function (b) { b.addEventListener('click', function () { move(b.getAttribute('data-hs-next'), 1); }); });

  /* page index: ribbon, bottom bar, sheet */
  var root = document.querySelector('[data-page-index]');
  var sheet = root && root.querySelector('.ps-wrap');
  function closeSheet() {
    if (!sheet || sheet.hasAttribute('hidden')) return;
    sheet.setAttribute('hidden', '');
    document.body.classList.remove('no-scroll');
    root.querySelectorAll('[data-sheet-open]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  }
  if (root) {
    var cfg = JSON.parse(root.getAttribute('data-page-index'));
    var items = cfg.items;
    var panel = root.querySelector('#page-index');
    var bar = root.querySelector('.spbar');
    var toggle = root.querySelector('[data-pi-toggle]');
    var arrow = root.querySelector('[data-pi-arrow]');
    var nextA = root.querySelector('[data-pi-next]');
    var nextTag = root.querySelector('[data-pi-next-tag]');
    var nextText = root.querySelector('[data-pi-next-text]');
    var current = null;

    toggle.addEventListener('click', function () {
      var open = panel.hasAttribute('hidden');
      panel.toggleAttribute('hidden', !open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      arrow.textContent = open ? '→' : '←';
    });
    root.querySelectorAll('[data-sheet-open]').forEach(function (b) {
      b.addEventListener('click', function () {
        sheet.removeAttribute('hidden');
        document.body.classList.add('no-scroll');
        b.setAttribute('aria-expanded', 'true');
      });
    });
    root.querySelectorAll('[data-sheet-close]').forEach(function (b) { b.addEventListener('click', closeSheet); });
    root.querySelectorAll('.ps-link, .ps-nextpage').forEach(function (a) { a.addEventListener('click', closeSheet); });
    root.querySelectorAll('.pi-link').forEach(function (a) {
      a.addEventListener('click', function () { panel.setAttribute('hidden', ''); toggle.setAttribute('aria-expanded', 'false'); arrow.textContent = '←'; });
    });

    function update() {
      var cur = items[0].id;
      items.forEach(function (it) {
        var el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) cur = it.id;
      });
      var first = document.getElementById(items[0].id);
      var show = !first || first.getBoundingClientRect().bottom <= 0;
      bar.classList.toggle('is-shown', show);
      if (cur === current) return;
      current = cur;
      var pos = 0;
      items.forEach(function (it, n) { if (it.id === cur) pos = n; });
      var no = String(pos + 1).padStart(2, '0');
      root.querySelectorAll('[data-pi-no]').forEach(function (s) { s.textContent = no; });
      root.querySelectorAll('[data-pi]').forEach(function (a) {
        var on = a.getAttribute('data-pi') === cur;
        a.classList.toggle('is-on', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      var nx = items[pos + 1];
      nextTag.textContent = nx ? 'NEXT ↓' : 'NEXT PAGE →';
      nextText.textContent = nx ? nx.label : cfg.nextLabel;
      nextA.setAttribute('href', nx ? '#' + nx.id : cfg.nextHref);
    }
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; update(); });
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* news filter */
  var filters = document.querySelectorAll('.nf-btn');
  if (filters.length) {
    var cards = document.querySelectorAll('[data-news-cat]');
    var empty = document.querySelector('[data-news-empty]');
    filters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sel = btn.getAttribute('data-cat');
        var shown = 0;
        filters.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        cards.forEach(function (c) {
          var vis = sel === 'すべて' || c.getAttribute('data-news-cat') === sel;
          c.style.display = vis ? 'contents' : 'none';
          if (vis) shown++;
        });
        if (empty) empty.toggleAttribute('hidden', shown > 0);
      });
    });
  }

  /* contact form (demo: no data is sent anywhere) */
  var form = document.querySelector('[data-contact-form]');
  if (form) {
    var sent = document.querySelector('[data-form-sent]');
    var edit = document.querySelector('[data-form-edit]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      sent.removeAttribute('hidden');
      edit.setAttribute('hidden', '');
      sent.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
    });
    var reset = document.querySelector('[data-form-reset]');
    if (reset) reset.addEventListener('click', function () { sent.setAttribute('hidden', ''); edit.removeAttribute('hidden'); });
  }
})();
