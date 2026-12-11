(function () {
  'use strict';
  var P = window.BCA_PLAN, S = window.BCA_SITE;
  var DAY = 86400000;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var D = function (s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var fmt = function (s, year) { var d = D(s); return d.getDate() + ' ' + MON[d.getMonth()] + (year ? ' ' + d.getFullYear() : ''); };
  var days = function (a, b) { return Math.round((b - a) / DAY); };

  var start = D(P.start), total = P.weeks * 7;
  var end = new Date(start.getTime() + (total - 1) * DAY);
  var now = new Date(); var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var LABEL = { planned: 'Planned', active: 'In progress', partial: 'Partially done', news: 'News', done: 'Done', risk: 'At risk', blocked: 'Blocked',
    'in-lab': 'In the lab', 'to-order': 'To order', 'to-build': 'To build', 'in-progress': 'In progress', 'to-confirm': 'To confirm' };
  var DER = {};
  var st = function (id) { return (S.status[id] && S.status[id].state) || DER[id] || 'planned'; };
  var badge = function (state) { return '<span class="badge b-' + state + '">' + LABEL[state] + '</span>'; };
  var stream = function (t) { return P.streams[t.stream]; };
  var isPoint = function (t) { return t.milestone && t.start === t.end; };

  /* ---------- hero ---------- */
  var T = window.BCA_TL;
  $('planVersion').textContent = T.version + ', ' + fmt(T.issued, true);
  $('subtitle').textContent = S.subtitle;
  var wk = function (n) { return (n / 5) % 1 ? (n / 5).toFixed(1) : String(n / 5); };
  var stats = [
    [wk(T.n1 + T.na) + ' weeks of work', (T.n1 + T.na) + ' working days in 3 stages'],
    ['Stage 1: ' + wk(T.n1) + ' weeks', 'Before the arm: days D1 to D' + T.n1],
    ['Stages 2 and 3: ' + wk(T.na) + ' weeks', 'After the arm arrives: days A1 to A' + T.na]
  ];
  $('stats').innerHTML = stats.map(function (s) { return '<div class="stat"><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></div>'; }).join('');

  /* ---------- current status ---------- */
  var allMs = [], allTk = [];
  T.stages.forEach(function (g) { g.subs.forEach(function (u) { u.ms.forEach(function (m) { allMs.push(m); m.tasks.forEach(function (t) { allTk.push(t); }); }); }); });
  allMs.forEach(function (m) {
    var ss = m.tasks.map(function (t) { return st(t.id); });
    if (ss.every(function (x) { return x === 'done'; })) DER[m.id] = 'done';
    else if (ss.indexOf('blocked') >= 0) DER[m.id] = 'blocked';
    else if (ss.some(function (x) { return x !== 'planned'; })) DER[m.id] = 'active';
  });
  var note = function (id) { return (S.status[id] && S.status[id].note) || ''; };
  var name = {}; allMs.concat(allTk).forEach(function (x) { name[x.id] = x.name; });
  function workDay(from, to) {       // working days from 'from' to 'to' (default today), 1-based; 0 if not started
    if (!from) return 0;
    var d = D(from), n = 0, off = S.clock.daysOff || []; to = to || today;
    for (; d <= to; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
      var iso = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
      if (d.getDay() !== 0 && d.getDay() !== 6 && off.indexOf(iso) < 0) n++;
    }
    return n;
  }
  var dN = workDay(S.clock.d1), aN = workDay(S.clock.a1);
  /* schedule health: plan day (gs..ge) against the real day counter */
  var isA = function (it) { return it.gs > T.n1; };
  var cur = function (it) { return isA(it) ? (aN ? T.n1 + aN : 0) : dN; };
  var idxOf = function (it, date) { return isA(it) ? (S.clock.a1 ? T.n1 + workDay(S.clock.a1, D(date)) : 0) : workDay(S.clock.d1, D(date)); };
  var doneDate = function (it) {
    if (S.status[it.id] && S.status[it.id].date) return S.status[it.id].date;
    if (!it.tasks) return '';
    var ds = it.tasks.map(function (t) { return (S.status[t.id] && S.status[t.id].date) || ''; });
    return ds.indexOf('') >= 0 ? '' : ds.sort().pop();
  };
  function health(it) {              // [class, label, days behind]
    var s0 = st(it.id), c = cur(it);
    if (s0 === 'done') { var dt = doneDate(it), i = dt ? idxOf(it, dt) : 0; return !i ? ['ok', 'Done', 0] : i <= it.ge ? ['ok', 'Done on time', 0] : ['late', 'Done, ' + (i - it.ge) + ' d late', 0]; }
    if (!c) return ['', '', 0];
    if (c > it.ge) return ['behind', 'Behind ' + (c - it.ge) + ' d', c - it.ge];
    if (s0 === 'blocked') return ['behind', 'Blocked', 0];
    if (c >= it.gs) return s0 === 'planned' ? ['warn', 'Not started', 0] : ['track', 'On track', 0];
    return ['', 'Not due yet', 0];
  }
  function agg(list) {               // worst case over a list of milestones
    var hs = list.map(health), k = function (c) { return hs.filter(function (h) { return h[0] === c; }); };
    var b = k('behind');
    if (b.length) { var mx = Math.max.apply(null, b.map(function (h) { return h[2]; })); return ['behind', mx ? 'Behind ' + mx + ' d' : 'Blocked', mx]; }
    if (hs.every(function (h) { return h[0] === 'ok' || h[0] === 'late'; })) return k('late').length ? ['late', 'Done, late', 0] : ['ok', 'Done', 0];
    if (k('warn').length) return ['warn', 'Not started', 0];
    if (k('track').length || k('ok').length || k('late').length) return ['track', 'On track', 0];
    return ['', 'Not due yet', 0];
  }
  var kidsOf = function (x) { var o = []; (x.subs || [x]).forEach(function (u) { (u.ms || []).forEach(function (m) { o.push(m); }); }); return o; };
  var H = function (it) { return it.tasks ? health(it) : (it.subs || it.ms) ? agg(kidsOf(it)) : health(it); };
  var pill = function (h) { return h[1] && h[0] ? '<span class="hp h-' + h[0] + '">' + h[1] + '</span>' : ''; };
  var over = (dN || aN) ? agg(allMs) : ['', 'Not started', 0];
  $('overall').innerHTML = '<span class="hp big h-' + (over[0] || 'none') + '">' + (over[0] === 'track' || over[0] === 'ok' ? 'ON TRACK' : over[0] === 'behind' ? (over[2] ? 'BEHIND by ' + over[2] + ' working day' + (over[2] > 1 ? 's' : '') : 'BLOCKED') : over[0] === 'warn' ? 'A DUE TASK HAS NOT STARTED' : over[0] === 'late' ? 'DONE, WITH DELAY' : 'NOT STARTED') + '</span>';
  $('msStrip').innerHTML = T.stages.map(function (g) {
    return '<div class="strip-g"><span class="strip-s">Stage ' + g.id + '</span>' + kidsOf(g).map(function (m) {
      var h = health(m);
      return '<a class="strip-m h-' + (h[0] || 'none') + '" href="#timeline" data-m="' + m.id + '" title="' + esc(m.name + ' (day ' + m.e + '): ' + h[1]) + '"><b>' + m.id + '</b><span>' + (h[1] || 'Not due yet') + '</span></a>';
    }).join('') + '</div>';
  }).join('');
  var late = allMs.concat(allTk).filter(function (x) { var h = health(x); return h[0] === 'behind' && h[2] || h[0] === 'warn'; });
  $('behindList').innerHTML = late.length ? '<ul class="st-list">' + late.map(function (x) {
    return '<li><span class="st-id">' + x.id + '</span><span><b>' + esc(x.name) + '</b> ' + pill(health(x)) + '<span class="st-n">Planned for day ' + x.s + (x.s === x.e ? '' : ' to ' + x.e) + (note(x.id) ? '. ' + esc(note(x.id)) : '') + '</span></span></li>';
  }).join('') + '</ul>' : '<p class="st-empty">' + ((dN || aN) ? 'Nothing is behind the plan.' : 'The day counter has not started.') + '</p>';

  var nextMs = allMs.filter(function (m) { return st(m.id) !== 'done'; })[0];
  var where = aN ? 'Day A' + aN + ' of ' + T.na + ' since the arm arrived (' + fmt(S.clock.a1, true) + ').'
    : dN ? 'Day D' + dN + ' since purchasing started (' + fmt(S.clock.d1, true) + '). Stage 1 is planned for ' + T.n1 + ' working days.'
    : 'Not started: purchasing has not begun, so day D1 is not set yet.';
  $('statusLine').textContent = where + (nextMs ? ' Next milestone: ' + nextMs.id + ', ' + nextMs.name + ' (planned for day ' + nextMs.e + ').' : ' All milestones are done.');
  var count = function (state) { return allTk.filter(function (t) { return st(t.id) === state; }).length; };
  $('stTiles').innerHTML = ['done', 'partial', 'active', 'blocked', 'risk', 'planned'].map(function (k) {
    return '<div class="st-tile t-' + k + '"><b>' + count(k) + '</b><span>' + LABEL[k] + '</span></div>';
  }).join('') + '<div class="st-tile t-total"><b>' + allMs.filter(function (m) { return st(m.id) === 'done'; }).length + ' / ' + allMs.length + '</b><span>Milestones done (' + allTk.length + ' tasks in total)</span></div>';
  function listOf(states, empty) {
    var ids = allMs.concat(allTk).filter(function (x) { return S.status[x.id] && states.indexOf(S.status[x.id].state) >= 0; });
    if (!ids.length) return '<p class="st-empty">' + empty + '</p>';
    return '<ul class="st-list">' + ids.map(function (x) {
      return '<li><span class="st-id">' + x.id + '</span><span><b>' + esc(x.name) + '</b>' + badge(st(x.id)) + (note(x.id) ? '<span class="st-n">' + esc(note(x.id)) + '</span>' : '') + '</span></li>';
    }).join('') + '</ul>';
  }
  $('blockedList').innerHTML = listOf(['blocked', 'risk'], 'Nothing is blocked or at risk.');
  $('partialList').innerHTML = listOf(['partial'], 'Nothing is partially done.');
  $('updates').innerHTML = S.updates.length ? S.updates.slice(0, 10).map(function (u) {
    return '<div class="upd"><div class="upd-d">' + fmt(u.date, true) + '</div><ul class="st-list">' + u.items.map(function (i) {
      return '<li><span class="st-id">' + (i.id || '') + '</span><span>' + badge(i.type).replace('margin-left', '') + ' ' + esc(i.text || name[i.id] || '') + '</span></li>';
    }).join('') + '</ul></div>';
  }).join('') : '<p class="st-empty">No updates yet.</p>';

  /* ---------- stages ---------- */
  $('phases').innerHTML = T.stages.map(function (g) {
    return '<div class="phase" style="border-top:4px solid ' + g.color + '"><span class="wk">Stage ' + g.id + ' · ' + wk(g.days) + ' weeks · ' + g.s + ' to ' + g.e + '</span><details><summary><h3>' + esc(g.name) + '</h3></summary><p>' + esc(g.desc) + '</p></details></div>';
  }).join('');

  /* ---------- timeline table ---------- */
  var open = {}, showDone = false;
  /* start compact: stages only. The buttons above the table and a click on a row open more. */
  function cells(it, color, mode) {
    return T.blocks.map(function (b) {
      if (b.gap) return '<td class="w gap"></td>';
      var on = it.gs <= b.g1 && it.ge >= b.g0, last = it.ge >= b.g0 && it.ge <= b.g1;
      if (mode === 'ms') return '<td class="w">' + (last ? '&#9670;' : '') + '</td>';
      if (mode === 'decision') return '<td class="w">' + (on ? '&#9671;' : '') + '</td>';
      if (!on) return '<td class="w"></td>';
      return '<td class="w"><i style="background:' + (mode === 'wait' ? '#cfd6de' : color) + (mode === 'sub' ? ';opacity:.55' : '') + '"></i></td>';
    }).join('');
  }
  function row(cls, key, idLabel, it, color, mode, toggle) {
    var state = st(it.id), small = (note(it.id) ? '<em class="why">' + esc(note(it.id)) + '</em>' : '') + (it.done ? '<small>' + esc(it.done) + '</small>' : '');
    return '<tr class="' + cls + '"' + (toggle ? ' data-k="' + key + '" tabindex="0" aria-expanded="' + !!open[key] + '"' : '') + ' style="--c:' + color + '">' +
      '<td class="id">' + (toggle ? '<span class="tg"></span>' : '') + idLabel + '</td>' +
      '<td class="nm">' + esc(it.name) + (state !== 'planned' ? badge(state) : '') + small + '</td>' +
      '<td class="d">' + (mode === 'ms' || mode === 'decision' ? '' : it.s) + '</td><td class="d">' + it.e + '</td>' +
      '<td class="n">' + (mode === 'ms' || mode === 'decision' ? '' : it.days) + '</td><td class="n">' + (it.arm || '') + '</td><td class="h">' + pill(H(it)) + '</td>' + cells(it, color, mode) + '</tr>';
  }
  var G = aN ? T.n1 + aN : (dN && dN <= T.n1 ? dN : 0);
  function timeline() {
    var h = '<thead><tr><th>ID</th><th class="nmh">Stage / milestone / task</th><th>Start</th><th>End</th><th>Days</th><th>Arm days</th><th>Schedule</th>' +
      T.blocks.map(function (b) { return b.gap ? '<th class="w gap" title="Waiting for the arm, if stage 1 ends first">&hellip;</th>' : '<th class="w' + (G >= b.g0 && G <= b.g1 ? ' now' : '') + '">' + b.tag + b.n0 + '<small>to ' + b.tag + b.n1 + '</small></th>'; }).join('') + '</tr></thead><tbody>';
    T.stages.forEach(function (g) {
      var gk = 'S' + g.id;
      h += row('stage', gk, 'Stage ' + g.id, g, g.color, 'stage', true);
      if (!open[gk]) return;
      g.subs.forEach(function (u) {
        var uk = gk;
        if (u.id) { uk = 'S' + u.id; h += row('sub', uk, 'Stage ' + u.id, u, g.color, 'sub', true); }
        if (!open[uk]) return;
        u.ms.forEach(function (m) {
          h += row('ms', m.id, m.id, m, g.color, 'ms', true);
          if (open[m.id]) m.tasks.forEach(function (t) { h += row('tk ' + t.kind, t.id, t.id, t, g.color, t.kind, false); });
        });
      });
    });
    $('tlTable').innerHTML = h + '</tbody>';
    $('tlTable').classList.toggle('done', showDone);
  }
  function toggleRow(e) {
    var r = e.target.closest('tr[data-k]'); if (!r) return;
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    var k = r.getAttribute('data-k'); open[k] = !open[k]; timeline();
    var again = $('tlTable').querySelector('tr[data-k="' + k + '"]'); if (again) again.focus();
  }
  $('tlTable').addEventListener('click', toggleRow); $('tlTable').addEventListener('keydown', toggleRow);
  $('tlBar').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var v = +b.getAttribute('data-v');
    T.stages.forEach(function (g) {
      open['S' + g.id] = v >= 1;
      g.subs.forEach(function (u) { if (u.id) open['S' + u.id] = v >= 1; u.ms.forEach(function (m) { open[m.id] = v >= 2; }); });
    });
    timeline();
  });
  $('tlDone').addEventListener('change', function (e) { showDone = e.target.checked; timeline(); });
  timeline();

  function jumpTo(id) {               // open the timeline at a milestone or task and flash it
    var mid = id.split('.')[0];
    T.stages.forEach(function (g) { g.subs.forEach(function (u) { u.ms.forEach(function (m) {
      if (m.id !== mid) return;
      open['S' + g.id] = true; if (u.id) open['S' + u.id] = true; open[mid] = true;
    }); }); });
    timeline();
    var r = $('tlTable').querySelector('tr[data-k="' + mid + '"]'); if (!r) return;
    var rows = [r], n = r.nextElementSibling;
    while (n && n.classList.contains('tk')) { rows.push(n); n = n.nextElementSibling; }
    if (id !== mid) rows = rows.filter(function (x) { return x.cells[0].textContent.trim() === id; });
    rows.forEach(function (x) { x.classList.add('flash'); });
    (rows[0] || r).scrollIntoView({ block: 'center' });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-m]'); if (!a) return;
    e.preventDefault(); jumpTo(a.getAttribute('data-m'));
  });

  /* ---------- milestones ---------- */
  var cards = [];
  T.stages.forEach(function (g) { g.subs.forEach(function (u) { u.ms.forEach(function (m) { cards.push([g, m]); }); }); });
  $('msGrid').innerHTML = cards.map(function (c) {
    var g = c[0], t = c[1], m = S.milestones[t.id] || {}, v = m.video && S.videos[m.video];
    return '<article class="ms-card" style="--c:' + g.color + '" id="ms-' + t.id + '">' +
      '<div class="ms-top"><span class="ms-id">' + t.id + ' · Stage ' + t.stage + '</span><span class="ms-date">Day ' + t.e + '</span></div>' +
      '<details><summary><h3>' + esc(t.name) + '</h3></summary><p>' + esc(m.looks || t.done) + '</p></details>' +
      '<div class="ms-foot"><span>' + badge(st(t.id)) + '</span>' + (v ? '<a href="#vid-' + m.video + '">Simulation preview</a>' : '<span>' + t.tasks.length + ' tasks</span>') + '</div></article>';
  }).join('');

  /* ---------- parts ---------- */
  var sel = S.parts[0].id;
  function parts() {
    var img = $('spots').querySelector('img');
    $('spots').innerHTML = ''; $('spots').appendChild(img);
    S.parts.forEach(function (p, i) {
      if (!p.spot) return;
      var b = document.createElement('button');
      b.className = 'spot' + (p.id === sel ? ' on' : ''); b.style.left = p.spot[0] + '%'; b.style.top = p.spot[1] + '%';
      b.textContent = i + 1; b.setAttribute('data-p', p.id); b.setAttribute('aria-label', p.name);
      $('spots').appendChild(b);
    });
    $('partsList').innerHTML = S.parts.map(function (p, i) {
      return '<li><button class="part' + (p.id === sel ? ' on' : '') + '" data-p="' + p.id + '"><span class="n">' + (i + 1) + '</span><span><span class="nm">' + esc(p.name) + '</span><span class="rl">' + esc(p.role) + '</span></span>' + badge(p.state) + '</button></li>';
    }).join('');
    var p = S.parts.filter(function (x) { return x.id === sel; })[0];
    $('partDetail').innerHTML = '<h3>' + esc(p.name) + badge(p.state) + '</h3><dl><dt>Role</dt><dd>' + esc(p.role) + '</dd><dt>What it is</dt><dd>' + esc(p.detail) + '</dd><dt>Plan</dt><dd>' + esc(p.plan) + '</dd></dl>';
  }
  function pick(e) { var b = e.target.closest('[data-p]'); if (!b) return; sel = b.getAttribute('data-p'); parts(); }
  $('spots').addEventListener('click', pick); $('partsList').addEventListener('click', pick);
  parts();

  /* ---------- concept animation (video) ---------- */
  var vid = $('conceptVid'), chapEls = [].slice.call(document.querySelectorAll('#conceptChapters button')), tgl = $('conceptToggle');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, userPaused = reduce;
  function label() { tgl.textContent = vid.paused ? 'Play' : 'Pause'; }
  function mark() {
    var t = vid.currentTime, cur = 0;
    chapEls.forEach(function (b, i) { if (t >= +b.dataset.t) cur = i; });
    chapEls.forEach(function (b, i) { b.classList.toggle('on', i === cur); });
  }
  vid.addEventListener('timeupdate', mark); vid.addEventListener('play', label); vid.addEventListener('pause', label);
  chapEls.forEach(function (b) { b.addEventListener('click', function () { vid.currentTime = +b.dataset.t + 0.5; userPaused = false; vid.play(); mark(); }); });
  tgl.addEventListener('click', function () { if (vid.paused) { userPaused = false; vid.play(); } else { userPaused = true; vid.pause(); } });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { if (!userPaused) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); } } else vid.pause(); });
    }, { threshold: 0.35 }).observe(vid);
  }
  mark(); label();

  /* ---------- simulation summary ---------- */
  var SIM = S.sim;
  $('simCols').innerHTML = [['covers', 'What V6 covers now', 'c-ok'], ['limits', 'Current limitations and gaps', 'c-lim'], ['r1', 'Planned for V6 r1', 'c-r1']].map(function (c) {
    return '<div class="sim-col ' + c[2] + '"><h3>' + c[1] + '</h3><ul>' + SIM[c[0]].map(function (x) { return '<li><details><summary>' + esc(x.t) + '</summary><p>' + esc(x.d) + '</p></details></li>'; }).join('') + '</ul></div>';
  }).join('') + '<p class="sim-asof">Status as of ' + fmt(SIM.asOf, true) + '. ' + esc(SIM.note) + '</p>';

  /* ---------- videos ---------- */
  var VG = [
    ['ideal', 'Workflow walkthrough', 'Simulation, concept walkthrough', 'The whole culture and passage cycle in the ideal case, without QC.'],
    ['qc', 'QC reports: pick, move, place and inner door', 'Simulation, QC report', 'How the host checks each action, and what it does when a check fails.'],
    ['v6', 'V6 integrated protocol runs', 'Simulation, development run', 'Segments of the full protocol on the V6 simulation.']
  ];
  $('vidGroups').innerHTML = VG.map(function (g) {
    var ks = Object.keys(S.videos).filter(function (k) { return (S.videos[k].group || 'v6') === g[0]; });
    if (!ks.length) return '';
    return '<details class="vgrp" id="vgrp-' + g[0] + '"><summary><span class="vgrp-t"><b>' + esc(g[1]) + '</b><span class="vgrp-n">' + ks.length + (ks.length > 1 ? ' videos' : ' video') + '</span><span class="vgrp-d">' + esc(g[3]) + '</span></span></summary><div class="vid-grid">' + ks.map(function (k) {
      var v = S.videos[k];
      return '<article class="vid" id="vid-' + k + '"><video controls preload="none" playsinline poster="' + v.poster + '"><source src="' + v.file + '" type="video/mp4"></video>' +
        '<div class="vid-b"><div class="vid-meta"><span class="tag">' + g[2] + '</span>' + v.relates.map(function (r) { return '<a class="tag sc" href="#ms-' + r + '" style="text-decoration:none">' + r + '</a>'; }).join('') + '<span>' + v.length + ' · ' + fmt(v.date, true) + '</span></div>' +
        '<details><summary><h3>' + esc(v.title) + '</h3></summary><p>' + esc(v.text) + '</p></details></div></article>';
    }).join('') + '</div></details>';
  }).join('');
  /* a link to one video (for example from a milestone card) opens its group first */
  function openVid() {
    var m = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (!m) return;
    var was = false;
    for (var d = m.parentNode && m.parentNode.closest('details'); d; d = d.parentNode.closest('details')) { if (!d.open) { d.open = true; was = true; } }
    if (was || /^#vid-/.test(location.hash)) m.scrollIntoView({ block: /^#(vid|ms)-/.test(location.hash) ? 'center' : 'start' });
  }
  window.addEventListener('hashchange', openVid);
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (a && !a.hasAttribute('data-m')) setTimeout(openVid, 0); });
  openVid();

  /* ---------- software ---------- */
  var ICON = [
    '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M10.5 11.5v5l4-2.5z"/>',                                   // run a protocol from one file
    '<circle cx="12" cy="12" r="2.6"/><circle cx="4.5" cy="5" r="1.8"/><circle cx="19.5" cy="5" r="1.8"/><circle cx="4.5" cy="19" r="1.8"/><circle cx="19.5" cy="19" r="1.8"/><path d="M10.1 10.2 5.8 6.3M13.9 10.2l4.3-3.9M10.1 13.8l-4.3 3.9M13.9 13.8l4.3 3.9"/>', // command every device
    '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',              // know the system state
    '<path d="M12 3 4.5 6v5.5c0 4.5 3.2 8 7.5 9.5 4.3-1.5 7.5-5 7.5-9.5V6z"/><path d="m8.6 12 2.4 2.4 4.4-4.6"/>',          // gate / QC
    '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><path d="M12 14.5v2.5"/>',    // interlocks
    '<path d="M8.3 3h7.4L21 8.3v7.4L15.7 21H8.3L3 15.7V8.3z"/><path d="M10 9v6M14 9v6"/>',                                    // HOLD
    '<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5V3h6v1.5"/><path d="M8.5 10h7M8.5 13.5h7M8.5 17h4"/>', // record everything
    '<circle cx="9.5" cy="8" r="3.5"/><path d="M3 20c0-3.6 2.9-6 6.5-6 1.4 0 2.7.4 3.8 1"/><path d="m14.5 18 2.3 2.3L21 16"/>', // approvals
    '<path d="M5 21V4"/><path d="M5 5h12l-2.5 4L17 13H5"/>',                                                                  // pre-launch gate
    '<rect x="3" y="4" width="11" height="8" rx="1.5"/><path d="M6 15h5M8.5 12v3"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><path d="M15.5 17h3"/><path d="M15 9.5h3.5V12"/>' // same protocol in simulation and on hardware
  ];
  $('swGrid').innerHTML = P.software.map(function (s, i) {
    return '<div class="sw"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">' + (ICON[i] || ICON[0]) + '</svg></span><details><summary><h3>' + esc(s.name) + '</h3></summary><p>' + esc(s.example) + '</p></details></div>';
  }).join('');

  /* ---------- documents ---------- */
  var DOCTOP = 3;
  var docLi = function (d) {
    return '<li><a href="' + d.file + '" target="_blank" rel="noopener"><span class="kind">' + esc(d.kind) + '</span><span><b>' + esc(d.title) + '</b><span class="n">' + esc(d.note) + '</span></span><span class="d">' + fmt(d.date, true) + '</span></a></li>';
  };
  $('docs').innerHTML = S.documents.slice(0, DOCTOP).map(docLi).join('');
  $('docsMore').innerHTML = S.documents.slice(DOCTOP).map(docLi).join('');
  if (S.documents.length > DOCTOP) $('foldDocsN').textContent = (S.documents.length - DOCTOP) + ' more'; else $('foldDocs').hidden = true;
  /* counts on the folded blocks */
  (function () {
    var n = function (id) { var e = $(id); return e ? e.children.length : 0; };
    $('foldMsN').textContent = n('msGrid') + ' milestones';
    $('foldPartsN').textContent = n('partsList') + ' parts';
    var b = n('behindList') + n('blockedList') + n('partialList');
    $('foldStatusN').textContent = n('updates') + (n('updates') === 1 ? ' update, ' : ' updates, ') + b + (b === 1 ? ' open item' : ' open items');
  })();


  $('footLine').textContent = 'BCA workcell project tracker · timeline ' + T.version + ' (' + fmt(T.issued, true) + ') · page data updated ' + fmt(S.updated, true);

  /* ---------- ask a question (answers only from the data on this page) ---------- */
  var KB = [];
  allMs.forEach(function (m) { KB.push({ kind: 'Milestone', id: m.id, title: m.name, text: (S.milestones[m.id] || {}).looks || m.done, it: m }); });
  allTk.forEach(function (t) { KB.push({ kind: 'Task', id: t.id, title: t.name, text: t.done, it: t }); });
  T.stages.forEach(function (g) { KB.push({ kind: 'Stage', title: 'Stage ' + g.id + ': ' + g.name, text: g.desc + ' Days ' + g.s + ' to ' + g.e + '.', src: ['Overview', '#phases'] }); });
  S.parts.forEach(function (p) { KB.push({ kind: 'Part', title: p.name, text: p.role + ' ' + p.detail + ' ' + p.plan, state: p.state, src: ['Workcell and parts', '#workcell'] }); });
  [['covers', 'V6 covers'], ['limits', 'V6 limitation'], ['r1', 'Planned for V6 r1']].forEach(function (c) {
    SIM[c[0]].forEach(function (x) { KB.push({ kind: c[1], title: x.t, text: x.d, src: ['Simulation (V6), as of ' + fmt(SIM.asOf, true), '#simulation'], tags: 'simulation v6 ' + (c[0] === 'limits' ? 'limitation gap limit missing' : c[0] === 'r1' ? 'r1 next plan later' : 'cover done works') }); });
  });
  P.software.forEach(function (x) { KB.push({ kind: 'Software', title: x.name, text: x.example, src: ['What the software does', '#software'], tags: 'software' }); });
  S.updates.forEach(function (u) { u.items.forEach(function (i) { KB.push({ kind: 'Update', title: fmt(u.date, true) + (i.id ? ' · ' + i.id : ''), text: i.text || name[i.id] || '', src: ['Latest updates', '#status'], tags: 'update news latest ' + i.type }); }); });
  var STOP = 'a an the is are was were be do does did of to in on at for with and or it its this that what when where which who how why we our us you i will can have has had not no yes there any all by from as about into than then so if'.split(' ');
  var stem = function (w) { return w.replace(/(ing|ed|es|s)$/, ''); };
  var toks = function (q) { return q.toLowerCase().replace(/[^a-z0-9. ]+/g, ' ').split(/\s+/).filter(function (w) { return w && STOP.indexOf(w) < 0; }).map(stem); };
  var SYN = { arm: ['robot', 'xarm'], robot: ['arm'], door: ['aod', 'incubator'], aod: ['door', 'actuator'], camera: ['vision', 'tag', 'imager'], order: ['purchas', 'buy'], buy: ['order', 'purchas'], purchas: ['order'], test: ['qualif', 'acceptance', 'check'], finish: ['handoff', 'done'], end: ['handoff'], safety: ['ehs'], pipett: ['flex'], liquid: ['flex'], image: ['imager'], limit: ['limitation', 'gap'], gap: ['limitation'] };
  function card(k) {
    var h = k.it ? health(k.it) : null, stt = k.it ? st(k.id) : k.state;
    var when = k.it ? ' Planned for day ' + (k.it.s === k.it.e || k.kind === 'Milestone' ? k.it.e : k.it.s + ' to ' + k.it.e) + '.' : '';
    var nt = k.it && note(k.id) ? ' Note: ' + note(k.id) + '.' : '';
    var src = k.it ? '<a href="#timeline" data-m="' + k.id + '">Timeline, ' + k.id + '</a>' : '<a href="' + k.src[1] + '">' + esc(k.src[0]) + '</a>';
    return '<li class="ans"><div class="ans-k">' + k.kind + (k.id ? ' ' + k.id : '') + '</div><div><b>' + esc(k.title) + '</b>' +
      '<p>' + esc(k.text + when + nt) + '</p><p class="ans-m">Status: ' + (stt ? badge(stt) : '<span class="badge b-planned">Information</span>') + (h ? ' ' + pill(h) : '') + ' <span class="ans-s">Source: ' + src + '</span></p></div></li>';
  }
  function ask(q) {
    var w = toks(q), raw = ' ' + q.toLowerCase() + ' ', lead = '', hits = [];
    var has = function () { return [].some.call(arguments, function (x) { return raw.indexOf(x) >= 0; }); };
    var pick = function (f) { return KB.filter(function (k) { return k.it && f(k); }); };
    var idm = q.toUpperCase().match(/\bM\d+(\.\d+)?\b/);
    if (idm) hits = KB.filter(function (k) { return k.id === idm[0] || (k.id && k.id.indexOf(idm[0] + '.') === 0); });
    else if (has('behind', ' late', 'delay', 'overdue', 'on track', 'on time')) {
      hits = pick(function (k) { var h = health(k.it); return h[0] === 'behind' || h[0] === 'warn' || h[0] === 'late'; });
      lead = !(dN || aN) ? 'The day counter has not started, so nothing can be behind yet.' : hits.length ? hits.length + ' rows are behind the plan or were done late.' : 'Nothing is behind the plan. The project is on track.';
    } else if (has('block', 'stuck', 'waiting for', 'risk')) {
      hits = pick(function (k) { return st(k.id) === 'blocked' || st(k.id) === 'risk'; });
      lead = hits.length ? hits.length + ' rows are blocked or at risk.' : 'Nothing is blocked or at risk.';
    } else if (has('next milestone', 'what is next', "what's next", 'next step')) {
      hits = KB.filter(function (k) { return nextMs && k.id === nextMs.id; }); lead = nextMs ? 'The next milestone is ' + nextMs.id + '.' : 'All milestones are done.';
    } else if (has('what is done', 'what was done', 'finished', 'completed', 'done so far')) {
      hits = pick(function (k) { return st(k.id) === 'done'; }); lead = hits.length ? hits.length + ' rows are done.' : 'Nothing is marked done yet.';
    } else if (has('partial', 'half done', 'in progress', 'working on')) {
      hits = pick(function (k) { return st(k.id) === 'partial' || st(k.id) === 'active'; }); lead = hits.length ? hits.length + ' rows are in progress or partially done.' : 'Nothing is in progress yet.';
    } else if (has('where are we', 'current status', 'overall status', 'how far')) lead = $('statusLine').textContent;
    if (!hits.length && !lead) {
      var all = []; w.forEach(function (x) { all.push([x, 1]); (SYN[x] || []).forEach(function (y) { all.push([y, 0.5]); }); });
      hits = KB.map(function (k) {
        var ti = ' ' + k.title.toLowerCase(), tx = ' ' + (k.text + ' ' + (k.tags || '') + ' ' + k.kind).toLowerCase(), sc = 0, n = 0;
        all.forEach(function (x) { var a = ti.indexOf(x[0]) >= 0 ? 3 : 0, b = tx.indexOf(x[0]) >= 0 ? 1 : 0; sc += (a + b) * x[1]; if ((a || b) && x[1] === 1) n++; });
        return [sc * (1 + n) * (k.kind === 'Milestone' ? 1.25 : 1), k];
      }).filter(function (x) { return x[0] > 0; }).sort(function (a, b) { return b[0] - a[0]; }).map(function (x) { return x[1]; });
    }
    var more = hits.length > 3 ? hits.length - 3 : 0;
    $('askOut').innerHTML = (lead ? '<p class="ask-lead">' + esc(lead) + '</p>' : '') +
      (hits.length ? '<ul class="ans-list">' + hits.slice(0, 3).map(card).join('') + '</ul>' + (more ? '<p class="st-empty">' + more + ' more rows match. Add a word to narrow the question.</p>' : '')
        : lead ? '' : '<p class="ask-lead">No answer was found in the tracker data for this question. The tracker only knows what is on this page.</p>');
  }
  $('askForm').addEventListener('submit', function (e) { e.preventDefault(); var q = $('askQ').value.trim(); if (q) ask(q); else $('askOut').innerHTML = ''; });
  $('askEx').innerHTML = ['Are we behind?', 'What is blocked?', 'What is the next milestone?', 'Limits of the simulation?'].map(function (x) { return '<button type="button" class="chip">' + x + '</button>'; }).join('');
  $('askEx').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; $('askQ').value = b.textContent; ask(b.textContent); });

  /* ---------- expand / collapse all ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-all]'); if (!b) return;
    var box = b.closest('section'), on = b.getAttribute('data-all') === '1';
    [].forEach.call(box.querySelectorAll('details'), function (d) { d.open = on; });
  });

  /* ---------- abbreviations: list + hover explanation ---------- */
  var GL = S.glossary || [];
  $('glossN').textContent = GL.length + ' terms';
  $('glossList').innerHTML = GL.map(function (g) { return '<div><dt>' + esc(g.a) + '</dt><dd><b>' + esc(g.f) + '.</b> ' + esc(g.d) + '</dd></div>'; }).join('');
  var GT = GL.filter(function (g) { return !/ to /.test(g.a); }).sort(function (x, y) { return y.a.length - x.a.length; });
  var GMAP = {}; GT.forEach(function (g) { GMAP[g.a.toLowerCase()] = g; });
  var GCASE = { host: 1, flex: 1, 'e-stop': 1 };   /* these also match with another first-letter case */
  var GRE = new RegExp('(^|[^A-Za-z0-9])(' + GT.map(function (g) { return g.a.replace(/[.*+?^${}()|[\]\\\/-]/g, '\\$&'); }).join('|') + ')(?![A-Za-z0-9])', 'gi');
  function abbrize(root) {
    if (!root || root.nodeType !== 1 || root.closest('abbr,script,style,textarea,input,video,svg,#gloss,#nav,.brand')) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) { if (n.nodeValue.length > 1 && !n.parentNode.closest('abbr,script,style,textarea,input,svg,.iso-plate-corners,#gloss,#nav,.brand,h1')) list.push(n); }
    list.forEach(function (t) {
      var txt = t.nodeValue, last = 0, m, frag = null; GRE.lastIndex = 0;
      while ((m = GRE.exec(txt))) {
        var word = m[2], g = GMAP[word.toLowerCase()];
        if (!g || (word !== g.a && !GCASE[g.a.toLowerCase()])) continue;
        frag = frag || document.createDocumentFragment();
        var at = m.index + m[1].length;
        frag.appendChild(document.createTextNode(txt.slice(last, at)));
        var ab = document.createElement('abbr'); ab.title = g.f + ': ' + g.d; ab.textContent = word; ab.tabIndex = -1;
        frag.appendChild(ab); last = at + word.length;
      }
      if (frag) { frag.appendChild(document.createTextNode(txt.slice(last))); t.parentNode.replaceChild(frag, t); }
    });
  }
  abbrize(document.querySelector('main') || document.body);
  if ('MutationObserver' in window) {
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (nd) { if (nd.nodeType === 1 && nd.tagName !== 'ABBR') abbrize(nd); }); });
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* ---------- nav highlight ---------- */
  var links = [].slice.call(document.querySelectorAll('#nav a'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var el = document.querySelector(a.getAttribute('href')); if (el) io.observe(el); });
  }
})();
