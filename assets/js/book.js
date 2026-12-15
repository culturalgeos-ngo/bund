(function () {
  var page = document.querySelector('.book-page');
  if (!page) return;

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
  page.querySelector('.open-zoom').addEventListener('click', function () {
    zoom.hidden = false; document.body.style.overflow = 'hidden';
  });
  zoom.addEventListener('click', closeZoom);

  // Keyboard: ← → turn pages, Esc closes.
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!zoom.hidden) closeZoom(); else show(null); return; }
    if (e.altKey || e.ctrlKey || e.metaKey || !zoom.hidden) return;
    var link = e.key === 'ArrowLeft' ? page.querySelector('.page-nav .prev')
             : e.key === 'ArrowRight' ? page.querySelector('.page-nav .next') : null;
    if (link) location.href = link.href;
  });
})();
