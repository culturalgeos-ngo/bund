(function () {
  var page = document.querySelector('.book-page');
  if (!page) return;

  // Never divide a word at the end of a line: keep "соціал-демократична" and "учасни_ці" whole.
  // Web addresses are left alone, they have to be able to wrap.
  if (page.classList.contains('book-text')) {
    var walker = document.createTreeWalker(page.querySelector('.spreads'), NodeFilter.SHOW_TEXT), texts = [];
    while (walker.nextNode()) {
      var node = walker.currentNode;
      // A dash never starts a line: tie it to the word before it.
      if (/\S [–—]/.test(node.data)) node.data = node.data.replace(/(\S) (?=[–—])/g, '$1\u00a0');
      if (/\S[-_–]\S/.test(node.data) && !/https?:/.test(node.data)) texts.push(node);
    }
    texts.forEach(function (t) {
      var parts = document.createDocumentFragment();
      t.data.split(/(\S+[-_–]\S+)/).forEach(function (s, i) {
        if (i % 2 === 0) { parts.append(s); return; }
        var span = document.createElement('span');
        span.className = 'whole';
        span.textContent = s;
        parts.append(span);
      });
      t.replaceWith(parts);
    });
  }

  // Hotspots: click a region to show its note below the picture.
  var panel = page.querySelector('.hotspot-panel');
  var spots = page.querySelectorAll('.hotspot');
  function show(i) {
    spots.forEach(function (s) { s.classList.toggle('active', s.dataset.index === String(i)); });
    if (!panel) return;
    panel.querySelectorAll('.hotspot-text').forEach(function (t) { t.hidden = t.dataset.index !== String(i); });
    panel.hidden = i === null;
    if (i !== null && panel.getBoundingClientRect().bottom > window.innerHeight) {
      panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
  spots.forEach(function (s) {
    s.addEventListener('click', function () {
      show(s.classList.contains('active') ? null : s.dataset.index);
    });
  });
  if (panel) panel.querySelector('.close').addEventListener('click', function () { show(null); });

  var toggle = page.querySelector('.toggle-hotspots');
  if (toggle) toggle.addEventListener('click', function () {
    var on = toggle.getAttribute('aria-pressed') !== 'true';
    toggle.setAttribute('aria-pressed', on);
    page.classList.toggle('hotspots-off', !on);
    if (!on) show(null);
  });

  // Full-size view.
  var zoom = document.querySelector('.zoom');
  function closeZoom() { zoom.hidden = true; document.body.style.overflow = ''; }
  page.querySelectorAll('.open-zoom').forEach(function (b) { b.addEventListener('click', function () {
    if (b.dataset.src) {
      var big = zoom.querySelector('img');
      big.src = b.dataset.src;
      // Small photos: enlarge at most twice, so they stay readable instead of blurred.
      big.style.maxWidth = b.querySelector('img').naturalWidth * 2 + 'px';
    }
    zoom.hidden = false; document.body.style.overflow = 'hidden';
  }); });
  if (zoom) zoom.addEventListener('click', closeZoom);
  // Sidenotes: on wide screens they are always visible, and pointing at a number
  // or a note lights up the pair; on phones a tap on the number unfolds the note.
  page.querySelectorAll('.note-ref').forEach(function (ref) {
    var note = document.getElementById(ref.getAttribute('aria-controls'));
    function light(on) { ref.classList.toggle('on', on); note.classList.toggle('on', on); }
    [ref, note].forEach(function (el) {
      el.addEventListener('mouseenter', function () { light(true); });
      el.addEventListener('mouseleave', function () { light(false); });
    });
    ref.addEventListener('focus', function () { light(true); });
    ref.addEventListener('blur', function () { light(false); });
    ref.addEventListener('click', function () {
      ref.setAttribute('aria-expanded', note.classList.toggle('open'));
    });
  });


  // Keyboard: ← → turn pages, Esc closes.
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (zoom && !zoom.hidden) closeZoom(); else show(null); return; }
    if (e.altKey || e.ctrlKey || e.metaKey || (zoom && !zoom.hidden)) return;
    var link = e.key === 'ArrowLeft' ? page.querySelector('.page-nav .prev')
             : e.key === 'ArrowRight' ? page.querySelector('.page-nav .next') : null;
    if (link) location.href = link.href;
  });
})();
