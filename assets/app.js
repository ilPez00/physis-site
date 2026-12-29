// Physis site islands. No framework. Progressive: everything degrades to plain links.
(function () {
  'use strict';
  var data = {};
  try { data = JSON.parse(document.getElementById('graph-data').textContent); } catch (e) {}
  var NODES = data.nodes || [], EDGES = data.edges || [];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- command palette (Cmd/Ctrl+K) ----------
  // (causal nav pill toggle for touch/click)
  var cToggle = document.querySelector('[data-causal-toggle]');
  var cNav = document.querySelector('[data-causal]');
  if (cToggle && cNav) cToggle.addEventListener('click', function(){ var open = cNav.getAttribute('data-open') === 'true'; cNav.setAttribute('data-open', String(!open)); cToggle.setAttribute('aria-expanded', String(!open)); });
  var cp = document.querySelector('[data-cp]');
  var cpInput = document.querySelector('[data-cp-input]');
  var cpList = document.querySelector('[data-cp-list]');
  function openCp() { if (!cp) return; cp.dataset.open = 'true'; cp.setAttribute('aria-hidden', 'false'); cpInput.value = ''; renderCp(''); cpInput.focus(); }
  function closeCp() { if (!cp) return; cp.dataset.open = 'false'; cp.setAttribute('aria-hidden', 'true'); }
  function renderCp(q) {
    q = q.trim().toLowerCase();
    var hits = NODES.filter(function (n) { return !q || (n.t + ' ' + n.s + ' ' + n.y).toLowerCase().indexOf(q) > -1; }).slice(0, 40);
    cpList.innerHTML = hits.map(function (n) { return '<li><a href="' + n.u + '"><span class="t">' + n.y + '</span><span><strong>' + n.t + '</strong><br><span class="dim" style="font-size:.82rem">' + n.s + '</span></span></a></li>'; }).join('') || '<li class="dim" style="padding:.8rem">no match</li>';
  }
  if (cp) {
    document.querySelectorAll('[data-cmdk]').forEach(function (b) { b.addEventListener('click', openCp); });
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); cp.dataset.open === 'true' ? closeCp() : openCp(); }
      if (e.key === 'Escape') closeCp();
    });
    cp.addEventListener('click', function (e) { if (e.target === cp) closeCp(); });
    cpInput.addEventListener('input', function () { renderCp(cpInput.value); });
  }

  // ---------- minimap (site graph) ----------
  var mm = document.querySelector('[data-minimap]');
  if (mm && NODES.length) {
    var W = 240, H = 150, cols = 9, i = 0;
    var pts = NODES.map(function (n, k) { var c = k % cols, r = Math.floor(k / cols); return { x: 14 + c * (W - 28) / (cols - 1), y: 14 + r * (H - 28) / Math.ceil(NODES.length / cols), n: n }; });
    var pos = {}; pts.forEach(function (p) { pos[p.n.id] = p; });
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Site graph"><g stroke="rgba(247,241,232,.18)" stroke-width=".6">';
    EDGES.forEach(function (e) { var a = pos[e.s], b = pos[e.t]; if (a && b) svg += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"/>'; });
    svg += '</g>';
    pts.forEach(function (p) { svg += '<a href="' + p.n.u + '"><circle cx="' + p.x + '" cy="' + p.y + '" r="2.6" fill="' + (p.n.st === 'roadmap' ? '#8a8296' : p.n.st === 'repo' ? '#b89aff' : '#d4af37') + '"/></a>'; });
    svg += '</svg>';
    mm.querySelector('span').innerHTML = svg;
  }

  // ---------- explorer filter ----------
  var fexp = document.querySelector('[data-explorer]');
  var fbtns = document.querySelectorAll('[data-filter] button');
  var activeType = 'all';
  function applyExplorer() {
    var q = fexp ? fexp.value.trim().toLowerCase() : '';
    document.querySelectorAll('[data-group]').forEach(function (g) {
      var t = g.getAttribute('data-group');
      var show = activeType === 'all' || activeType === t;
      var any = false;
      g.querySelectorAll('[data-node]').forEach(function (c) {
        var hit = show && (!q || c.getAttribute('data-search').indexOf(q) > -1);
        c.style.display = hit ? '' : 'none'; if (hit) any = true;
      });
      g.style.display = any ? '' : 'none';
    });
  }
  fbtns.forEach(function (b) { b.addEventListener('click', function () { activeType = b.getAttribute('data-type'); fbtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); applyExplorer(); }); });
  if (fexp) fexp.addEventListener('input', applyExplorer);

  // ---------- scroll reveal ----------
  var rev = document.querySelectorAll('.reveal');
  if (rev.length) {
    if (reduce || !('IntersectionObserver' in window)) { rev.forEach(function(el){ el.classList.add('seen'); }); }
    else {
      var io = new IntersectionObserver(function(entries){ entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('seen'); io.unobserve(en.target);} }); }, {threshold:0.12});
      rev.forEach(function(el){ io.observe(el); });
    }
  }

  // ---------- scrollspy (causal nav highlights current section) ----------
  var spyLinks = document.querySelectorAll('.causal-panel a[href^="#"], .causal-panel a[href*="#"]');
  var sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
  function onScrollSpy(){
    var y = window.scrollY + 140, cur = null;
    sections.forEach(function(sec){ if(sec.offsetTop <= y) cur = sec.id; });
    spyLinks.forEach(function(a){
      var h = a.getAttribute('href') || '';
      var id = h.indexOf('#')>-1 ? h.split('#')[1] : '';
      var on = id && id === cur;
      a.style.color = on ? 'var(--evidence)' : '';
      a.style.background = on ? 'rgba(212,175,55,.08)' : '';
    });
  }
  if(sections.length){ window.addEventListener('scroll', onScrollSpy, {passive:true}); onScrollSpy(); }

  // ---------- copy buttons ----------
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-copy');
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { var o = b.textContent; b.textContent = 'copied'; setTimeout(function () { b.textContent = o; }, 1400); }).catch(function () {});
    });
  });

  // ---------- atlas (canvas force graph) ----------
  var root = document.querySelector('[data-atlas]');
  if (!root) return;
  var cv = root.querySelector('[data-atlas-canvas]'), ctx = cv.getContext('2d');
  var panel = root.querySelector('[data-atlas-panel]'), panelBody = root.querySelector('[data-atlas-panel-body]');
  var searchEl = root.querySelector('[data-atlas-search]');
  var state = { layout: 'radial', selected: null, pinned: {}, pathMode: false, pathFrom: null, pathTo: null, path: [], history: [], hover: null };
  var V = NODES.map(function (n, k) { var a = (k / NODES.length) * Math.PI * 2; return Object.assign({}, n, { x: 0, y: 0, vx: 0, vy: 0, r: 5, deg: 0 }); });
  var idx = {}; V.forEach(function (v) { idx[v.id] = v; });
  var L = EDGES.map(function (e) { return { s: idx[e.s], t: idx[e.t], p: e.p, d: e.d }; }).filter(function (e) { return e.s && e.t; });
  L.forEach(function (e) { e.s.deg++; e.t.deg++; });
  var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  function size() { var b = cv.getBoundingClientRect(); W = b.width; H = b.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); window.addEventListener('resize', size);

  function radialR(v) { var m = Math.max(120, H / 2 - 46); return v.y === 'Capability' ? m * 0.38 : v.y === 'Interface' ? m * 0.68 : m * 0.98; }
  function seed() {
    V.forEach(function (v, k) {
      var a = (k / V.length) * Math.PI * 2, r = state.layout === 'radial' ? radialR(v) : 60 + (k % 9) * 22;
      v.x = W / 2 + Math.cos(a) * r; v.y = H / 2 + Math.sin(a) * r; v.vx = v.vy = 0;
    });
  }
  seed();

  function tick() {
    if (state.layout === 'radial') {
      V.forEach(function (v, k) { var a = (k / V.length) * Math.PI * 2, r = radialR(v); v.x += (W / 2 + Math.cos(a) * r - v.x) * 0.08; v.y += (H / 2 + Math.sin(a) * r - v.y) * 0.08; });
      return;
    }
    for (var i = 0; i < V.length; i++) for (var j = i + 1; j < V.length; j++) {
      var a = V[i], b = V[j], dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy + 0.01, f = 240 / d2;
      a.vx -= dx * f; a.vy -= dy * f; b.vx += dx * f; b.vy += dy * f;
    }
    L.forEach(function (e) { var dx = e.t.x - e.s.x, dy = e.t.y - e.s.y, d = Math.sqrt(dx * dx + dy * dy) || 1, f = (d - 58) * 0.02; e.s.vx += dx / d * f; e.s.vy += dy / d * f; e.t.vx -= dx / d * f; e.t.vy -= dy / d * f; });
    var pad = 26;
    V.forEach(function (v) { v.vx += (W / 2 - v.x) * 0.02; v.vy += (H / 2 - v.y) * 0.02; if (state.pinned[v.id]) { v.vx = v.vy = 0; return; } v.x += v.vx * 0.5; v.y += v.vy * 0.5; v.vx *= 0.84; v.vy *= 0.84; if (v.x < pad) { v.x = pad; v.vx = 0; } if (v.x > W - pad) { v.x = W - pad; v.vx = 0; } if (v.y < pad) { v.y = pad; v.vy = 0; } if (v.y > H - pad) { v.y = H - pad; v.vy = 0; } });
  }

  var col = { implemented: '#b89aff', demonstrated: '#d4af37', verified: '#3fbf7f', experimental: '#ffb454', roadmap: '#8a8296', repo: '#b89aff' };
  function draw() {
    ctx.clearRect(0, 0, W, H);
    var onPath = {}; state.path.forEach(function (id) { onPath[id] = 1; });
    L.forEach(function (e) {
      var hot = (state.selected && (e.s.id === state.selected || e.t.id === state.selected)) || (onPath[e.s.id] && onPath[e.t.id]);
      ctx.strokeStyle = hot ? 'rgba(212,175,55,.85)' : 'rgba(247,241,232,.12)'; ctx.lineWidth = hot ? 1.4 : 0.7;
      ctx.beginPath(); ctx.moveTo(e.s.x, e.s.y); ctx.lineTo(e.t.x, e.t.y); ctx.stroke();
      if (hot) { ctx.fillStyle = 'rgba(212,175,55,.9)'; ctx.font = '600 9px "JetBrains Mono",monospace'; ctx.fillText(e.p, (e.s.x + e.t.x) / 2, (e.s.y + e.t.y) / 2 - 3); }
    });
    V.forEach(function (v) {
      var sel = v.id === state.selected, hov = v.id === state.hover, near = state.selected && (L.some(function (e) { return (e.s.id === state.selected && e.t.id === v.id) || (e.t.id === state.selected && e.s.id === v.id); }));
      var r = (sel ? 10 : hov ? 9 : 5.5) + Math.min(v.deg, 8) * 0.7;
      ctx.beginPath(); ctx.arc(v.x, v.y, r, 0, 6.283); ctx.fillStyle = onPath[v.id] ? '#fff' : (col[v.st] || '#b89aff'); ctx.globalAlpha = state.selected && !sel && !near && !onPath[v.id] ? 0.28 : 1; ctx.fill(); ctx.globalAlpha = 1;
      if (sel) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.stroke(); }
      if (sel || hov || near || v.deg > 6) { ctx.fillStyle = 'rgba(247,241,232,.92)'; ctx.font = '600 10px Archivo,sans-serif'; ctx.fillText(v.t, v.x + r + 4, v.y + 3); }
    });
  }
  var raf; (function loop() { if (!reduce) tick(); draw(); raf = requestAnimationFrame(loop); })();

  function at(mx, my) { var best = null, bd = 1e9; V.forEach(function (v) { var d = (v.x - mx) * (v.x - mx) + (v.y - my) * (v.y - my); if (d < bd) { bd = d; best = v; } }); return bd < 400 ? best : null; }
  cv.addEventListener('pointermove', function (e) { var b = cv.getBoundingClientRect(); state.hover = (at(e.clientX - b.left, e.clientY - b.top) || {}).id || null; cv.style.cursor = state.hover ? 'pointer' : 'grab'; });
  cv.addEventListener('click', function (e) {
    var b = cv.getBoundingClientRect(), v = at(e.clientX - b.left, e.clientY - b.top); if (!v) return;
    if (state.pathMode) { if (!state.pathFrom) { state.pathFrom = v.id; } else { state.pathTo = v.id; state.path = shortest(state.pathFrom, state.pathTo); } }
    else { if (state.selected) state.history.push(state.selected); state.selected = v.id; }
    show(v); location.hash = v.id;
  });
  cv.addEventListener('dblclick', function (e) { var b = cv.getBoundingClientRect(), v = at(e.clientX - b.left, e.clientY - b.top); if (v) location.href = v.u; });

  function show(v) {
    var ins = L.filter(function (e) { return e.t.id === v.id; }), outs = L.filter(function (e) { return e.s.id === v.id; });
    panelBody.innerHTML = '<p class="eyebrow" style="margin:0 0 .4rem">' + v.y + ' · ' + v.st + '</p><h4>' + v.t + '</h4><p class="dim" style="font-size:.86rem;margin:.4rem 0 .8rem">' + v.s + '</p>' +
      '<div style="display:grid;gap:.35rem">' + outs.concat(ins).slice(0, 10).map(function (e) { var o = e.s.id === v.id ? e.t : e.s; return '<a class="g" href="' + o.u + '" style="font-size:.84rem">' + e.p + ' → ' + o.t + '</a>'; }).join('') + '</div>' +
      '<p style="margin-top:.9rem"><a class="btn gold" href="' + v.u + '" style="min-height:38px;padding:0 1rem;font-size:.82rem">Open node →</a></p>';
    panel.hidden = false;
  }
  root.querySelector('[data-atlas-close]').addEventListener('click', function () { panel.hidden = true; state.selected = null; });
  root.querySelector('[data-atlas-back]').addEventListener('click', function () { state.selected = state.history.pop() || null; var v = idx[state.selected]; if (v) show(v); });
  root.querySelector('[data-atlas-reset]').addEventListener('click', function () { state.selected = null; state.pinned = {}; state.path = []; state.pathMode = false; state.pathFrom = state.pathTo = null; panel.hidden = true; seed(); });
  root.querySelectorAll('[data-atlas-layout]').forEach(function (b) { b.addEventListener('click', function () { state.layout = b.getAttribute('data-atlas-layout'); root.querySelectorAll('[data-atlas-layout]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); seed(); }); });
  var pathBtn = root.querySelector('[data-atlas-path]');
  pathBtn.addEventListener('click', function () { state.pathMode = !state.pathMode; state.pathFrom = state.pathTo = null; state.path = []; pathBtn.setAttribute('aria-pressed', String(state.pathMode)); });
  if (searchEl) searchEl.addEventListener('input', function () { var q = searchEl.value.trim().toLowerCase(); var hit = V.find(function (v) { return v.t.toLowerCase().indexOf(q) > -1; }); if (hit && q) { state.selected = hit.id; show(hit); } });

  function shortest(a, b) {
    var prev = {}, q = [a], seen = {}; seen[a] = 1;
    while (q.length) { var cur = q.shift(); if (cur === b) break; L.forEach(function (e) { var nx = e.s.id === cur ? e.t.id : e.t.id === cur ? e.s.id : null; if (nx && !seen[nx]) { seen[nx] = 1; prev[nx] = cur; q.push(nx); } }); }
    if (!seen[b]) return []; var path = [b], c = b; while (c !== a) { c = prev[c]; if (!c) return []; path.unshift(c); } return path;
  }
  if (location.hash) { var v = idx[location.hash.slice(1)]; if (v) { state.selected = v.id; show(v); } }
})();
