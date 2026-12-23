/* Portfolio app. All text, images and settings live in /content/*.json,
   which you edit from the admin page (/admin). You shouldn't need to touch this file. */
(function () {
  'use strict';

  var FONTS = {
    inter:     { css: 'Inter:wght@400;500;600', body: "'Inter',system-ui,sans-serif" },
    grotesk:   { css: 'Space+Grotesk:wght@400;500;600', body: "'Space Grotesk',system-ui,sans-serif" },
    dm:        { css: 'DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600', body: "'DM Sans',system-ui,sans-serif" },
    plex:      { css: 'IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400', body: "'IBM Plex Sans',system-ui,sans-serif", label: "'IBM Plex Mono',ui-monospace,monospace" },
    serif:     { css: 'Instrument+Serif&family=Inter:wght@400;500;600', body: "'Inter',system-ui,sans-serif", display: "'Instrument Serif',Georgia,serif" },
    syne:      { css: 'Syne:wght@500;600&family=Inter:wght@400;500', body: "'Inter',system-ui,sans-serif", display: "'Syne',system-ui,sans-serif" },
    helvetica: { css: null, body: "'Helvetica Neue',Helvetica,Arial,sans-serif" }
  };

  var app = document.getElementById('app');
  var preview = document.getElementById('preview');
  var S, P, view = '';

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function inline(s) {
    return esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|mailto:[^)\s]+|[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  }
  // Tiny markdown: paragraphs, "- " bullet lists, **bold**, *italic*, [link](url)
  function md(text) {
    var out = [], para = [], list = [];
    function flushP() { if (para.length) { out.push('<p>' + para.map(inline).join('<br>') + '</p>'); para = []; } }
    function flushL() { if (list.length) { out.push('<ul>' + list.map(function (l) { return '<li>' + inline(l) + '</li>'; }).join('') + '</ul>'); list = []; } }
    String(text || '').split(/\r?\n/).forEach(function (line) {
      var t = line.trim();
      if (!t) { flushP(); flushL(); return; }
      if (/^[-•*]\s+/.test(t)) { flushP(); list.push(t.replace(/^[-•*]\s+/, '')); }
      else { flushL(); para.push(t); }
    });
    flushP(); flushL();
    return out.join('');
  }
  function url(u) { return esc(u || ''); }
  function ratioNum(r) {
    var m = String(r || '4/5').split('/');
    var n = parseFloat(m[0]) / parseFloat(m[1] || 1);
    return isFinite(n) && n > 0 ? n : 0.8;
  }
  function cats(p) { return Array.isArray(p.categories) ? p.categories : (p.categories ? [p.categories] : []); }
  function visible() { return (P || []).filter(function (p) { return p && p.visible !== false && p.id; }); }
  function getJSON(path) {
    if (window.__CONTENT__ && window.__CONTENT__[path]) return Promise.resolve(window.__CONTENT__[path]);
    return fetch(path, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(path + ' ' + r.status);
      return r.json();
    });
  }
  function imgTag(src, alt, eager) {
    return '<img src="' + url(src) + '" alt="' + esc(alt) + '"' + (eager ? '' : ' loading="lazy"') +
      ' decoding="async" onload="this.classList.add(\'ready\')" onerror="this.classList.add(\'ready\')">';
  }

  /* ---------- theme ---------- */
  function applyTheme(t) {
    t = t || {};
    var f = FONTS[t.font] || FONTS.inter;
    var r = document.documentElement.style;
    r.setProperty('--bg', t.background || '#ffffff');
    r.setProperty('--fg', t.text || '#0a0a0a');
    r.setProperty('--muted', t.muted || '#8c8c8c');
    r.setProperty('--accent', t.accent || t.text || '#0a0a0a');
    r.setProperty('--fs', (parseFloat(t.size) || 14) + 'px');
    r.setProperty('--font', f.body);
    r.setProperty('--display', f.display || f.body);
    r.setProperty('--label', f.label || f.body);
    var old = document.getElementById('gfont');
    if (old) old.remove();
    if (f.css) {
      var l = document.createElement('link');
      l.id = 'gfont'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=' + f.css + '&display=swap';
      document.head.appendChild(l);
    }
  }

  /* ---------- shared pieces ---------- */
  function navHTML(active) {
    var n = S.nav || {}, pr = S.profile || {};
    return '<nav class="nav" aria-label="Main">' +
      '<a href="#" class="' + (active === 'works' ? 'on' : '') + '">' + esc(n.works || 'Works') + '</a>' +
      '<a href="#about">' + esc(n.about || 'About') + '</a>' +
      (pr.cv ? '<a href="' + url(pr.cv) + '" target="_blank" rel="noopener">' + esc(n.cv || 'CV') + '</a>' : '') +
      '<a href="#contact">' + esc(n.contact || 'Contact') + '</a>' +
      '</nav>';
  }
  function helloHTML() {
    var pr = S.profile || {}, style = (S.theme || {}).hello_style || 'large';
    if (style === 'logo' && pr.logo) return '<a class="hello" href="#" aria-label="' + esc(pr.name) + ' home">' + imgTag(pr.logo, pr.name, true) + '</a>';
    if (style === 'name') return '<a class="hello small" href="#">' + esc(pr.name) + '</a>';
    return '<a class="hello" href="#" aria-label="' + esc(pr.name) + ' home">' + esc(pr.hello || 'Hi!') + '</a>';
  }
  function footerHTML() {
    var pr = S.profile || {};
    return '<footer><span>© ' + new Date().getFullYear() + ' ' + esc(pr.name) + '</span><span>' + esc(pr.location || '') + '</span></footer>';
  }

  /* ---------- home ---------- */
  function cardHTML(p, layout) {
    var c = cats(p), r = p.ratio || '4/5';
    var meta = [p.label, p.year].filter(Boolean).join(' — ');
    if (layout === 'list') {
      return '<a class="card" href="#/' + encodeURIComponent(p.id) + '" data-cats="' + esc(c.join(' ')) + '" data-img="' + url(p.cover) + '">' +
        '<span class="t">' + esc(p.title) + '</span><span class="m">' + esc(p.label || '') + '</span>' +
        '<span class="s">' + esc(p.summary || '') + '</span><span class="y">' + esc(p.year || '') + '</span></a>';
    }
    return '<a class="card s-' + esc(p.size || 'M') + ' o-' + esc(p.offset || 'top') + '" href="#/' + encodeURIComponent(p.id) + '" data-cats="' + esc(c.join(' ')) +
      '" style="--r:' + esc(r) + ';--rn:' + ratioNum(r) + '">' +
      '<div class="cap"><span class="t">' + esc(p.title) + '</span><span class="m">' + esc(meta) + '</span></div>' +
      '<div class="img">' + imgTag(p.cover, p.title) + '</div></a>';
  }
  function filtersHTML(list) {
    var f = S.filters || {};
    if (f.show === false) return '<div class="filters"></div>';
    var nB = list.filter(function (p) { return cats(p).indexOf('business') > -1; }).length;
    var nD = list.filter(function (p) { return cats(p).indexOf('design') > -1; }).length;
    function b(k, label, n, on) { return '<button type="button" data-f="' + k + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(label) + '<sup>' + n + '</sup></button>'; }
    return '<div class="filters" role="group" aria-label="Filter works">' +
      b('all', f.all || 'All', list.length, true) +
      (nB ? b('business', f.business || 'Brand & Business', nB) : '') +
      (nD ? b('design', f.design || 'Design', nD) : '') + '</div>';
  }
  function renderHome() {
    var pr = S.profile || {}, layout = (S.theme || {}).works_layout || 'strip', list = visible();
    document.title = (S.meta && S.meta.title) || pr.name || 'Portfolio';
    var exp = (S.experience || []).map(function (e) {
      return '<div class="row"><span>' + esc(e.years) + '</span><span><b>' + esc(e.role) + '</b><i>' + esc(e.org) + '</i></span></div>';
    }).join('');
    var tags = (S.services || []).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('');
    var c = S.contact || {};
    app.innerHTML =
      '<header class="top">' +
        '<div class="hello-wrap">' + helloHTML() + '</div>' +
        navHTML('works') +
        '<div class="intro"><h2>' + esc(pr.about_heading || 'About me') + '</h2><p>' + inline(pr.intro) + '</p>' +
          (pr.availability ? '<p class="avail"><span class="dot"></span>' + esc(pr.availability) + '</p>' : '') + '</div>' +
        filtersHTML(list) +
      '</header>' +
      '<main>' +
        '<section id="works" class="works ' + esc(layout) + '" aria-label="Works">' +
          list.map(function (p) { return cardHTML(p, layout); }).join('') + (layout === 'strip' ? '<span class="end"></span>' : '') +
        '</section>' +
        '<section id="about" class="about">' +
          '<h2>' + esc((S.nav && S.nav.about) || 'About') + '</h2><div></div>' +
          '<div class="exp">' + exp + '</div>' +
          '<div class="side">' +
            (tags ? '<h3>What I do</h3><div class="tags">' + tags + '</div>' : '') +
            (pr.location ? '<h3>Based in</h3><p class="muted">' + esc(pr.location) + '</p>' : '') +
            (pr.cv ? '<h3>CV</h3><a class="btn" href="' + url(pr.cv) + '" target="_blank" rel="noopener">Download PDF ↓</a>' : '') +
          '</div>' +
        '</section>' +
        '<section id="contact" class="contact">' +
          '<h2>' + esc(c.heading || 'Let’s work together') + '</h2>' +
          (c.text ? '<p>' + inline(c.text) + '</p>' : '') +
          (pr.email ? '<a class="mail" href="mailto:' + url(pr.email) + '">' + esc(pr.email) + '</a>' : '') +
          '<div class="links">' +
            (pr.linkedin ? '<a href="' + url(pr.linkedin) + '" target="_blank" rel="noopener">LinkedIn ↗</a>' : '') +
            (pr.instagram ? '<a href="' + url(pr.instagram) + '" target="_blank" rel="noopener">Instagram ↗</a>' : '') +
            (pr.cv ? '<a href="' + url(pr.cv) + '" target="_blank" rel="noopener">CV ↓</a>' : '') +
          '</div>' +
        '</section>' +
      '</main>' + footerHTML();
    wireFilters();
    if (layout === 'strip') wireStrip();
    if (layout === 'list') wireList();
    view = 'home';
  }
  function wireFilters() {
    var btns = app.querySelectorAll('.filters button');
    Array.prototype.forEach.call(btns, function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-f');
        Array.prototype.forEach.call(btns, function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        Array.prototype.forEach.call(app.querySelectorAll('.works .card'), function (c) {
          var cs = (c.getAttribute('data-cats') || '').split(' ');
          c.classList.toggle('hide', f !== 'all' && cs.indexOf(f) === -1);
        });
        var w = app.querySelector('.works.strip');
        if (w) { if (w.classList.contains('auto')) w.dispatchEvent(new Event('filterchange')); else w.scrollTo({ left: 0, behavior: 'smooth' }); }
      });
    });
  }
  var SPEEDS = { slow: 22, medium: 38, fast: 64 }; // pixels per second
  var stopAuto = null;

  function wireStrip() {
    var s = app.querySelector('.works.strip');
    if (!s) return;
    var speed = SPEEDS[(S.theme || {}).auto_scroll];
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (speed && !reduced) autoStrip(s, speed);
    else wheelStrip(s);
  }

  // Endless, slowly moving strip. Pauses while the mouse is over it or a finger is on it.
  function autoStrip(s, speed) {
    var originals = Array.prototype.slice.call(s.querySelectorAll('.card'));
    var end = s.querySelector('.end'); if (end) end.remove();
    for (var k = 0; k < 3; k++) {              // extra copies so the loop never runs out
      originals.forEach(function (c) {
        var d = c.cloneNode(true);
        d.setAttribute('aria-hidden', 'true'); d.setAttribute('tabindex', '-1'); d.classList.add('clone');
        s.appendChild(d);
      });
    }
    s.classList.add('auto');
    var pos = 0, setW = 0, paused = false, hold = 0, last = 0, raf = 0, touchTimer = 0;
    function measure() {
      var first = s.querySelector('.card:not(.hide)');
      var firstClone = s.querySelector('.card.clone:not(.hide)');
      setW = first && firstClone ? firstClone.offsetLeft - first.offsetLeft : 0;
    }
    function wrap() {                         // keep the view inside the second copy, so it can move both ways
      if (!setW) return;
      while (pos >= setW * 2) pos -= setW;
      while (pos < setW) pos += setW;
    }
    function tick(t) {
      raf = requestAnimationFrame(tick);
      var dt = last ? Math.min((t - last) / 1000, 0.1) : 0; last = t;
      if (window.innerWidth <= 700 || !setW) return;
      if (paused || t < hold) { pos = s.scrollLeft; wrap(); return; }
      pos += speed * dt; wrap();
      s.scrollLeft = pos;
    }
    s.addEventListener('mouseenter', function () { paused = true; });
    s.addEventListener('mouseleave', function () { paused = false; pos = s.scrollLeft; });
    s.addEventListener('touchstart', function () { paused = true; clearTimeout(touchTimer); }, { passive: true });
    s.addEventListener('touchend', function () { touchTimer = setTimeout(function () { paused = false; }, 2500); }, { passive: true });
    s.addEventListener('focusin', function () { paused = true; });
    s.addEventListener('focusout', function () { paused = false; });
    // Sideways swipes or trackpad scrolls move it by hand; it carries on by itself shortly after.
    s.addEventListener('scroll', function () {
      if (Math.abs(s.scrollLeft - pos) > 2) {
        hold = performance.now() + 1500; pos = s.scrollLeft;
        if (setW && (pos >= setW * 2 || pos < setW)) { wrap(); s.scrollLeft = pos; }
      }
    }, { passive: true });
    s.addEventListener('filterchange', function () { requestAnimationFrame(function () { measure(); pos = setW; s.scrollLeft = pos; }); });
    window.addEventListener('resize', measure);
    Array.prototype.forEach.call(s.querySelectorAll('img'), function (im) { im.addEventListener('load', measure); });
    measure(); pos = setW; s.scrollLeft = pos;
    raf = requestAnimationFrame(tick);
    stopAuto = function () { cancelAnimationFrame(raf); window.removeEventListener('resize', measure); clearTimeout(touchTimer); };
  }

  // Without auto-scroll: the mouse wheel moves the strip sideways, then the page carries on at the end.
  function wheelStrip(s) {
    s.addEventListener('wheel', function (e) {
      if (window.innerWidth <= 700 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      var max = s.scrollWidth - s.clientWidth;
      if ((e.deltaY > 0 && s.scrollLeft < max - 1) || (e.deltaY < 0 && s.scrollLeft > 1)) {
        e.preventDefault();
        s.scrollLeft += e.deltaY;
      }
    }, { passive: false });
  }
  function wireList() {
    var img = preview.querySelector('img');
    Array.prototype.forEach.call(app.querySelectorAll('.works.list .card'), function (c) {
      c.addEventListener('mouseenter', function () { img.src = c.getAttribute('data-img'); preview.classList.add('on'); });
      c.addEventListener('mouseleave', function () { preview.classList.remove('on'); });
      c.addEventListener('mousemove', function (e) { preview.style.transform = 'translate(' + (e.clientX + 24) + 'px,' + (e.clientY - 80) + 'px)'; });
    });
  }

  /* ---------- project page ---------- */
  function renderProject(id) {
    var list = visible(), i = -1;
    list.forEach(function (p, k) { if (p.id === id) i = k; });
    if (i < 0) { location.hash = ''; return; }
    var p = list[i], prev = list[(i - 1 + list.length) % list.length], next = list[(i + 1) % list.length];
    var f = S.filters || {};
    var catLabel = { business: f.business || 'Brand & Business', design: f.design || 'Design' };
    document.title = p.title + ' — ' + ((S.profile && S.profile.name) || 'Portfolio');
    var blocks = (p.blocks || []).map(function (b) {
      return '<section>' + (b.heading ? '<h3>' + esc(b.heading) + '</h3>' : '') + '<div class="md">' + md(b.text) + '</div></section>';
    }).join('');
    var metrics = (p.metrics || []).filter(function (m) { return m && m.value; }).map(function (m) {
      return '<div class="metric"><b>' + esc(m.value) + '</b><span>' + esc(m.label) + '</span></div>';
    }).join('');
    var gal = (p.gallery || []).filter(function (g) { return g && g.image; }).map(function (g, k) {
      return '<figure class="' + (g.wide ? 'wide' : '') + '"><div class="img">' + imgTag(g.image, g.caption || p.title, k < 2) + '</div>' +
        (g.caption ? '<figcaption>' + esc(g.caption) + '</figcaption>' : '') + '</figure>';
    }).join('');
    var links = (p.links || []).filter(function (l) { return l && l.url; }).map(function (l) {
      return '<a href="' + url(l.url) + '" target="_blank" rel="noopener">' + esc(l.label || l.url) + ' ↗</a>';
    }).join('');
    app.innerHTML =
      '<header class="top ptop">' + navHTML('works') +
        '<div class="ptitle"><h1>' + esc(p.title) + '</h1>' +
          '<p>' + esc([p.label, p.year].filter(Boolean).join(' — ')) + '</p>' +
          (p.role ? '<p>' + esc(p.role) + '</p>' : '') +
          '<div class="cats">' + cats(p).map(function (c) { return '<span>' + esc(catLabel[c] || c) + '</span>'; }).join('') + '</div></div>' +
        '<div class="blocks">' + blocks + '</div>' +
        '<a class="back" href="#">← All works</a>' +
      '</header>' +
      '<main>' +
        (metrics ? '<section class="metrics" aria-label="Results">' + metrics + '</section>' : '') +
        (gal ? '<section class="gallery g-' + esc(p.gallery_layout || 'grid') + '">' + gal + '</section>' : '') +
        (links ? '<section class="plinks">' + links + '</section>' : '') +
        '<nav class="pnext" aria-label="More projects">' +
          '<a href="#/' + encodeURIComponent(prev.id) + '">← ' + esc(prev.title) + '</a>' +
          '<a class="mid" href="#">All works</a>' +
          '<a href="#/' + encodeURIComponent(next.id) + '">' + esc(next.title) + ' →</a>' +
        '</nav>' +
      '</main>' + footerHTML();
    view = 'project:' + id;
    window.scrollTo(0, 0);
  }

  /* ---------- routing: #/project-id opens a project, #about etc. scroll on the home page ---------- */
  function route() {
    preview.classList.remove('on');
    var h0 = location.hash || '';
    if (stopAuto && (/^#\//.test(h0) || view !== 'home')) { stopAuto(); stopAuto = null; }
    var h = location.hash || '';
    var m = h.match(/^#\/(.+)$/);
    if (m) { renderProject(decodeURIComponent(m[1])); return; }
    if (view !== 'home') renderHome();
    var target = h.length > 1 ? document.getElementById(h.slice(1)) : null;
    if (target) setTimeout(function () { target.scrollIntoView({ behavior: 'smooth' }); }, 30);
    else window.scrollTo(0, 0);
  }

  Promise.all([getJSON('content/site.json'), getJSON('content/projects.json')]).then(function (r) {
    S = r[0] || {};
    P = (r[1] && r[1].projects) || [];
    applyTheme(S.theme);
    var d = document.querySelector('meta[name=description]');
    if (d && S.meta) d.setAttribute('content', S.meta.description || '');
    route();
    window.addEventListener('hashchange', route);
    requestAnimationFrame(function () { app.classList.remove('loading'); });
  }).catch(function (e) {
    app.classList.remove('loading');
    app.innerHTML = '<p style="padding:24px">Couldn’t load the site content (' + esc(e.message) + '). If you opened index.html straight from your computer, use a local server or the live site instead.</p>';
  });
})();
