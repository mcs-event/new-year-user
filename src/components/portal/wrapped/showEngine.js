/* eslint-disable */
// Vendored from MCS-Wrapped-2026.html (marketing's module), unchanged apart from being an ES module.
/*  MCS Wrapped — vertical scroll story (plain JS, no dependencies)
 *
 *  const wrapped = MCSWrapped.mount(containerEl, {
 *    data: MCS_WRAPPED_DATA,          // see wrapped.data.js
 *    onExit: () => router.home(),     // optional: shows an exit button on the last scene
 *    onScene: (info) => {}            // optional analytics hook: {kind, company, index}
 *  });
 *  wrapped.scrollToTop();  wrapped.destroy();
 *
 *  The container needs a definite height (the panel under the wooden header).
 *  Everything is namespaced `mw-` and scoped under `.mw`.
 */
// Set on mount (browser only); the module is imported during server render too
var global = typeof window !== 'undefined' ? window : {};
var reduced = false;

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
  });
}
function el(tag, cls, html) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}
function pad(n) { return n < 10 ? '0' + n : '' + n; }

/* ---------- big-number markup + count-up ---------- */
function fmt(n, comma) {
  return comma ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : String(n);
}
function numToken(tok) {
  if (tok.charAt(0) === '=') return esc(tok.slice(1));
  var parts = tok.split('<');
  var to = parts[0], from = parts[1] || '0';
  return '<span class="mw-num" data-to="' + to.replace(/,/g, '') + '" data-from="' +
    from.replace(/,/g, '') + '" data-c="' + (to.indexOf(',') > -1 ? 1 : 0) + '">' + esc(to) + '</span>';
}
function renderBig(s) {
  return String(s).split(/(=?\d[\d,]*(?:<\d[\d,]*)?)/).map(function (p, i) {
    return i % 2 ? numToken(p) : esc(p);
  }).join('');
}
function bigSize(s) {
  var len = String(s).replace(/[=<]\d*/g, '').length;
  return len <= 3 ? 'xl' : len <= 6 ? 'l' : len <= 9 ? 'm' : 's';
}
function runCounters(root) {
  var nums = root.querySelectorAll('.mw-num');
  Array.prototype.forEach.call(nums, function (n) {
    var to = +n.dataset.to, from = +n.dataset.from, comma = n.dataset.c === '1';
    cancelAnimationFrame(n._raf);
    if (reduced) { n.textContent = fmt(to, comma); return; }
    var t0 = performance.now() + 260, dur = 1250;
    (function step(t) {
      var p = Math.max(0, Math.min(1, (t - t0) / dur));
      var e = 1 - Math.pow(1 - p, 3);
      n.textContent = fmt(Math.round(from + (to - from) * e), comma);
      if (p < 1) n._raf = requestAnimationFrame(step);
    })(performance.now());
  });
}
function resetCounters(root) {
  var nums = root.querySelectorAll('.mw-num');
  Array.prototype.forEach.call(nums, function (n) {
    cancelAnimationFrame(n._raf);
    n.textContent = fmt(+n.dataset.from, n.dataset.c === '1');
  });
}

