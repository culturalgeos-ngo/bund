(function () {
  var page = document.querySelector('.book-page');
  if (!page) return;

  // Justify text only if the browser knows Ukrainian hyphenation; otherwise gaps get ugly.
  if (page.classList.contains('book-text')) {
    var probe = document.createElement('div');
    probe.lang = 'uk';
    probe.textContent = 'самоорганізація';
    probe.style.cssText = 'position:absolute;visibility:hidden;width:5em;hyphens:auto;-webkit-hyphens:auto';
    page.appendChild(probe);
    var hyphenated = probe.offsetHeight;
    probe.style.hyphens = probe.style.webkitHyphens = 'none';
    if (hyphenated > probe.offsetHeight) page.classList.add('can-hyphenate');
    probe.remove();

    // Break words like "представни_ці" before the last syllable (представ-ни_ці), never at the underscore.
    var walker = document.createTreeWalker(page.querySelector('.spreads'), NodeFilter.SHOW_TEXT), texts = [];
    while (walker.nextNode()) if (walker.currentNode.data.indexOf('_') > -1) texts.push(walker.currentNode);
    texts.forEach(function (t) {
      var parts = document.createDocumentFragment();
      t.data.split(/(\S{2}_\S*)/).forEach(function (s) {
        if (s.indexOf('_') < 0) { parts.append(s); return; }
        var span = document.createElement('span');
        span.style.whiteSpace = 'nowrap';
        span.textContent = s;
        parts.append("\u00AD", span);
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
    if (b.dataset.src) zoom.querySelector('img').src = b.dataset.src;
    zoom.hidden = false; document.body.style.overflow = 'hidden';
  }); });
  zoom.addEventListener('click', closeZoom);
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
    if (e.key === 'Escape') { if (!zoom.hidden) closeZoom(); else show(null); return; }
    if (e.altKey || e.ctrlKey || e.metaKey || !zoom.hidden) return;
    var link = e.key === 'ArrowLeft' ? page.querySelector('.page-nav .prev')
             : e.key === 'ArrowRight' ? page.querySelector('.page-nav .next') : null;
    if (link) location.href = link.href;
  });
})();
