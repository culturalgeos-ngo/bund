// The hand-drawn map. Cities, years and texts live in _book/01-mapa-taimlain.md;
// this file only draws. The look is that of the A3 countermap, with every line drawn by hand.
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var C = { paper: '#f6f4ef', blue: '#2340d8', ink: '#1c1c1a', soft: '#3a3833', gray: '#5c5850', pink: '#c2185b', sand: '#e7b37f' };
  var X = function (lon) { return (lon - 22) * 59.5; }, Y = function (lat) { return (52.6 - lat) * 89.8; };
  var geo = function (pts) { return pts.map(function (p) { return [X(p[0]), Y(p[1])]; }); };

  // The Pale of Settlement, simplified, as on the A3 countermap.
  var PALE = geo([[23.6,51.6],[30.5,51.9],[32.5,52.3],[33.9,52.3],[34.3,51.3],[34.4,50.5],[35.3,49.6],[36.0,49.0],[37.8,49.2],[39.5,48.9],[39.8,47.9],[38.2,47.1],[37.5,47.0],[35.5,46.4],[34.6,45.5],[33.6,46.1],[31.9,46.5],[30.2,46.3],[29.0,46.5],[28.4,48.0],[27.0,48.4],[26.2,48.5],[26.0,49.6],[24.0,50.4]]);
  var DNIPRO = geo([[30.6,51.55],[30.55,51],[30.6,50.5],[31.5,49.75],[32.1,49.45],[33.4,49.06],[34.3,48.75],[35,48.45],[35.1,47.85],[34.4,47.55],[33.4,46.8],[32.6,46.63],[31.9,46.52]]);
  var DNISTER = geo([[23,49.5],[24.5,49.2],[25.5,48.7],[26.5,48.45],[27.6,48.4],[28.4,48.05],[29,47.4],[29.6,46.95],[30.3,46.25]]);
  var BUH = geo([[26.9,49.8],[28,49.6],[28.5,49.2],[29.4,48.8],[30.2,48.3],[30.8,47.9],[31.3,47.5],[31.9,47],[31.9,46.6]]);
  var BORDER = geo([[27.6,51.7],[27.2,51.2],[26.9,50.6],[26.5,50.1],[26.1,49.5],[26.2,48.9],[26.4,48.5],[27.5,48.45],[28.3,48.05],[28.9,47.6],[29.4,47.1],[29.7,46.8],[30.1,46.4]]);
  var SOUTH = [[470,520],[560,470],[700,340],[800,320],[1000,320],[1070,345],[1062,425],[960,540],[800,525],[640,600],[500,612]];

  // ---- drawing tools ----
  function rng(seed) { return function () { seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function n1(v) { return v.toFixed(1); }
  function el(parent, tag, attrs) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function stroke(parent, d, color, w, op, extra) {
    var a = { d: d, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: op == null ? 1 : op };
    for (var k in extra) a[k] = extra[k];
    return el(parent, 'path', a);
  }
  function resample(pts, step, closed) {
    var p = closed ? pts.concat([pts[0]]) : pts, out = [p[0]];
    for (var i = 1; i < p.length; i++) {
      var a = p[i - 1], b = p[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
      for (var j = 1; j <= n; j++) out.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]);
    }
    return out;
  }
  // An unsteady hand: slow drift plus a small tremor.
  function wobble(pts, amp, r, step, closed) {
    var dx = 0, dy = 0;
    return resample(pts, step || 14, closed).map(function (p) {
      dx = dx * .7 + (r() - .5) * amp; dy = dy * .7 + (r() - .5) * amp;
      return [p[0] + dx, p[1] + dy];
    });
  }
  function smooth(p) {
    var s = 'M' + n1(p[0][0]) + ' ' + n1(p[0][1]);
    for (var i = 1; i < p.length - 1; i++) s += 'Q' + n1(p[i][0]) + ' ' + n1(p[i][1]) + ' ' + n1((p[i][0] + p[i + 1][0]) / 2) + ' ' + n1((p[i][1] + p[i + 1][1]) / 2);
    var l = p[p.length - 1];
    return s + 'L' + n1(l[0]) + ' ' + n1(l[1]);
  }
  // Ink: a line that swells and thins, drawn as a filled ribbon.
  function ink(parent, pts, w, color, r, closed) {
    var p = wobble(pts, 2.2, r, 9, closed), L = [], R = [], k = 1;
    p.forEach(function (q, i) {
      var a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      k = Math.min(1.7, Math.max(.35, k + (r() - .5) * .5));
      var nx = -(b[1] - a[1]) / len * w * k / 2, ny = (b[0] - a[0]) / len * w * k / 2;
      L.push([q[0] + nx, q[1] + ny]); R.unshift([q[0] - nx, q[1] - ny]);
    });
    return el(parent, 'path', { d: smooth(L) + 'L' + smooth(R).slice(1) + 'Z', fill: color });
  }
  // A dashed line: every dash is a stroke of its own, no two are the same length.
  function dashes(parent, pts, w, color, r, on, off) {
    var p = resample(pts, 2), i = 0;
    while (i < p.length - 1) {
      var n = Math.max(1, Math.round(on * (.7 + r() * .6) / 2)), d = p.slice(i, i + n + 1);
      ink(parent, [d[0], d[d.length - 1]], w, color, r);
      i += n + Math.max(1, Math.round(off * (.7 + r() * .6) / 2));
    }
  }
  function round(x, y, rad, r, turns) {
    var p = [], a0 = r() * 6.28, n = Math.round(12 * (turns || 1.15));
    for (var i = 0; i <= n; i++) { var a = a0 + i / 12 * 6.283, k = rad * (1 + (r() - .5) * .16); p.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); }
    return p;
  }
  function circle(x, y, rad, r, turns) { return smooth(round(x, y, rad, r, turns)); }
  // A blot: paper, printed dots, and an uneven outline.
  function blot(parent, x, y, rad, r) {
    var b = round(x, y, rad, r, 1), d = smooth(b) + 'Z';
    el(parent, 'path', { d: d, fill: C.paper }); el(parent, 'path', { d: d, fill: 'url(#dots)' });
    stroke(parent, circle(x, y, rad, r, 1.2), C.blue, 1.5);
  }
  // A tangle, as on the A3 sheet: the line keeps coming back to the cities.
  function tangle(cx, cy, rx, ry, n, seed, anchors) {
    var r = rng(seed), p = [];
    for (var i = 0; i < n; i++) {
      if (anchors && i % 4 === 0) { var c = anchors[(i / 4) % anchors.length]; p.push([c[0] + (r() - .5) * 14, c[1] + (r() - .5) * 14]); continue; }
      var a = r() * 6.283, d = Math.sqrt(r()); p.push([cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d]);
    }
    return p;
  }
  // A frame of four strokes that overshoot the corners.
  function frame(parent, x, y, w, h, r, color, width, dashed) {
    [[[x, y], [x + w, y]], [[x + w, y], [x + w, y + h]], [[x + w, y + h], [x, y + h]], [[x, y + h], [x, y]]].forEach(function (s) {
      var dx = Math.sign(s[1][0] - s[0][0]), dy = Math.sign(s[1][1] - s[0][1]), o1 = r() * 4, o2 = r() * 5;
      if (dashed) return dashes(parent, s, width, color, r, 5, 4);
      ink(parent, [[s[0][0] - dx * o1, s[0][1] - dy * o1], [s[1][0] + dx * o2, s[1][1] + dy * o2]], width, color, r);
    });
  }
  function defs(svg, id, gap) {
    el(svg, 'defs', {}).innerHTML =
      '<pattern id="pale' + id + '" width="' + gap + '" height="' + gap + '" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="' + gap / 7 + '" fill="' + C.blue + '" fill-opacity=".32"/></pattern>' +
      '<pattern id="dots' + id + '" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="' + C.blue + '"/></pattern>' +
      '<filter id="soft' + id + '" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>' +
      '<filter id="pencil' + id + '" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="9" result="n"/>' +
      '<feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -6 4.1" result="g"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.5" result="d"/><feComposite in="d" in2="g" operator="in"/></filter>';
  }
  function shape(p) { return 'M' + p.map(function (q) { return n1(q[0]) + ' ' + n1(q[1]); }).join('L') + 'Z'; }

  // Ground: dotted Pale, the soft south, rivers in pencil. No outline of the country, on purpose.
  function ground(svg, id, big) {
    var r = rng(21);
    el(svg, 'path', { d: shape(PALE), fill: 'url(#pale' + id + ')', 'class': 'k k-pale' });
    el(svg, 'path', { d: shape(SOUTH), fill: C.sand, 'fill-opacity': big ? .7 : .45, filter: 'url(#soft' + id + ')', 'class': 'k k-south' });
    var pencil = el(svg, 'g', { filter: 'url(#pencil' + id + ')', 'class': 'k' });
    [DNIPRO, DNISTER, BUH].forEach(function (river) {
      stroke(pencil, smooth(wobble(river, 5, r, 12)), C.blue, big ? 7 : 2.8, .7);
      if (!big) stroke(pencil, smooth(wobble(river, 6, r, 12)), C.blue, 1.3, .5);
    });
  }

  document.querySelectorAll('.map-mini').forEach(function (box) {
    var svg = el(box, 'svg', { viewBox: '40 0 1060 660', 'aria-hidden': 'true' });
    defs(svg, 'mini', 24); ground(svg, 'mini', true);
  });

  var svg = document.querySelector('.map-svg');
  if (!svg) return;
  var D = JSON.parse(document.getElementById('map-data').textContent), pencil = 'url(#pencil)';
  var sheet = document.querySelector('.handmap'), tips = [], pos = {}, city = {}, r0 = rng(77);
  for (var k in D.cities) pos[k] = [X(D.cities[k].lon), Y(D.cities[k].lat)];
  defs(svg, '', 7); ground(svg, '');

  function layer(key) { return el(svg, 'g', { 'class': 'k k-' + key }); }
  function curve(a, c, b) { var p = []; for (var t = 0; t <= 1.001; t += .04) p.push([(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]]); return p; }
  function text(parent, x, y, t, cls, anchor) { var e = el(parent, 'text', { x: n1(x), y: n1(y), 'class': cls, 'text-anchor': anchor || 'start' }); e.textContent = t; return e; }

  // Lines
  var g = layer('border'); dashes(g, wobble(BORDER, 4, r0, 10), 2, C.soft, r0, 6, 6);
  g = layer('tangle');
  [[215, 150, 80, 45, 22, 7, ['lutsk', 'rivne', 'kovel']], [780, 405, 85, 55, 22, 19, ['katy', 'olex', 'nik']]].forEach(function (t) {
    t[6] = t[6].map(function (k) { return pos[k]; });
    var p = tangle.apply(0, t);
    stroke(el(g, 'g', { filter: pencil }), smooth(p), C.blue, 5, .5);
    for (var i = 1, line = []; i < p.length - 1; i++) {   // the same curve once more, in thin ink
      var a = p[i - 1], b = p[i], c = p[i + 1], m = function (u, v) { return [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]; };
      line.push.apply(line, curve(i === 1 ? a : m(a, b), b, m(b, c)).filter(function (q, k) { return k % 5 === 0; }));
    }
    ink(g, line, 1.3, C.ink, r0);
  });
  g = layer('link'); ink(g, curve(pos.berd, [368, 226], pos.zhyt), 2.6, C.blue, r0); ink(g, curve(pos.lviv, [150, 340], pos.czern), 2.6, C.blue, r0);
  g = layer('plan');
  [[[238, 34], [600, -10], pos.katy], [[92, 424], [420, 452], pos.kyiv]].forEach(function (c) { dashes(g, wobble(curve.apply(0, c), 2.5, r0, 12), 2, C.blue, r0, 9, 6); });
  g = layer('memo');
  [[[1018, 34], [760, 40], pos.kyiv], [pos.lutsk, [40, 190], [52, 298]]].forEach(function (c) { stroke(g, smooth(wobble(curve.apply(0, c), 2, r0, 12)), C.gray, 2.2, 1, { 'stroke-dasharray': '.1 5.5' }); });

  // Everything with an explanation is a target: point at it, focus it, or tap it.
  function target(node, tip) { tip.node = tip.node || node; node.setAttribute('tabindex', '0'); node.setAttribute('role', 'button'); node.classList.add('hit'); bind(node, tip); return tip; }
  function label(g, x, y, lines, side, r, cls, color, dashed) {
    var box = el(g, 'g', { 'class': 'm-paper' }), t = lines.map(function (l, i) { return text(g, x, y + i * 18, l, cls || 'm-name', side === 'left' ? 'end' : 'start'); });
    return function () {
      var a = t[0].getBBox(), z = t[t.length - 1].getBBox(), w = Math.max.apply(0, t.map(function (e) { return e.getBBox().width; })) + 12, h = z.y + z.height - a.y + 1;
      var x0 = (side === 'left' ? x - w + 6 : x - 6);
      box.textContent = '';
      el(box, 'path', { 'class': 'm-back', d: 'M' + n1(x0) + ' ' + n1(a.y) + 'h' + n1(w) + 'v' + n1(h) + 'h' + n1(-w) + 'Z' });
      frame(box, x0, a.y, w, h, r, color || C.blue, 1.45, dashed);
    };
  }
  var redraw = [];

  var towns = el(svg, 'g', { 'class': 'k m-towns' });
  D.towns.at.forEach(function (p) { var q = [X(p[0]), Y(p[1])]; el(towns, 'circle', { cx: q[0], cy: q[1], r: 9, fill: 'transparent' }); el(towns, 'path', { d: smooth(round(q[0], q[1], 3.6, r0, 1)) + 'Z', fill: C.blue }); });
  target(towns, { title: 'Сім містечок', text: D.towns.text });

  D.far.forEach(function (p) {
    var g = el(svg, 'g', { 'class': 'k k-memo-place' }), a = p.arrow[0], b = p.arrow[1], t = Math.atan2(b[1] - a[1], b[0] - a[0]);
    redraw.push(label(g, p.at[0], p.at[1], p.lines, 'right', r0, 'm-name m-far'));
    ink(g, [a, b], 2, C.blue, r0);
    [2.6, -2.5].forEach(function (k) { stroke(g, 'M' + n1(b[0]) + ' ' + n1(b[1]) + 'l' + n1(Math.cos(t + k) * 10) + ' ' + n1(Math.sin(t + k) * 10), C.blue, 1.8); });
    target(g, { title: p.lines.join(' '), text: p.text });
  });

  Object.keys(D.cities).forEach(function (k, i) {
    var c = D.cities[k], p = pos[k], r = rng(40 + i * 13), g = el(svg, 'g', { 'class': 'm-city' }), rad = 5 + Math.sqrt(c.n) * 3;
    blot(el(g, 'g', { 'class': 'k k-size' }), p[0], p[1], rad, r);
    if (c.doubt) dashes(el(g, 'g', { 'class': 'k k-doubt' }), round(p[0], p[1], rad + 6, r, 1), 2, C.pink, r, 6, 4);
    var name = el(g, 'g', { 'class': 'k k-name' });
    redraw.push(label(name, c.x, c.y + 14, [c.name], c.side, r, k === 'kyiv' ? 'm-name m-big' : 'm-name'));
    city[k] = g;
    target(g, { title: c.name, text: (c.note ? c.note + '<br>' : '') + 'Записів у джерелах: ' + c.n + '.<br>Роки: ' + c.years + '.' + (c.years.indexOf('?') > -1 ? '<br>«?» – мовчання, сумнівна або непряма згадка.' : ''), node: g });
  });

  D.case860.forEach(function (c) {
    var g = el(svg, 'g', { 'class': 'k k-case' + (c.doubt ? ' maybe' : '') });
    redraw.push(label(g, c.at[0], c.at[1] + 13, ['860'], 'right', r0, 'm-name m-860', c.doubt ? C.pink : C.soft, c.doubt));
    target(g, { title: c.title, text: c.text });
  });

  D.route.forEach(function (s, i) {
    var g = el(svg, 'g', { 'class': 'm-num' }), r = rng(700 + i);
    el(g, 'circle', { cx: s.at[0], cy: s.at[1], r: 11.5, 'class': 'm-disc' });
    stroke(g, circle(s.at[0], s.at[1], 11.5, r, 1.2), C.ink, 1.6);
    text(g, s.at[0], s.at[1] + 5, i + 1, 'm-digit', 'middle');
    var tip = target(g, { title: (i + 1) + '. ' + s.short, text: s.text, cities: s.cities, key: s.key, node: g });
    var item = document.querySelectorAll('.map-route button')[i];
    tip.twins = [g, item]; bind(item, tip);
  });
  document.querySelectorAll('.map-legend button').forEach(function (b, i) { var l = D.legend[i]; bind(b, { title: l.short, text: l.text, key: l.key, node: b, twins: [b] }); });

  // Small samples in the legend
  document.querySelectorAll('.map-legend svg').forEach(function (s, i) {
    var r = rng(500 + i), key = s.dataset.key, line = [[2, 12], [42, 9]];
    if (key === 'size') { blot(s, 9, 11, 5, r); blot(s, 30, 11, 10, r); }
    if (key === 'doubt') dashes(s, round(22, 11, 9.5, r, 1), 2, C.pink, r, 6, 4);
    if (key === 'link') ink(s, line, 2.6, C.blue, r);
    if (key === 'plan') dashes(s, line, 2, C.blue, r, 9, 5);
    if (key === 'tangle') { var t = tangle(22, 11, 21, 10, 13, 4); stroke(s, smooth(t), C.blue, 3, .55); stroke(s, smooth(t), C.ink, 1); }
    if (key === 'memo') stroke(s, smooth(line), C.gray, 2.4, 1, { 'stroke-dasharray': '.1 5.5' });
    if (key === 'south') el(s, 'path', { d: smooth(round(22, 11, 10, r, 1)) + 'Z', fill: C.sand, 'fill-opacity': .7, transform: 'translate(-22 0) scale(2 1)' });
    if (key === 'pale') el(s, 'rect', { x: 1, y: 0, width: 42, height: 21, fill: 'url(#pale)' });
    if (key === 'border') dashes(s, line, 2, C.soft, r, 6, 5);
    if (key === 'case') { frame(s, 6, 2, 32, 18, r, C.soft, 1.5); text(s, 22, 15.5, '860', 'm-name m-860', 'middle'); }
  });

  // Hand-drawn frame around an HTML box, redrawn when its size changes
  function outline(box, draw) {
    var s = el(null, 'svg', { 'class': 'hand', 'aria-hidden': 'true' }); box.prepend(s);
    function go() { var w = box.offsetWidth, h = box.offsetHeight; if (!w) return; s.textContent = ''; s.setAttribute('viewBox', '0 0 ' + w + ' ' + h); draw(s, w, h); }
    new ResizeObserver(go).observe(box); go();
  }
  document.querySelectorAll('.map-route, .map-legend').forEach(function (b, i) { outline(b, function (s, w, h) { frame(s, 3, 3, w - 6, h - 6, rng(5 + i), C.soft, 1.9); }); });
  document.querySelectorAll('.map-route b').forEach(function (b, i) { outline(b, function (s, w, h) { stroke(s, circle(w / 2, h / 2, w / 2 - 1, rng(800 + i), 1.2), C.ink, 1.4); }); });

  // The note
  var note = document.querySelector('.map-note'), now = null, pinned = false, timer;
  outline(note, function (s, w, h) { frame(s, 1, 1, w - 2, h - 2, rng(9), C.blue, 2.2); });
  function mark(tip, on) {
    (tip.twins || [tip.node]).forEach(function (n) { n.classList.toggle('lit', on); });
    (tip.cities || []).forEach(function (k) { city[k].classList.toggle('lit', on); });
    svg.classList.toggle('focus', on && !!tip.key);
    if (tip.key) svg.querySelectorAll('.k-' + tip.key).forEach(function (n) { n.classList.toggle('hot', on); });
  }
  // Words stay undivided, and a dash never starts a line.
  function whole(html) { return html.replace(/(<[^>]*>)| (?=[–—])|(\d)–(?=\d)|-/g, function (m, tag, digit) { return tag ? m : digit ? digit + '\u2060–\u2060' : m === '-' ? '\u2011' : '\u00a0'; }); }
  // Of four places around the mark, take the one that hides the least of what is lit.
  function place(tip) {
    var o = sheet.getBoundingClientRect(), a = tip.node.getBoundingClientRect(), w = note.offsetWidth, h = note.offsetHeight, best = null;
    var keep = [a].concat((tip.cities || []).map(function (k) { return city[k].getBoundingClientRect(); }));
    var cx = a.left + a.width / 2 - w / 2, cy = a.top + a.height / 2 - h / 2;
    var l = Math.min.apply(0, keep.map(function (q) { return q.left; })), r = Math.max.apply(0, keep.map(function (q) { return q.right; }));
    [[a.right + 12, cy], [a.left - w - 12, cy], [cx, a.top - h - 12], [cx, a.bottom + 12], [r + 12, cy], [l - w - 12, cy]].forEach(function (p, i) {
      var x = Math.max(o.left + 8, Math.min(p[0], o.right - w - 8)), y = Math.max(Math.max(o.top, 0) + 8, Math.min(p[1], Math.min(o.bottom, innerHeight) - h - 8)), bad = i;
      keep.forEach(function (q) { bad += Math.max(0, Math.min(x + w, q.right) - Math.max(x, q.left)) * Math.max(0, Math.min(y + h, q.bottom) - Math.max(y, q.top)); });
      if (!best || bad < best[2]) best = [x - o.left, y - o.top, bad];
    });
    note.style.left = best[0] + 'px'; note.style.top = best[1] + 'px';
  }
  function open(tip) {
    clearTimeout(timer);
    if (now === tip) return;
    if (now) mark(now, false);
    now = tip; mark(tip, true);
    note.querySelector('h2').textContent = tip.title;
    note.querySelector('p').innerHTML = whole(tip.text);
    note.hidden = false;
    if (getComputedStyle(note).position === 'fixed') { note.style.left = note.style.top = ''; return; }
    place(tip);
  }
  function close() { clearTimeout(timer); if (now) mark(now, false); now = null; pinned = false; note.hidden = true; }
  function later() { clearTimeout(timer); if (!pinned) timer = setTimeout(close, 220); }
  function bind(node, tip) {
    node.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !pinned) open(tip); });
    node.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') later(); });
    node.addEventListener('focus', function () { if (node.matches(':focus-visible')) { pinned = false; open(tip); } });
    node.addEventListener('blur', later);
    node.addEventListener('click', function (e) { e.stopPropagation(); if (pinned && now === tip) return close(); open(tip); pinned = true; });
    node.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(tip); pinned = true; } });
  }
  note.addEventListener('pointerenter', function () { clearTimeout(timer); });
  note.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') later(); });
  note.addEventListener('click', function (e) { e.stopPropagation(); });
  note.querySelector('.close').addEventListener('click', close);
  document.addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  function letters() { redraw.forEach(function (go) { go(); }); }
  Promise.all(['500 14px "IBM Plex Sans"', '700 17px "IBM Plex Sans"', '500 13px "IBM Plex Mono"'].map(function (t) { return document.fonts.load(t, 'Київ 860'); })).then(letters, letters);
  var scroller = document.querySelector('.map-scroll'); scroller.scrollLeft = scroller.scrollWidth * .46 - scroller.clientWidth / 2;
})();