/* ---------- readable text colour on a brand-coloured card (WCAG luminance) ---------- */
function inkFor(hex) {
  var h = String(hex).replace('#', '');
  if (h.length === 3) h = h.replace(/./g, '$&$&');
  function ch(i) { var c = parseInt(h.substr(i, 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  var L = 0.2126 * ch(0) + 0.7152 * ch(2) + 0.0722 * ch(4);
  return (1.05 / (L + 0.05)) >= ((L + 0.05) / 0.058) ? '#ffffff' : '#10152e';
}

/* ---------- fireworks (brand colours) ---------- */
function burst(layer, colors, at) {
  var col = colors[Math.floor(Math.random() * colors.length)];
  var b = el('div', 'mw-burst');
  b.style.left = (at ? at.x : 14 + Math.random() * 72) + '%';
  b.style.top = (at ? at.y : 12 + Math.random() * 42) + '%';
  b.style.color = col;
  var n = 30;
  for (var i = 0; i < n; i++) {
    var a = (i / n) * Math.PI * 2, d = 62 + Math.random() * 70;
    var p = el('i');
    p.style.setProperty('--dx', Math.round(Math.cos(a) * d) + 'px');
    p.style.setProperty('--dy', Math.round(Math.sin(a) * d) + 'px');
    p.style.background = i % 3 === 0 ? '#fff3d4' : col;
    b.appendChild(p);
  }
  layer.appendChild(b);
  setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 1500);
}

/* ---------- confetti ---------- */
function confetti(box, accent) {
  if (reduced) return;
  var colors = [accent, '#f4b942', '#fff3d4', '#ffffff', accent];
  box.innerHTML = '';
  for (var i = 0; i < 34; i++) {
    var p = el('i');
    p.style.setProperty('--x', Math.round(Math.random() * 100) + '%');
    p.style.setProperty('--dx', Math.round(Math.random() * 120 - 60) + 'px');
    p.style.setProperty('--rot', Math.round(Math.random() * 900 - 450) + 'deg');
    p.style.setProperty('--d', (Math.random() * 0.7).toFixed(2) + 's');
    p.style.setProperty('--t', (1.9 + Math.random() * 1.3).toFixed(2) + 's');
    p.style.background = colors[i % colors.length];
    p.style.width = (5 + Math.random() * 5).toFixed(1) + 'px';
    p.style.height = (8 + Math.random() * 8).toFixed(1) + 'px';
    box.appendChild(p);
  }
}

/* ---------- logo plate (cream plate so dark logos read on the navy stage) ---------- */
function plate(c, lh) {
  if (!c.logo) return '<span>' + esc(c.name) + '</span>';
  return '<span class="mw-plate"' + (lh ? ' style="--lh:' + lh + 'px"' : '') + '><img class="mw-logo" src="' +
    esc(c.logo) + '" alt="' + esc(c.name) + '"></span>';
}

/* ---------- shared scene pieces ---------- */
function bg() {
  return '<div class="mw-bg"><div class="mw-spot a"></div><div class="mw-spot b"></div>' +
    '<div class="mw-snow"></div><div class="mw-floor"></div></div>';
}
function scene(kind, acc, inner, extra) {
  var s = el('section', 'mw-scene mw-' + kind);
  if (acc) s.style.setProperty('--acc', acc);
  s.innerHTML = bg() + (extra || '') + '<div class="mw-inner">' + inner + '</div>';
  return s;
}
function seq(items) { // staggered reveal wrapper
  return items.map(function (h, i) {
    return h.replace('data-r', 'data-r style="--i:' + i + '"');
  }).join('');
}

/* ---------- "next guest" tease at the bottom of a finale ---------- */
var NEXT_CTX = null;
function nextGuest(ci, idx) {
  var cos = NEXT_CTX.cos, ui = NEXT_CTX.ui, nx = cos[ci + 1];
  var target = nx ? String(ci + 1) : 'board';
  var body = nx
    ? '<span>' + esc(ui.nextGuest) + '</span>' + plate(nx, 22)
    : '<span>' + esc(ui.nextBoard) + '</span>';
  return '<button type="button" class="mw-nextg" data-r data-goto="' + target + '" style="--i:' + idx + '">' + body +
    '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
}

/* ---------- mount ---------- */
function mount(host, opts) {
  opts = opts || {};
  reduced = !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var data = opts.data || global.MCS_WRAPPED_DATA;
  if (!host || !data) throw new Error('MCSWrapped.mount: need a container and data');
  var ui = data.ui, cos = data.companies;
  var total = cos.length;
  NEXT_CTX = { cos: cos, ui: ui };
  var DEFAULT_ACC = '#f4b942';

  host.innerHTML = '';
  var root = el('div', 'mw');
  root.style.setProperty('--acc', DEFAULT_ACC);
  var scroller = el('div', 'mw-scroll');
  scroller.tabIndex = 0;
  scroller.setAttribute('role', 'region');
  scroller.setAttribute('aria-label', ui.title + ' ' + ui.year);
  root.appendChild(scroller);

  var scenes = []; // {el, kind, ci, pi, pn, acc, chip}
  function add(elm, meta) {
    meta.el = elm; scenes.push(meta); scroller.appendChild(elm);
    return meta;
  }

  /* --- intro --- */
  var intro = scene('intro', DEFAULT_ACC, seq([
    '<div class="mw-kicker" data-r><span class="mw-dot"></span>' + esc(ui.showName) + ' · ' + esc(ui.season) + '</div>',
    '<div class="mw-sign mw-sign-xl" data-r><span>' + esc(ui.title) + '</span></div>',
    '<div class="mw-year" data-r>' + esc(ui.year) + '</div>',
    '<p class="mw-text" data-r>' + esc(String(ui.subtitle).replace('{n}', total)) + '</p>',
    '<div class="mw-hint" data-r><span>' + esc(ui.scrollHint) + '</span><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div>'
  ]), '<div class="mw-curtain l"></div><div class="mw-curtain r"></div><div class="mw-valance"></div>');
  add(intro, { kind: 'intro', ci: null, chip: null, done: 0 });

  /* --- lineup: tonight's guests (preview + navigation) --- */
  var rows = cos.map(function (c, i) {
    var theme = c.theme || (c.highlights.length ? '' : ui.secretGuest);
    return '<button type="button" class="mw-row" data-r data-goto="' + i + '" style="--i:' + (i + 1) +
      ';--acc:' + esc(c.accent || DEFAULT_ACC) + '"><b>' + pad(i + 1) + '</b>' + plate(c, 26) +
      '<span>' + esc(theme) + '</span></button>';
  }).join('');
  add(scene('lineup', DEFAULT_ACC,
    '<div class="mw-sign mw-sign-sm" data-r><span>' + esc(ui.lineupTitle) + '</span></div>' +
    '<p class="mw-text" data-r style="--i:0">' + esc(String(ui.lineupSub).replace('{n}', total)) + '</p>' +
    '<div class="mw-rows">' + rows + '</div>'),
    { kind: 'lineup', ci: null, chip: ui.lineupTitle, acc: DEFAULT_ACC, done: 0 });

  var clapCounts = {};
  var breakAfter = total >= 4 ? Math.ceil(total / 2) - 1 : -1;
  function maybeBreak(ci) {
    if (ci !== breakAfter) return;
    var done = ci + 1, left = total - done;
    var mini = cos.map(function (c, i) {
      return '<span class="mw-mini' + (i > ci ? ' dim' : '') + '" style="--acc:' + esc(c.accent || DEFAULT_ACC) + '">' +
        plate(c, 22) + '</span>';
    }).join('');
    add(scene('break', DEFAULT_ACC,
      '<div class="mw-kicker" data-r><span class="mw-dot"></span>' + esc(ui.breakKicker) + '</div>' +
      '<div class="mw-sign mw-sign-md" data-r style="--i:1"><span>' + esc(ui.breakTitle) + '</span></div>' +
      '<div class="mw-ring" data-r style="--i:2;--p:' + Math.round(done / total * 100) + '"><b>' + done + '<small>/' + total + '</small></b></div>' +
      '<p class="mw-text" data-r style="--i:3">' + esc(String(ui.breakText).replace('{done}', done).replace('{total}', total).replace('{left}', left)) + '</p>' +
      '<div class="mw-minis" data-r style="--i:4">' + mini + '</div>'),
      { kind: 'break', ci: null, chip: ui.breakTitle, acc: DEFAULT_ACC, done: done });
  }

  /* --- companies --- */
  cos.forEach(function (c, ci) {
    var acc = c.accent || DEFAULT_ACC;
    var n = c.highlights.length;
    var per = c.highlights.length ? n + 2 : 2; // episode + beats (+ finale)
    var pi = 0;
    var soon = !c.highlights.length; // company whose content isn't in yet
    var hl = soon ? [{ icon: '🎙️', kicker: ui.soonKicker, title: ui.soonTitle,
      text: String(ui.soonText).replace('{name}', c.name) }] : c.highlights;
    var epLabel = ui.episode + ' ' + pad(ci + 1) + ' / ' + pad(total);

    // episode title card
    var lines = String(c.headline || ui.soonHeadline).split(/(?<=[.!?])\s+/).filter(Boolean);
    var lineHTML = lines.map(function (l, i) {
      var last = i === lines.length - 1;
      return '<span class="mw-line" data-r style="--i:' + (i + 3) + '">' + (last ? '<span class="mw-hl">' + esc(l) + '</span>' : esc(l)) + '</span>';
    }).join('');
    var cue = c.cue || (ci === 0 ? ui.cueFirst : ci === total - 1 ? ui.cueLast : ui.cueNext);
    var ep = scene('episode', acc,
      '<div class="mw-ep" data-r>' + esc(epLabel) + '</div>' +
      '<div class="mw-cue" data-r style="--i:1"><i aria-hidden="true">🎤</i><span>' + esc(cue) + '</span></div>' +
      '<div class="mw-sign' + (c.logo ? ' mw-sign-logo' : '') + '" data-r style="--i:2">' + plate(c, 58) + '</div>' +
      '<h2 class="mw-headline">' + lineHTML + '</h2>');
    add(ep, { kind: 'episode', ci: ci, pi: pi++, pn: per, acc: acc, chip: c.name, company: c.id });

    // highlight beats
    hl.forEach(function (b, bi) {
      var v = ['stat', 'card', 'sign'][bi % 3];
      var kick = '<div class="mw-kicker" data-r><span class="mw-dot"></span>' +
        (b.kicker ? esc(b.kicker) : esc(ui.highlight) + ' ' + pad(bi + 1) + ' / ' + pad(n)) + '</div>';
      var hasBig = b.big != null && b.big !== '';
      var bigHTML = hasBig
        ? '<div class="mw-big" data-size="' + bigSize(b.big) + '" data-r>' + renderBig(b.big) + '</div>'
        : '<div class="mw-icon" data-r><span>' + esc(b.icon || '★') + '</span></div>';
      var label = b.label ? '<div class="mw-label" data-r>' + esc(b.label) + '</div>' : '';
      var title = '<h3 class="mw-title" data-r>' + esc(b.title) + '</h3>';
      var text = '<p class="mw-text" data-r>' + esc(b.text) + '</p>';
      var inner;
      if (v === 'stat') {
        inner = seq([kick, bigHTML, label, title, text]);
      } else if (v === 'card') {
        var badge = hasBig
          ? '<div class="mw-badge" data-size="' + bigSize(b.big) + '">' + renderBig(b.big) + '</div>'
          : '<div class="mw-badge mw-badge-icon">' + esc(b.icon || '★') + '</div>';
        inner = seq([kick]) +
          '<div class="mw-card" data-r style="--i:1">' + badge + label.replace(' data-r', '') + title.replace(' data-r', '') + text.replace(' data-r', '') + '</div>';
      } else {
        inner = seq([kick,
          '<div class="mw-sign mw-sign-sm" data-r><span>' + esc(b.title) + '</span></div>',
          bigHTML, label, text]);
      }
      add(scene('beat v-' + v, acc, inner), { kind: 'beat', ci: ci, pi: pi++, pn: per, acc: acc, chip: c.name, company: c.id, index: bi });
    });

    if (soon) { maybeBreak(ci); return; } // no finale until the real content arrives

    // finale (applause + scoreboard + closing)
    var metrics = c.metrics || [];
    var cols = Math.max(1, Math.min(3, metrics.length));
    var tiles = metrics.map(function (m, i) {
      return '<div class="mw-tile" data-r style="--i:' + (i + 1) + '"><b>' + renderBig(m.value) + '</b><small>' + esc(m.label) + '</small></div>';
    }).join('');
    var fin = scene('finale', acc,
      '<div class="mw-applause" data-r><span>' + esc(ui.applause) + '</span></div>' +
      (tiles ? '<div class="mw-tiles" style="--cols:' + cols + '">' + tiles + '</div>' : '') +
      (c.closing ? '<blockquote class="mw-closing" data-r style="--i:' + (cols + 1) + '">' + esc(c.closing) + '</blockquote>' : '') +
      '<div class="mw-clapwrap" data-r style="--i:' + (cols + 2) + '"><button type="button" class="mw-clap" data-act="clap" data-ci="' + ci + '">' +
        '<span class="mw-clap-i" aria-hidden="true">👏</span><span>' + esc(ui.clap) + '</span><b class="mw-clap-n">0</b></button></div>' +
      nextGuest(ci, cols + 3),
      '<div class="mw-confetti"></div>');
    add(fin, { kind: 'finale', ci: ci, pi: pi++, pn: per, acc: acc, chip: c.name, company: c.id });
    maybeBreak(ci);
  });

  /* =================================================================
     GRAND FINALE: the Year in Review, after every guest has performed
     ================================================================= */
  var yr = data.yearReview || {};
  var accs = cos.map(function (c) { return c.accent || DEFAULT_ACC; });
  // 7-colour aurora, driven by the companies' own brand colours
  root.style.setProperty('--rainbow', 'conic-gradient(from 0deg at 50% 50%, ' + accs.concat(accs[0]).join(', ') + ')');
  root.style.setProperty('--rainbow-lin', 'linear-gradient(90deg, ' + accs.concat(accs[0]).join(', ') + ')');
  function idxOf(id) { for (var k = 0; k < total; k++) if (cos[k].id === id) return k; return -1; }
  function bys(ids, lh) {
    return (ids || []).map(function (id) {
      var k = idxOf(id); if (k < 0) return '';
      return '<span class="mw-by" data-goto="' + k + '" style="--acc:' + esc(accs[k]) + '">' + plate(cos[k], lh) + '</span>';
    }).join('');
  }
  function gradOf(ids) {
    var cs = (ids || []).map(function (id) { var k = idxOf(id); return k < 0 ? null : accs[k]; }).filter(Boolean);
    if (!cs.length) cs = [DEFAULT_ACC];
    if (cs.length === 1) cs.push('color-mix(in srgb, ' + cs[0] + ' 45%, #fff)');
    return cs.join(', ');
  }
  var FX = '<div class="mw-fx"></div>';
  function gscene(sub, inner, extra) { // all grand-finale scenes share the aurora look + "done" progress
    return add(scene('grand ' + sub, DEFAULT_ACC, inner, extra), { kind: 'finale-overview', gf: sub, ci: null, chip: yr.title, acc: DEFAULT_ACC, done: total, fx: sub === 'cover' });
  }
  var K = esc(yr.kicker || '');

  // F1: fireworks cover
  gscene('cover', seq([
    '<div class="mw-kicker" data-r><span class="mw-dot"></span>' + K + '</div>',
    '<div class="mw-sign mw-sign-md" data-r><span>' + esc(yr.title) + '</span></div>',
    '<div class="mw-year" data-r>' + esc(ui.year) + '</div>',
    '<div class="mw-rainbow-text" data-r>' + esc(yr.subtitle || '') + '</div>',
    '<div class="mw-cue" data-r><i aria-hidden="true">🎤</i><span>' + esc(yr.cue) + '</span></div>'
  ]), FX);

  // F2: bento wall, one vibrant card per company
  // 3-column grid: make the first (and last) card double-width so every row is full, whatever the count
  var wideAt = total % 3 === 1 ? [0, total - 1] : total % 3 === 2 ? [0] : [];
  var bento = cos.map(function (c, i) {
    var soon = !c.stat;
    var ink = inkFor(accs[i]);
    var body = soon
      ? '<b class="mw-bq">🎁</b><small>' + esc(ui.soonKicker) + '</small>'
      : '<b>' + renderBig(c.stat.value) + '</b><small>' + esc(c.stat.label) + '</small>';
    return '<button type="button" class="mw-bcard' + (wideAt.indexOf(i) > -1 ? ' wide' : '') + (soon ? ' soon' : '') + '" data-r data-bl="' +
      (soon ? 'xl' : bigSize(c.stat.value)) + '" data-goto="' + i + '" style="--i:' + (i + 1) + ';--acc:' + esc(accs[i]) + ';--ink:' + ink + '">' + plate(c, 14) + body + '</button>';
  }).join('');
  gscene('bento', '<div class="mw-kicker" data-r><span class="mw-dot"></span>' + K + ' · 01 / 03</div>' +
    '<div class="mw-sign mw-sign-sm" data-r style="--i:1"><span>' + esc(yr.bentoTitle) + '</span></div>' +
    '<p class="mw-text" data-r style="--i:1">' + esc(yr.bentoSub) + '</p>' +
    '<div class="mw-bento">' + bento + '</div>');

  // F3: the year in numbers (group level)
  var yTiles = (yr.numbers || []).map(function (n, i) {
    var single = n.by && n.by.length === 1 ? idxOf(n.by[0]) : -1;
    var acc = single > -1 ? accs[single] : DEFAULT_ACC;
    var inner = '<b>' + renderBig(n.value) + '</b><small>' + esc(n.label) + '</small>' +
      (n.note ? '<span class="mw-note">' + esc(n.note) + '</span>' : '');
    return single > -1
      ? '<button type="button" class="mw-tile mw-tile-co" data-r data-goto="' + single + '" style="--i:' + (i + 1) + ';--acc:' + esc(acc) + '">' + inner + '</button>'
      : '<div class="mw-tile mw-tile-yr" data-r style="--i:' + (i + 1) + ';--acc:' + esc(acc) + '">' + inner + '</div>';
  }).join('');
  gscene('numbers', '<div class="mw-kicker" data-r><span class="mw-dot"></span>' + K + ' · 02 / 03</div>' +
    '<div class="mw-sign mw-sign-sm" data-r style="--i:1"><span>' + esc(yr.numbersTitle) + '</span></div>' +
    '<p class="mw-text" data-r style="--i:1">' + esc(yr.numbersSub) + '</p>' +
    '<div class="mw-tiles mw-tiles-board" style="--cols-w:3">' + yTiles + '</div>');

  // F4: four words that defined the year (each word wears its companies' colours)
  var yThemes = (yr.themes || []).map(function (t, i) {
    return '<div class="mw-theme" data-r style="--i:' + (i + 2) + ';--grad:linear-gradient(90deg,' + gradOf(t.by) + ');--gradv:linear-gradient(180deg,' + gradOf(t.by) + ')">' +
      '<div class="mw-theme-top"><b class="mw-theme-w">' + esc(t.word) + '</b><div class="mw-bys">' + bys(t.by, 16) + '</div></div><p>' + esc(t.line) + '</p></div>';
  }).join('');
  gscene('themes', '<div class="mw-kicker" data-r><span class="mw-dot"></span>' + K + ' · 03 / 03</div>' +
    '<div class="mw-sign mw-sign-sm" data-r style="--i:1"><span>' + esc(yr.themesTitle) + '</span></div>' +
    '<div class="mw-themes">' + yThemes + '</div>');

  /* --- credits / sign-off (fireworks again, applause for everyone) --- */
  var credits = cos.map(function (c, i) {
    return '<li data-r data-goto="' + i + '" style="--i:' + (i + 1) + ';--acc:' + esc(accs[i]) + '">' + (c.logo ? plate(c, 26) : '<strong>' + esc(c.name) + '</strong>') + '</li>';
  }).join('');
  var buttons = '<div class="mw-actions" data-r style="--i:' + (total + 4) + '">' +
    '<button type="button" class="mw-btn" data-act="replay">' + esc(ui.replay) + '</button>' +
    (opts.onExit ? '<button type="button" class="mw-btn mw-btn-ghost" data-act="exit">' + esc(ui.exit) + '</button>' : '') +
    '</div>';
  add(scene('credits grand', DEFAULT_ACC,
    '<div class="mw-sign mw-sign-sm" data-r><span>' + esc(ui.creditsTitle) + '</span></div>' +
    '<div class="mw-rainbow-text" data-r style="--i:1">' + esc(ui.finaleLine) + '</div>' +
    '<ul class="mw-roll">' + credits + '</ul>' +
    '<div class="mw-clapwrap" data-r style="--i:' + (total + 2) + '"><button type="button" class="mw-clap mw-clap-all" data-act="clapall">' +
      '<span class="mw-clap-i" aria-hidden="true">👏</span><span>' + esc(ui.clapAll) + '</span><b class="mw-clap-n">0</b></button></div>' +
    '<div class="mw-next" data-r style="--i:' + (total + 3) + '">' + esc(ui.nextEpisode) + '</div>' + buttons, FX),
    { kind: 'credits', ci: null, chip: null, acc: DEFAULT_ACC, done: total, fx: true });

  /* --- top chrome: segmented progress + chip --- */
  var top = el('div', 'mw-top');
  var segWrap = el('div', 'mw-segs');
  var segs = cos.map(function (c, i) {
    var b = el('button', 'mw-seg');
    b.type = 'button';
    b.setAttribute('aria-label', c.name);
    b.style.setProperty('--sa', c.accent || DEFAULT_ACC);
    b.innerHTML = '<i></i>';
    b.addEventListener('click', function () { goto(function (s) { return s.ci === i && s.kind === 'episode'; }); });
    segWrap.appendChild(b);
    return b.firstChild;
  });
  var chip = el('div', 'mw-chip', '<span class="mw-air">ON AIR</span><span class="mw-dot"></span><span class="mw-chip-t"></span>');
  top.appendChild(segWrap); top.appendChild(chip);
  root.appendChild(top);
  host.appendChild(root);

  // auto-fit: a scene whose content is taller than the panel scales down (never below 62%) instead of clipping
  function fit() {
    for (var i = 0; i < scenes.length; i++) {
      var s = scenes[i], inner = s.inner || (s.inner = s.el.querySelector('.mw-inner'));
      var h = s.el.clientHeight, ih = inner.offsetHeight;
      s.el.style.setProperty('--fit', (ih > h && h > 0 ? Math.max(0.62, (h - 4) / ih) : 1).toFixed(3));
    }
  }
  var ro = null;
  if (global.ResizeObserver) { ro = new ResizeObserver(fit); ro.observe(root); }
  requestAnimationFrame(fit);

  // size logo plates by each SVG's real aspect ratio (works for any logo shape)
  Array.prototype.forEach.call(root.querySelectorAll('img.mw-logo'), function (img) {
    function f() { if (img.naturalWidth) { img.style.setProperty('--ar', (img.naturalWidth / img.naturalHeight).toFixed(3)); fit(); } }
    if (img.complete) f(); else img.addEventListener('load', f);
  });

  function goto(pred) {
    for (var i = 0; i < scenes.length; i++) if (pred(scenes[i])) {
      scroller.scrollTo({ top: scenes[i].el.offsetTop, behavior: reduced ? 'auto' : 'smooth' });
      return;
    }
  }

  var current = null, completed = false;
  function setCurrent(s) {
    if (current === s) return;
    current = s;
    root.style.setProperty('--acc', s.acc || DEFAULT_ACC);
    segs.forEach(function (fill, i) {
      var p;
      if (s.ci == null) p = i < (s.done || 0) ? 1 : 0;
      else p = i < s.ci ? 1 : i > s.ci ? 0 : (s.pi + 1) / s.pn;
      fill.style.transform = 'scaleX(' + p + ')';
    });
    chip.classList.toggle('show', !!s.chip);
    if (s.chip) chip.querySelector('.mw-chip-t').textContent = s.chip;
    if (opts.onScene) {
      try { opts.onScene({ kind: s.kind, company: s.company || null, index: s.index == null ? null : s.index }); } catch (e) { /* host hook must not break the show */ }
    }
  }

  function activate(s) {
    if (s.on) return;
    s.on = true;
    s.el.classList.add('in');
    runCounters(s.el);
    if (s.kind === 'finale') confetti(s.el.querySelector('.mw-confetti'), s.acc);
    if (s.fx && !reduced) {
      var layer = s.el.querySelector('.mw-fx');
      burst(layer, accs); setTimeout(function () { if (s.on) burst(layer, accs); }, 380);
      s.fxTimer = setInterval(function () { burst(layer, accs); }, 900);
    }
    if (s.kind === 'credits' && !completed) {
      completed = true; // the viewer saw the whole show: host app can award points here
      if (opts.onComplete) { try { opts.onComplete(); } catch (e) { /* ignore */ } }
    }
  }
  function deactivate(s) {
    if (!s.on && s.seen) return;
    s.on = false; s.seen = true;
    s.el.classList.remove('in');
    resetCounters(s.el);
    var c = s.el.querySelector('.mw-confetti');
    if (c) c.innerHTML = '';
    if (s.fxTimer) { clearInterval(s.fxTimer); s.fxTimer = null; var fl = s.el.querySelector('.mw-fx'); if (fl) fl.innerHTML = ''; }
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var s = scenes.filter(function (x) { return x.el === en.target; })[0];
      if (!s) return;
      if (en.intersectionRatio >= 0.6) { activate(s); setCurrent(s); }
      else if (en.intersectionRatio <= 0.05) deactivate(s);
    });
  }, { root: scroller, threshold: [0, 0.05, 0.6, 1] });
  scenes.forEach(function (s) { io.observe(s.el); });

  // parallax: each scene exposes --rel (-1 above … 0 centred … +1 below) so layers can drift at different speeds
  var ticking = false;
  function parallax() {
    ticking = false;
    var st = scroller.scrollTop, h = scroller.clientHeight || 1;
    for (var i = 0; i < scenes.length; i++) {
      var rel = (i * h - st) / h;
      if (rel > -1.2 && rel < 1.2) scenes[i].el.style.setProperty('--rel', rel.toFixed(3));
    }
  }
  var onScroll = function () {
    if (scroller.scrollTop > 40) root.classList.add('moved');
    if (!reduced && !ticking) { ticking = true; requestAnimationFrame(parallax); }
  };
  scroller.addEventListener('scroll', onScroll, { passive: true });

  function clap(btn) {
    var ci = +btn.dataset.ci, c = cos[ci];
    clapCounts[c.id] = (clapCounts[c.id] || 0) + 1;
    btn.querySelector('.mw-clap-n').textContent = clapCounts[c.id];
    btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
    if (!reduced) {
      var wrap = btn.parentNode;
      for (var k = 0; k < 4; k++) {
        var f = el('i', 'mw-float', '👏');
        f.style.setProperty('--fx', Math.round(Math.random() * 90 - 45) + 'px');
        f.style.setProperty('--fd', (k * 0.06).toFixed(2) + 's');
        wrap.appendChild(f);
        setTimeout(function (n) { return function () { if (n.parentNode) n.parentNode.removeChild(n); }; }(f), 1300);
      }
    }
    if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) { /* ignore */ } }
    if (opts.onApplause) {
      try { opts.onApplause({ company: c.id, count: clapCounts[c.id] }); } catch (e) { /* host hook must not break the show */ }
    }
  }

  var allClaps = 0;
  function clapAll(btn) { // one clap for the whole show: colourful burst + host hook
    allClaps++;
    btn.querySelector('.mw-clap-n').textContent = allClaps;
    btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
    var layer = btn.closest('.mw-scene').querySelector('.mw-fx');
    if (layer && !reduced) { burst(layer, accs, { x: 50, y: 62 }); burst(layer, accs); burst(layer, accs); }
    if (navigator.vibrate) { try { navigator.vibrate([10, 30, 10]); } catch (e) { /* ignore */ } }
    if (opts.onApplause) { try { opts.onApplause({ company: 'all', count: allClaps }); } catch (e) { /* ignore */ } }
  }

  root.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : e.target.parentNode;
    var g = t.closest('[data-goto]');
    if (g) {
      var v = g.dataset.goto;
      goto(function (s) { return v === 'board' ? s.gf === 'cover' : (s.kind === 'episode' && s.ci === +v); });
      return;
    }
    var b = t.closest('[data-act]');
    if (!b) return;
    if (b.dataset.act === 'clap') clap(b);
    if (b.dataset.act === 'clapall') clapAll(b);
    if (b.dataset.act === 'replay') scroller.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    if (b.dataset.act === 'exit' && opts.onExit) opts.onExit();
  });

  try { scroller.focus({ preventScroll: true }); } catch (e) { /* ignore */ }

  return {
    el: root,
    scrollToTop: function () { scroller.scrollTo({ top: 0, behavior: 'auto' }); },
    destroy: function () {
      io.disconnect();
      if (ro) ro.disconnect();
      scroller.removeEventListener('scroll', onScroll);
      scenes.forEach(function (s) { resetCounters(s.el); });
      host.innerHTML = '';
    }
  };
}

export { mount };
