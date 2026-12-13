/* Interactive demo booking widget (zero dependencies, no network calls).
   Configured per business via window.DEMO_BOOKING_CONFIG. Nothing is submitted anywhere; it is a preview. */
(function () {
  var C = window.DEMO_BOOKING_CONFIG;
  if (!C || document.getElementById('db-root')) return;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  /* ---------- holidays (only skipped when config.closedHolidays is true) ---------- */
  function nthWeekday(y, m, wd, n) { var d = new Date(y, m, 1); var off = (wd - d.getDay() + 7) % 7; return 1 + off + (n - 1) * 7; }
  function lastWeekday(y, m, wd) { var d = new Date(y, m + 1, 0); return d.getDate() - ((d.getDay() - wd + 7) % 7); }
  function isMajorHoliday(d) {
    var y = d.getFullYear(), m = d.getMonth(), dd = d.getDate();
    if (m === 0 && dd === 1) return true;
    if (m === 4 && dd === lastWeekday(y, 4, 1)) return true;        // Memorial Day
    if (m === 6 && dd === 4) return true;                           // Independence Day
    if (m === 8 && dd === nthWeekday(y, 8, 1, 1)) return true;       // Labor Day
    if (m === 10 && dd === nthWeekday(y, 10, 4, 4)) return true;     // Thanksgiving
    if (m === 11 && dd === 25) return true;                         // Christmas
    return false;
  }

  function parseHM(s) { var p = String(s).split(':'); return (+p[0]) * 60 + (+(p[1] || 0)); }
  function slotText(v) { return typeof v === 'string' && v.charAt(0) === 'w' ? (C.preferredWindows[+v.slice(1)] || v) : fmtTime(v); }
  function fmtTime(min) { var h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? 'PM' : 'AM', hh = h % 12 || 12; return hh + ':' + (m < 10 ? '0' : '') + m + ' ' + ap; }
  function nowLA() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: C.timeZone || 'America/Los_Angeles', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      return { d: new Date(+o.year, +o.month - 1, +o.day), mins: ((+o.hour) % 24) * 60 + (+o.minute) };
    } catch (e) { var n = new Date(); return { d: new Date(n.getFullYear(), n.getMonth(), n.getDate()), mins: n.getHours() * 60 + n.getMinutes() }; }
  }
  function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }

  /* weekdayHours: array of 7 entries (index 0 = Sunday); null = closed / not listed. */
  var WH = C.weekdayHours || [];
  function hoursFor(d) {
    if (C.closedHolidays && isMajorHoliday(d)) return null;
    return WH[d.getDay()] || null;
  }
  function slotsFor(d, isToday, nowMins) {
    var h = hoursFor(d); if (!h) return [];
    var step = C.slotMinutes || 30, out = [];
    if (C.preferredWindows) return C.preferredWindows.map(function (w, i) { return 'w' + i; });
    for (var t = parseHM(h[0]); t + step <= parseHM(h[1]); t += step) {
      if (isToday && t <= nowMins + 30) continue;
      if (C.breaks && C.breaks[d.getDay()]) { var bk = C.breaks[d.getDay()]; if (t < parseHM(bk[1]) && t + step > parseHM(bk[0])) continue; }
      out.push(t);
    }
    return out;
  }
  function openDays(count) {
    var n = nowLA(), res = [], i = 0;
    while (res.length < count && i < 60) {
      var d = new Date(n.d.getFullYear(), n.d.getMonth(), n.d.getDate() + i);
      var today = i === 0;
      if (hoursFor(d) && slotsFor(d, today, n.mins).length) res.push({ d: d, today: today, tomorrow: i === 1 });
      i++;
    }
    return res;
  }

  /* ---------- DOM ---------- */
  var root = el('div', 'db-root'); root.id = 'db-root';
  root.setAttribute('data-mode', C.mode === 'dark' ? 'dark' : 'light');
  var col = { accent: C.accent, accentHover: C.accentHover, onAccent: C.onAccent, surface: C.surface, text: C.text, muted: C.muted, tint: C.tint, border: C.border, bg: C.bg, headBg: C.headBg, headText: C.headText, accentText: C.accentText };
  for (var k in col) if (col[k]) root.style.setProperty('--db-' + k.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }), col[k]);
  if (C.fontBody) root.style.setProperty('--db-font', C.fontBody);
  if (C.fontHead) root.style.setProperty('--db-font-head', C.fontHead);

  var back = el('div', 'db-backdrop');
  var modal = el('div', 'db-modal');
  modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-labelledby', 'db-title');
  var head = el('div', 'db-head');
  var hl = el('div', 'db-hl');
  var title = el('div', 'db-title', C.name); title.id = 'db-title';
  hl.appendChild(title); hl.appendChild(el('span', 'db-badge', C.badge || 'Interactive Booking Demo'));
  var x = el('button', 'db-x', '\u00d7'); x.type = 'button'; x.setAttribute('aria-label', 'Close booking');
  if (C.closeLabel) x.setAttribute('aria-label', C.closeLabel);
  head.appendChild(hl); head.appendChild(x);

  var body = el('div', 'db-body');
  var formView = el('form', 'db-form'); formView.noValidate = true;
  var state = { service: null, visit: (C.visitTypes && C.visitTypes[0]) || 'New Patient', day: null, slot: null };

  function section(num, label, hint) {
    var s = el('div', 'db-sec');
    var h = el('div', 'db-sh'); h.appendChild(el('span', 'db-num', String(num))); h.appendChild(el('h3', '', label));
    if (hint) h.appendChild(el('span', 'db-hint', hint));
    s.appendChild(h); return s;
  }

  /* Step 1 */
  var s1 = section(1, C.serviceLabel || 'Choose a service');
  var svcWrap = el('div', 'db-svcs'); svcWrap.setAttribute('role', 'radiogroup'); svcWrap.setAttribute('aria-label', 'Service');
  (C.services || []).forEach(function (sv) {
    var name = typeof sv === 'string' ? sv : sv.name, desc = typeof sv === 'string' ? '' : (sv.desc || '');
    var b = el('button', 'db-svc'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false'); b.dataset.value = name;
    b.appendChild(el('span', 'db-svc-n', name)); if (desc) b.appendChild(el('span', 'db-svc-d', desc));
    b.addEventListener('click', function () { state.service = name; refresh(); });
    svcWrap.appendChild(b);
  });
  s1.appendChild(svcWrap);
  var vt = el('div', 'db-vt'); vt.setAttribute('role', 'radiogroup'); vt.setAttribute('aria-label', 'Visit type');
  (C.visitTypes || ['New Patient', 'Returning Patient']).forEach(function (v) {
    var b = el('button', 'db-vtb', v); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.value = v;
    b.addEventListener('click', function () { state.visit = v; refresh(); });
    vt.appendChild(b);
  });
  var vtRow = el('div', 'db-vtrow'); vtRow.appendChild(el('span', 'db-lbl', C.visitLabel || 'Visit type')); vtRow.appendChild(vt);
  s1.appendChild(vtRow);
  if (C.visitNote) s1.appendChild(el('p', 'db-note', C.visitNote));

  /* Step 2 */
  var s2 = section(2, C.dateLabel || 'Pick a date & time');
  var dates = el('div', 'db-dates'); dates.setAttribute('role', 'radiogroup'); dates.setAttribute('aria-label', 'Date');
  var slots = el('div', 'db-slots');
  var days = [];
  function buildDates() {
    dates.innerHTML = ''; days = openDays(C.dateCount || 8);
    days.forEach(function (o, i) {
      var b = el('button', 'db-date'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.i = String(i);
      b.appendChild(el('span', 'db-date-top', o.today ? 'Today' : o.tomorrow ? 'Tomorrow' : DAY[o.d.getDay()].slice(0, 3)));
      b.appendChild(el('span', 'db-date-num', String(o.d.getDate())));
      b.appendChild(el('span', 'db-date-mon', MON[o.d.getMonth()]));
      b.setAttribute('aria-label', DAY[o.d.getDay()] + ', ' + MONL[o.d.getMonth()] + ' ' + o.d.getDate());
      b.addEventListener('click', function () { state.day = o; state.slot = null; buildSlots(); refresh(); });
      dates.appendChild(b);
    });
    if (!state.day || !days.some(function (o) { return sameDay(o.d, state.day.d); })) state.day = days[0] || null;
    buildSlots();
  }
  function buildSlots() {
    slots.innerHTML = '';
    if (!state.day) { slots.appendChild(el('p', 'db-note', 'No open days found — please call.')); return; }
    var n = nowLA(), list = slotsFor(state.day.d, sameDay(state.day.d, n.d), n.mins);
    var groups = [['Morning', function (t) { return t < 12 * 60; }], ['Midday', function (t) { return t >= 12 * 60 && t < 14 * 60; }], ['Afternoon', function (t) { return t >= 14 * 60 && t < 17 * 60; }], ['Evening', function (t) { return t >= 17 * 60; }]];
    groups.forEach(function (g) {
      var items = C.preferredWindows ? (g[0] === 'Morning' ? list : []) : list.filter(g[1]); if (!items.length) return;
      var w = el('div', 'db-sg'); if (!C.preferredWindows) w.appendChild(el('div', 'db-sgt', g[0]));
      var row = el('div', 'db-sgr');
      items.forEach(function (t) {
        var b = el('button', 'db-slot', slotText(t)); b.type = 'button'; b.dataset.t = String(t);
        b.addEventListener('click', function () { state.slot = t; refresh(); });
        row.appendChild(b);
      });
      w.appendChild(row); slots.appendChild(w);
    });
  }
  s2.appendChild(dates); s2.appendChild(slots);
  if (C.hoursNote) s2.appendChild(el('p', 'db-note', C.hoursNote));

  /* Step 3 */
  var s3 = section(3, C.detailsLabel || 'Your details');
  var grid = el('div', 'db-grid');
  function field(label, name, type, req, ph, ac) {
    var w = el('label', 'db-field'); var l = el('span', 'db-lbl', label + (req ? '' : ' (optional)'));
    var i = el('input', 'db-in'); i.type = type; i.name = name; i.placeholder = ph || ''; if (ac) i.autocomplete = ac;
    if (req) i.required = true;
    w.appendChild(l); w.appendChild(i); grid.appendChild(w); return i;
  }
  var fName = field('Name', 'name', 'text', true, 'Your full name', 'name');
  var fPhone = field('Phone', 'phone', 'tel', true, '(818) 555-0123', 'tel');
  var fEmail = field('Email', 'email', 'email', false, 'you@example.com', 'email');
  var fNotes = field(C.notesLabel || 'Insurance / notes', 'notes', 'text', false, C.notesPlaceholder || 'Optional: insurance plan or what brings you in');
  s3.appendChild(grid);
  var err = el('p', 'db-err'); err.setAttribute('role', 'alert'); s3.appendChild(err);

  var actions = el('div', 'db-actions');
  var summary = el('div', 'db-sel', '');
  var submit = el('button', 'db-submit', C.submitLabel || 'Request Appointment (Demo)'); submit.type = 'submit';
  actions.appendChild(summary); actions.appendChild(submit);

  formView.appendChild(s1); formView.appendChild(s2); formView.appendChild(s3); formView.appendChild(actions);

  /* Confirmation */
  var done = el('div', 'db-done'); done.hidden = true;
  var chk = el('div', 'db-check'); chk.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  done.appendChild(chk);
  done.appendChild(el('h3', 'db-done-h', C.confirmHeading || 'Request received (demo)'));
  done.appendChild(el('p', 'db-done-s', 'Here\u2019s what your ' + (C.customerWord || 'patient') + '\u2019s request summary would look like:'));
  var card = el('dl', 'db-card'); done.appendChild(card);
  var call = el('div', 'db-callout', C.demoCallout || 'Interactive demo preview \u2014 no real appointment was booked and nothing was sent. On your live site, requests go straight to your email or phone by text (or sync with your booking calendar) and send the patient an automatic confirmation.');
  done.appendChild(call);
  var dAct = el('div', 'db-dact');
  var again = el('button', 'db-again', C.againLabel || 'Try Another Slot'); again.type = 'button';
  var closeB = el('button', 'db-doneb', 'Done'); closeB.type = 'button';
  dAct.appendChild(again); dAct.appendChild(closeB); done.appendChild(dAct);

  body.appendChild(formView); body.appendChild(done);
  modal.appendChild(head); modal.appendChild(body);
  root.appendChild(back); root.appendChild(modal);

  function dateLong(d) { return DAY[d.getDay()] + ', ' + MONL[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear(); }
  function refresh() {
    Array.prototype.forEach.call(svcWrap.children, function (b) { var on = b.dataset.value === state.service; b.classList.toggle('db-on', on); b.setAttribute('aria-checked', String(on)); });
    Array.prototype.forEach.call(vt.children, function (b) { var on = b.dataset.value === state.visit; b.classList.toggle('db-on', on); b.setAttribute('aria-checked', String(on)); });
    Array.prototype.forEach.call(dates.children, function (b) { var o = days[+b.dataset.i]; var on = !!(state.day && o && sameDay(o.d, state.day.d)); b.classList.toggle('db-on', on); b.setAttribute('aria-checked', String(on)); });
    Array.prototype.forEach.call(slots.querySelectorAll('.db-slot'), function (b) { b.classList.toggle('db-on', b.dataset.t === String(state.slot)); });
    var parts = [];
    if (state.service) parts.push(state.service);
    if (state.day && state.slot != null) parts.push(DAY[state.day.d.getDay()].slice(0, 3) + ' ' + MON[state.day.d.getMonth()] + ' ' + state.day.d.getDate() + ' \u00b7 ' + slotText(state.slot));
    summary.textContent = parts.length ? parts.join('  \u2022  ') : (C.summaryPlaceholder || 'Select a service, date and time');
    summary.classList.toggle('db-sel-empty', !parts.length);
  }

  function reset(full) {
    if (full) { state.service = null; state.visit = (C.visitTypes && C.visitTypes[0]) || 'New Patient'; state.day = null; state.slot = null; formView.reset(); }
    else { state.slot = null; }
    err.textContent = ''; buildDates(); refresh();
    done.hidden = true; formView.hidden = false; body.scrollTop = 0;
  }

  formView.addEventListener('submit', function (e) {
    e.preventDefault();
    var missing = [];
    if (!state.service) missing.push(C.missingService || 'a service');
    if (!state.day || state.slot == null) missing.push(C.missingTime || 'a date and time');
    var nm = fName.value.trim(), ph = fPhone.value.trim();
    if (!nm) missing.push('your name');
    if (ph.replace(/\D/g, '').length < 7) missing.push('a valid phone number');
    if (missing.length) {
      err.textContent = 'Please add ' + missing.join(', ').replace(/, ([^,]*)$/, ' and $1') + '.';
      var first = !state.service ? s1 : (!state.day || state.slot == null) ? s2 : !nm ? fName : fPhone;
      if (first.focus && first !== s1 && first !== s2) first.focus(); else body.scrollTo({ top: first.offsetTop - 8, behavior: 'smooth' });
      return;
    }
    err.textContent = '';
    card.innerHTML = '';
    [[C.serviceRowLabel || 'Service', state.service], [C.visitLabel || 'Visit type', state.visit], [C.preferredWindows ? (C.dateRowLabel || 'Preferred day & time') : 'Date & time', dateLong(state.day.d) + (C.preferredWindows ? ' \u00b7 ' : ' at ') + slotText(state.slot)], ['Name', nm], ['Phone', ph]].concat(fEmail.value.trim() ? [['Email', fEmail.value.trim()]] : []).concat(fNotes.value.trim() ? [['Notes', fNotes.value.trim()]] : []).forEach(function (r) {
      card.appendChild(el('dt', '', r[0])); card.appendChild(el('dd', '', r[1]));
    });
    formView.hidden = true; done.hidden = false; body.scrollTop = 0;
    setTimeout(function () { closeB.focus({ preventScroll: true }); }, 40);
  });
  again.addEventListener('click', function () { reset(false); });
  closeB.addEventListener('click', function () { close(); });

  var lastFocus = null, isOpen = false;
  function closeChat() {
    try { if (window.DemoChat && document.querySelector('#dc-root.dc-open')) window.DemoChat.close(); } catch (e) {}
  }
  function open(trigger) {
    closeChat();
    lastFocus = trigger || document.activeElement;
    if (!done.hidden) reset(true);
    buildDates(); refresh();
    root.classList.add('db-open'); isOpen = true;
    document.documentElement.classList.add('db-lock');
    setTimeout(function () { x.focus({ preventScroll: true }); }, 60);
  }
  function close() {
    if (!isOpen) return;
    root.classList.remove('db-open'); isOpen = false;
    document.documentElement.classList.remove('db-lock');
    if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
  }
  x.addEventListener('click', close);
  back.addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    if (!isOpen) return;
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    if (e.key === 'Tab') {
      var f = Array.prototype.filter.call(modal.querySelectorAll('button,input,[href]'), function (n) { return !n.disabled && n.offsetParent !== null; });
      if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  }, true);
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-open-booking]');
    if (t) { e.preventDefault(); open(t); return; }
    if (isOpen && e.target.closest && e.target.closest('.dc-launch')) close();
  });

  document.body.appendChild(root);
  buildDates(); refresh();
  window.DemoBooking = { open: open, close: close, isOpen: function () { return isOpen; } };
})();
