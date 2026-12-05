/* Animated date + time picker for the booking form.
   Mounts into #sched. Exposes window.TMSPick = { date(), time(), dateText(), timeText(), reset() }.
   No dependencies. Respects prefers-reduced-motion through CSS. */
(function () {
  'use strict';
  var root = document.getElementById('sched');
  if (!root) return;

  var NS = 'http://www.w3.org/2000/svg';
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var DOWL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;

  function el(tag, attrs, html) {
    var e = document.createElement(tag), k;
    for (k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function sv(tag, attrs) {
    var e = document.createElementNS(NS, tag), k;
    for (k in attrs || {}) e.setAttribute(k, attrs[k]);
    return e;
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function sod(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function same(a, b) { return a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }

  var today = sod(new Date());
  var maxDate = new Date(today.getFullYear(), today.getMonth() + 6, today.getDate());
  var state = { date: null, h: null, m: null, ap: 'AM' };

  /* ---------- icons ---------- */
  var ICON_CAL = '<svg class="ico ico-cal" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false">' +
    '<rect class="c-body" x="4" y="7" width="24" height="21" rx="5"/>' +
    '<g class="c-top"><path class="c-head" d="M4 12a5 5 0 0 1 5-5h14a5 5 0 0 1 5 5v1H4z"/>' +
    '<line class="c-ring" x1="11" y1="3.5" x2="11" y2="9.5"/><line class="c-ring" x1="21" y1="3.5" x2="21" y2="9.5"/></g>' +
    '<circle class="c-d c-d1" cx="11" cy="19" r="1.6"/><circle class="c-d c-d2" cx="16" cy="19" r="1.6"/><circle class="c-d c-d3" cx="21" cy="19" r="1.6"/>' +
    '<circle class="c-d c-d4" cx="11" cy="24" r="1.6"/><circle class="c-d c-pick" cx="16" cy="24" r="2.4"/></svg>';
  var ICON_CLK = '<svg class="ico ico-clk" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false">' +
    '<circle class="k-face" cx="16" cy="16" r="12.5"/>' +
    '<g class="k-ticks"><line x1="16" y1="5" x2="16" y2="7.2"/><line x1="27" y1="16" x2="24.8" y2="16"/><line x1="16" y1="27" x2="16" y2="24.8"/><line x1="5" y1="16" x2="7.2" y2="16"/></g>' +
    '<line class="k-h" x1="16" y1="16" x2="16" y2="10.5"/><line class="k-m" x1="16" y1="16" x2="16" y2="7.5"/><circle class="k-pin" cx="16" cy="16" r="1.5"/></svg>';
  var CHEV = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false"><path d="M6 8l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- layout ---------- */
  root.innerHTML = '';
  var grid = el('div', { 'class': 'sch-fields' });

  function field(kind, icon, label, ph) {
    var wrap = el('div', { 'class': 'sch-f', 'data-k': kind });
    var btn = el('button', { type: 'button', 'class': 'sch-btn', 'aria-expanded': 'false', 'aria-controls': 'sch-p-' + kind });
    btn.innerHTML = '<span class="sch-ico">' + icon + '</span><span class="sch-txt"><span class="sch-lbl">' + label + '</span><span class="sch-val" data-ph="' + ph + '">' + ph + '</span></span><span class="sch-chev">' + CHEV + '</span>';
    var clr = el('button', { type: 'button', 'class': 'sch-clr', 'aria-label': 'Clear ' + label.toLowerCase(), hidden: '' }, '&times;');
    var panel = el('div', { 'class': 'sch-panel', id: 'sch-p-' + kind });
    var inner = el('div', { 'class': 'sch-in' });
    var body = el('div', { 'class': 'sch-body' });
    inner.appendChild(body); panel.appendChild(inner);
    wrap.appendChild(btn); wrap.appendChild(clr); wrap.appendChild(panel);
    return { wrap: wrap, btn: btn, clr: clr, panel: panel, body: body, val: btn.querySelector('.sch-val') };
  }
  var F = { date: field('date', ICON_CAL, 'Preferred date', 'Choose a date'), time: field('time', ICON_CLK, 'Preferred time', 'Choose a time') };
  grid.appendChild(F.date.wrap); grid.appendChild(F.time.wrap);
  root.appendChild(grid);

  function open(k, on) {
    var f = F[k], was = f.wrap.classList.contains('open');
    if (on === undefined) on = !was;
    if (on) { var o = k === 'date' ? 'time' : 'date'; open(o, false); }
    f.wrap.classList.toggle('open', on);
    f.btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) { if (k === 'time') clockEnter(); }
  }
  F.date.btn.addEventListener('click', function () { open('date'); });
  F.time.btn.addEventListener('click', function () { open('time'); });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { ['date', 'time'].forEach(function (k) { if (F[k].wrap.classList.contains('open')) { open(k, false); F[k].btn.focus(); } }); }
  });

  /* ================= CALENDAR ================= */
  var view = new Date(today.getFullYear(), today.getMonth(), 1);
  var cal = el('div', { 'class': 'cal' });
  var head = el('div', { 'class': 'cal-h' });
  var prev = el('button', { type: 'button', 'class': 'cal-nav', 'aria-label': 'Previous month' }, '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M12 4l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
  var next = el('button', { type: 'button', 'class': 'cal-nav', 'aria-label': 'Next month' }, '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M8 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
  var title = el('div', { 'class': 'cal-t', 'aria-live': 'polite' });
  head.appendChild(prev); head.appendChild(title); head.appendChild(next);
  var dow = el('div', { 'class': 'cal-dow', 'aria-hidden': 'true' }, DOW.map(function (d) { return '<span>' + d + '</span>'; }).join(''));
  var stage = el('div', { 'class': 'cal-stage' });
  var quick = el('div', { 'class': 'cal-q' });
  var qToday = el('button', { type: 'button', 'class': 'chip' }, 'Today');
  var qTom = el('button', { type: 'button', 'class': 'chip' }, 'Tomorrow');
  var qWk = el('button', { type: 'button', 'class': 'chip' }, 'Next week');
  quick.appendChild(qToday); quick.appendChild(qTom); quick.appendChild(qWk);
  cal.appendChild(head); cal.appendChild(dow); cal.appendChild(stage); cal.appendChild(quick);
  F.date.body.appendChild(cal);

  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function inRange(d) { return d >= today && d <= maxDate; }

  function renderMonth(dir) {
    var y = view.getFullYear(), m = view.getMonth();
    title.textContent = MONTHS[m] + ' ' + y;
    var first = new Date(y, m, 1), lead = (first.getDay() + 6) % 7, dim = new Date(y, m + 1, 0).getDate();
    var g = el('div', { 'class': 'cal-g', role: 'grid', 'aria-label': MONTHS[m] + ' ' + y });
    if (!RM && dir) g.classList.add(dir > 0 ? 'from-r' : 'from-l');
    var i, d, b;
    for (i = 0; i < lead; i++) g.appendChild(el('span', { 'class': 'cal-e', 'aria-hidden': 'true' }));
    for (d = 1; d <= dim; d++) {
      (function (dd) {
        var dt = new Date(y, m, dd), ok = inRange(dt);
        b = el('button', { type: 'button', 'class': 'cal-d', 'data-d': dd, 'aria-label': DOWL[dt.getDay()] + ' ' + dd + ' ' + MONTHS[m] + ' ' + y }, '<span>' + dd + '</span>');
        b.style.setProperty('--i', (lead + dd - 1) % 7 + Math.floor((lead + dd - 1) / 7));
        if (!ok) { b.disabled = true; }
        if (same(dt, today)) b.classList.add('today');
        if (same(dt, state.date)) { b.classList.add('sel'); b.setAttribute('aria-pressed', 'true'); } else b.setAttribute('aria-pressed', 'false');
        if (dt.getDay() === 0) b.classList.add('sun');
        b.addEventListener('click', function () { pickDate(dt, b); });
        g.appendChild(b);
      })(d);
    }
    var old = stage.firstChild;
    if (old && !RM && dir) {
      old.classList.add(dir > 0 ? 'out-l' : 'out-r');
      stage.style.height = stage.offsetHeight + 'px';
      stage.appendChild(g);
      g.style.position = 'absolute'; g.style.inset = '0 0 auto 0';
      setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); g.style.position = ''; g.style.inset = ''; stage.style.height = ''; }, 360);
    } else { stage.innerHTML = ''; stage.appendChild(g); }
    prev.disabled = (y === today.getFullYear() && m === today.getMonth());
    next.disabled = (y === maxDate.getFullYear() && m === maxDate.getMonth());
  }
  prev.addEventListener('click', function () { if (prev.disabled) return; view = new Date(view.getFullYear(), view.getMonth() - 1, 1); renderMonth(-1); });
  next.addEventListener('click', function () { if (next.disabled) return; view = new Date(view.getFullYear(), view.getMonth() + 1, 1); renderMonth(1); });

  function fmtDate(d) { return DOWL[d.getDay()].slice(0, 3) + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear(); }
  function pickDate(dt, btn) {
    state.date = dt;
    [].forEach.call(stage.querySelectorAll('.cal-d.sel'), function (x) { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); });
    var tgt = btn || stage.querySelector('.cal-d[data-d="' + dt.getDate() + '"]');
    if (view.getMonth() !== dt.getMonth() || view.getFullYear() !== dt.getFullYear()) {
      var dir = (dt > view) ? 1 : -1; view = new Date(dt.getFullYear(), dt.getMonth(), 1); renderMonth(dir);
      tgt = stage.querySelector('.cal-d[data-d="' + dt.getDate() + '"]');
    }
    if (tgt) { tgt.classList.add('sel'); tgt.setAttribute('aria-pressed', 'true'); tgt.classList.remove('pop'); void tgt.offsetWidth; tgt.classList.add('pop'); }
    setVal('date');
    F.date.wrap.classList.add('flip'); setTimeout(function () { F.date.wrap.classList.remove('flip'); }, 700);
    setTimeout(function () { open('date', false); if (state.h == null) { open('time', true); } }, RM ? 0 : 520);
  }
  qToday.addEventListener('click', function () { pickDate(today); });
  qTom.addEventListener('click', function () { pickDate(addDays(today, 1)); });
  qWk.addEventListener('click', function () { var d = addDays(today, 7 - ((today.getDay() + 6) % 7)); pickDate(d); });

  /* keyboard: arrows move between days */
  stage.addEventListener('keydown', function (e) {
    var t = e.target; if (!t.classList || !t.classList.contains('cal-d')) return;
    var delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!delta) return;
    e.preventDefault();
    var cur = new Date(view.getFullYear(), view.getMonth(), +t.getAttribute('data-d')), nx = addDays(cur, delta);
    if (!inRange(nx)) return;
    if (nx.getMonth() !== view.getMonth()) { view = new Date(nx.getFullYear(), nx.getMonth(), 1); renderMonth(delta > 0 ? 1 : -1); }
    var n = stage.querySelector('.cal-d[data-d="' + nx.getDate() + '"]'); if (n) n.focus();
  });

  /* ================= CLOCK ================= */
  var clk = el('div', { 'class': 'clk' });
  var read = el('div', { 'class': 'clk-r', 'aria-live': 'polite' });
  var rH = el('button', { type: 'button', 'class': 'clk-seg on', 'aria-label': 'Hour' }, '--');
  var rC = el('span', { 'class': 'clk-colon', 'aria-hidden': 'true' }, ':');
  var rM = el('button', { type: 'button', 'class': 'clk-seg', 'aria-label': 'Minutes' }, '--');
  var ampm = el('div', { 'class': 'clk-ap', role: 'group', 'aria-label': 'AM or PM' });
  var bAM = el('button', { type: 'button', 'class': 'on', 'aria-pressed': 'true' }, 'AM');
  var bPM = el('button', { type: 'button', 'aria-pressed': 'false' }, 'PM');
  ampm.appendChild(el('i', { 'class': 'clk-pill', 'aria-hidden': 'true' })); ampm.appendChild(bAM); ampm.appendChild(bPM);
  read.appendChild(rH); read.appendChild(rC); read.appendChild(rM); read.appendChild(ampm);

  var SIZE = 240, C = 120, R = 92;
  var svg = sv('svg', { viewBox: '0 0 ' + SIZE + ' ' + SIZE, 'class': 'clk-svg', role: 'group', 'aria-label': 'Clock face' });
  svg.appendChild(sv('circle', { cx: C, cy: C, r: 112, 'class': 'clk-bg' }));
  var sweep = sv('circle', { cx: C, cy: C, r: 112, 'class': 'clk-sweep' });
  svg.appendChild(sweep);
  var handG = sv('g', { 'class': 'clk-hand' });
  handG.appendChild(sv('line', { x1: C, y1: C, x2: C, y2: C - R + 18, 'class': 'clk-line' }));
  handG.appendChild(sv('circle', { cx: C, cy: C - R, r: 19, 'class': 'clk-knob' }));
  handG.appendChild(sv('circle', { cx: C, cy: C - R, r: 3, 'class': 'clk-knob-dot' }));
  svg.appendChild(handG);
  svg.appendChild(sv('circle', { cx: C, cy: C, r: 4.5, 'class': 'clk-pin' }));
  var numsG = sv('g', { 'class': 'clk-nums' });
  svg.appendChild(numsG);
  var dial = el('div', { 'class': 'clk-dial' }); dial.appendChild(svg);

  var hint = el('p', { 'class': 'clk-hint' }, 'Tap the hour, then the minutes. Drag the hand if you like.');
  clk.appendChild(read); clk.appendChild(dial); clk.appendChild(hint);
  F.time.body.appendChild(clk);

  var mode = 'h', angle = 0, firstOpen = true;
  function ptFor(i, r) { var a = (i * 30 - 90) * Math.PI / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; }
  function buildNums() {
    numsG.innerHTML = '';
    var i, p, t, label, val, g, c;
    for (i = 0; i < 12; i++) {
      val = mode === 'h' ? (i === 0 ? 12 : i) : i * 5;
      label = mode === 'h' ? '' + val : pad(val);
      p = ptFor(i, R);
      g = sv('g', { 'class': 'clk-n', 'data-v': val, tabindex: '0', role: 'button', 'aria-label': (mode === 'h' ? 'Hour ' : 'Minute ') + label });
      g.style.setProperty('--i', i);
      c = sv('circle', { cx: p[0], cy: p[1], r: 19, 'class': 'clk-hit' });
      t = sv('text', { x: p[0], y: p[1], 'text-anchor': 'middle', 'dominant-baseline': 'central' }); t.textContent = label;
      g.appendChild(c); g.appendChild(t);
      (function (v) {
        g.addEventListener('click', function (e) { e.stopPropagation(); commit(v); });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); commit(v); } });
      })(val);
      numsG.appendChild(g);
    }
    numsG.classList.remove('swap'); void numsG.getBoundingClientRect(); numsG.classList.add('swap');
    markSel();
  }
  function curVal() { return mode === 'h' ? state.h : state.m; }
  function markSel() {
    var v = curVal();
    [].forEach.call(numsG.children, function (g) { g.classList.toggle('sel', v != null && +g.getAttribute('data-v') === v); });
  }
  function setAngle(deg, instant) {
    /* keep the hand travelling the short way round */
    var diff = ((deg - angle) % 360 + 540) % 360 - 180;
    angle = angle + diff;
    if (instant || RM) { handG.style.transition = 'none'; }
    handG.style.transform = 'rotate(' + angle + 'deg)';
    if (instant || RM) { void handG.getBoundingClientRect(); handG.style.transition = ''; }
  }
  function valAngle(v) { return mode === 'h' ? (v % 12) * 30 : v * 6; }
  function showHand() {
    var v = curVal();
    handG.classList.toggle('idle', v == null);
    if (v == null) { setAngle(mode === 'h' ? 0 : 0, true); handG.style.opacity = '0'; }
    else { handG.style.opacity = '1'; setAngle(valAngle(v)); }
  }
  function setMode(m) {
    if (mode === m && !firstOpen) return;
    mode = m;
    rH.classList.toggle('on', m === 'h'); rM.classList.toggle('on', m === 'm');
    dial.classList.toggle('m', m === 'm');
    buildNums(); showHand();
    sweep.classList.remove('go'); void sweep.getBoundingClientRect(); sweep.classList.add('go');
  }
  function clockEnter() {
    if (firstOpen) { firstOpen = false; mode = 'm'; setMode('h'); }
  }
  function paintRead() {
    rH.textContent = state.h == null ? '--' : state.h;
    rM.textContent = state.m == null ? '--' : pad(state.m);
    [rH, rM].forEach(function (s) { s.classList.remove('tick'); });
  }
  function bump(s) { s.classList.remove('tick'); void s.offsetWidth; s.classList.add('tick'); }
  function commit(v) {
    if (mode === 'h') {
      state.h = v; paintRead(); bump(rH); markSel(); showHand();
      setTimeout(function () { setMode('m'); }, RM ? 0 : 340);
    } else {
      state.m = v; if (state.h == null) state.h = 12;
      paintRead(); bump(rM); markSel(); showHand(); setVal('time');
      F.time.wrap.classList.add('spin'); setTimeout(function () { F.time.wrap.classList.remove('spin'); }, 900);
      setTimeout(function () { open('time', false); }, RM ? 0 : 650);
    }
  }
  rH.addEventListener('click', function () { setMode('h'); });
  rM.addEventListener('click', function () { setMode('m'); });
  function setAP(ap) {
    state.ap = ap;
    bAM.classList.toggle('on', ap === 'AM'); bPM.classList.toggle('on', ap === 'PM');
    bAM.setAttribute('aria-pressed', ap === 'AM'); bPM.setAttribute('aria-pressed', ap === 'PM');
    ampm.classList.toggle('pm', ap === 'PM');
    dial.classList.toggle('pm', ap === 'PM');
    if (state.h != null && state.m != null) setVal('time');
  }
  bAM.addEventListener('click', function () { setAP('AM'); });
  bPM.addEventListener('click', function () { setAP('PM'); });

  /* drag / tap anywhere on the dial */
  var dragging = false;
  function fromEvent(e) {
    var r = svg.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
    var deg = (Math.atan2(y, x) * 180 / Math.PI + 90 + 360) % 360, v;
    if (mode === 'h') { v = Math.round(deg / 30) % 12; if (v === 0) v = 12; }
    else { v = Math.round(deg / 6) % 60; v = Math.round(v / 5) * 5 % 60; }
    return v;
  }
  svg.addEventListener('pointerdown', function (e) {
    if (e.target.closest && e.target.closest('.clk-n')) return;
    dragging = true; try { svg.setPointerCapture(e.pointerId); } catch (x) { }
    dial.classList.add('drag'); var v = fromEvent(e);
    if (mode === 'h') state.h = v; else state.m = v;
    paintRead(); markSel(); showHand();
  });
  svg.addEventListener('pointermove', function (e) {
    if (!dragging) return; var v = fromEvent(e), old = curVal();
    if (v === old) return;
    if (mode === 'h') state.h = v; else state.m = v;
    paintRead(); markSel(); showHand();
  });
  function endDrag() { if (!dragging) return; dragging = false; dial.classList.remove('drag'); commit(curVal()); }
  svg.addEventListener('pointerup', endDrag); svg.addEventListener('pointercancel', function () { dragging = false; dial.classList.remove('drag'); });

  /* ---------- values ---------- */
  function timeText() { return state.h == null || state.m == null ? '' : state.h + ':' + pad(state.m) + ' ' + state.ap; }
  function dateText() { return state.date ? fmtDate(state.date) : ''; }
  function setVal(k) {
    var f = F[k], t = k === 'date' ? dateText() : timeText();
    f.val.textContent = t || f.val.getAttribute('data-ph');
    f.val.classList.toggle('has', !!t);
    f.wrap.classList.toggle('filled', !!t);
    f.clr.hidden = !t;
    if (t) { f.val.classList.remove('swap'); void f.val.offsetWidth; f.val.classList.add('swap'); }
  }
  F.date.clr.addEventListener('click', function () {
    state.date = null; setVal('date'); renderMonth(0); F.date.btn.focus();
  });
  F.time.clr.addEventListener('click', function () {
    state.h = null; state.m = null; paintRead(); setVal('time'); mode = 'm'; setMode('h'); F.time.btn.focus();
  });
  function reset() {
    state.date = null; state.h = null; state.m = null; setAP('AM');
    setVal('date'); setVal('time'); paintRead(); renderMonth(0); mode = 'm'; setMode('h');
  }

  renderMonth(0); paintRead();
  window.TMSPick = {
    date: function () { return state.date ? state.date.getFullYear() + '-' + pad(state.date.getMonth() + 1) + '-' + pad(state.date.getDate()) : ''; },
    time: function () { return timeText() ? (function () { var h = state.h % 12 + (state.ap === 'PM' ? 12 : 0); return pad(h) + ':' + pad(state.m); })() : ''; },
    dateText: dateText, timeText: timeText, reset: reset
  };
})();
