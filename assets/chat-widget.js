/* Demo customer Q&A chat widget (zero dependencies, no network calls).
   Answers only from the verified facts in window.DEMO_CHAT_CONFIG; anything else gets an honest demo placeholder. */
(function () {
  var C = window.DEMO_CHAT_CONFIG;
  if (!C || document.getElementById('dc-root')) return;
  var col = C.colors || {};
  var root = document.createElement('div');
  root.id = 'dc-root';
  var map = { primary: '--dc-primary', onPrimary: '--dc-on', tint: '--dc-tint', surface: '--dc-surface', text: '--dc-text', muted: '--dc-muted', border: '--dc-border', ring: '--dc-ring' };
  for (var k in map) if (col[k]) root.style.setProperty(map[k], col[k]);
  if (!col.ring) root.style.setProperty('--dc-ring', col.surface || '#fff');
  if (document.querySelector('.mbar')) root.className = 'dc-has-bar';

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';

  var launch = el('button', 'dc-launch');
  launch.type = 'button'; launch.setAttribute('aria-label', 'Open chat: ' + C.name);
  launch.innerHTML = ICON; launch.appendChild(el('span', '', C.launchLabel || 'Ask us anything'));

  var panel = el('div', 'dc-panel');
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', C.name + ' chat (demo)');
  var head = el('div', 'dc-head');
  head.appendChild(el('div', 'dc-av', (C.name.replace(/[^A-Za-z0-9]/g, ' ').trim().charAt(0) || 'C').toUpperCase()));
  var ht = el('div', 'dc-ht'); ht.appendChild(el('div', 'dc-name', C.name)); ht.appendChild(el('div', 'dc-sub', '24/7 Customer Assistant \u00b7 Demo'));
  head.appendChild(ht);
  var x = el('button', 'dc-x', '\u00d7'); x.type = 'button'; x.setAttribute('aria-label', 'Close chat'); head.appendChild(x);
  var msgs = el('div', 'dc-msgs'); msgs.setAttribute('aria-live', 'polite');
  var chips = el('div', 'dc-chips');
  var form = el('form', 'dc-form'); form.setAttribute('autocomplete', 'off');
  var input = el('input', 'dc-in'); input.type = 'text'; input.placeholder = 'Type your question\u2026'; input.setAttribute('aria-label', 'Type your question'); input.maxLength = 300;
  var send = el('button', 'dc-send', 'Send'); send.type = 'submit';
  form.appendChild(input); form.appendChild(send);
  var foot = el('div', 'dc-foot', 'Demo preview \u2022 answers come from the business\u2019s public info');
  panel.appendChild(head); panel.appendChild(msgs); panel.appendChild(chips); panel.appendChild(form); panel.appendChild(foot);
  root.appendChild(panel); root.appendChild(launch);

  /* ---------- answers ---------- */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function phoneLink() { return { label: '\ud83d\udcde Call ' + C.phone, href: 'tel:' + (C.phoneTel || C.phone.replace(/[^0-9+]/g, '')) }; }
  function todayIdx() {
    try { var w = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'America/Los_Angeles' }).format(new Date()); return DAYS.indexOf(w); }
    catch (e) { return new Date().getDay(); }
  }
  function demoNote() {
    return 'This is a live demo preview\u2014when we launch your site, you just send us your FAQs, policies, or specials and we upload them right into your 24/7 assistant. For now, you can reach us at ' + C.phone + '.';
  }
  function A(text, links, demo) { return { text: text, links: links || [], demo: !!demo }; }

  function hoursAns(q) {
    var i = todayIdx(), t = C.days && C.days[i];
    var lines = (C.hours || []).map(function (h) { return h[0] + ': ' + h[1]; });
    var out = '';
    if (t) out += 'Today (' + DAYS[i] + '): ' + t + '.\n\n';
    out += 'Our hours:\n' + lines.join('\n');
    if (C.hoursNote) out += '\n\n' + C.hoursNote;
    return out;
  }
  function locAns() {
    var out = (C.addressLine || C.address);
    if (C.areaNote) out += '\n' + C.areaNote;
    var links = [];
    if (C.mapsUrl) links.push({ label: '\ud83d\udccd Directions', href: C.mapsUrl });
    links.push(phoneLink());
    return A(out, links);
  }
  function hoursLocAns() {
    var l = locAns();
    return A(hoursAns() + '\n\n' + (C.addressLine || C.address) + (C.areaNote ? '\n' + C.areaNote : ''), l.links);
  }
  function servicesAns() {
    var out = (C.servicesIntro || 'Here\u2019s what we do:') + '\n\u2022 ' + C.services.join('\n\u2022 ');
    var links = [phoneLink()];
    if (C.anchors && C.anchors.menu) links.unshift({ label: 'See the full menu', href: C.anchors.menu, local: true });
    return A(out, links);
  }
  function pricingAns() {
    var P = C.pricing || {}; var out = P.summary || 'Please call us for a quote.';
    if (P.lines && P.lines.length) out += '\n\n\u2022 ' + P.lines.join('\n\u2022 ');
    if (P.note) out += '\n\n' + P.note;
    var links = [];
    if (C.anchors && C.anchors.menu) links.push({ label: 'See full menu & prices', href: C.anchors.menu, local: true });
    links.push(phoneLink());
    return A(out, links);
  }
  function bookAns() {
    var b = C.book || {}; var out = b.text || ('The fastest way is to call us at ' + C.phone + '.');
    var links = [];
    if (b.url) links.push({ label: b.label || 'Book online', href: b.url, ext: true });
    links.push(phoneLink());
    if (C.email) links.push({ label: '\u2709\ufe0f Email', href: 'mailto:' + C.email });
    return A(out, links);
  }
  function contactAns() {
    var out = 'Call us at ' + C.phone + (C.altPhones && C.altPhones.length ? '\n' + C.altPhones.join('\n') : '') + (C.email ? '\nEmail: ' + C.email : '') + '\n' + (C.addressLine || C.address);
    var links = [phoneLink()];
    if (C.email) links.push({ label: '\u2709\ufe0f Email', href: 'mailto:' + C.email });
    if (C.mapsUrl) links.push({ label: '\ud83d\udccd Directions', href: C.mapsUrl });
    return A(out, links);
  }
  function fallbackAns() { return A(demoNote(), [phoneLink()], false); }

  var STOP = /^(the|and|for|you|your|are|have|has|does|can|get|how|what|much|with|about|any|that|this|there|when|where|who|why|is|do|it|its|a|an|of|to|in|on|at|i|we|my|me|us|or|be|if|price|prices|cost|costs|menu|much|many|offer|want|like|need|please|tell|give|show|got|serve)$/;
  function toks(s) { return (s.toLowerCase().replace(/[^a-z0-9$ ]/g, ' ').split(/\s+/)).filter(function (w) { return w.length >= 3 && !STOP.test(w); }); }
  function stem(w) { return w.replace(/(ies)$/, 'y').replace(/(es|s)$/, ''); }
  function itemHits(q) {
    var items = (C.pricing && C.pricing.items) || []; if (!items.length) return [];
    var qt = toks(q).map(stem); if (!qt.length) return [];
    var scored = [];
    items.forEach(function (it) {
      var nt = toks(it.n + ' ' + (it.s || '')).map(stem), sc = 0;
      qt.forEach(function (w) { if (w.length >= 4 && nt.some(function (n) { return n === w || (n.length >= 5 && w.length >= 5 && (n.indexOf(w) === 0 || w.indexOf(n) === 0)); })) sc++; });
      if (sc) scored.push({ it: it, sc: sc });
    });
    scored.sort(function (a, b) { return b.sc - a.sc; });
    if (!scored.length) return [];
    var top = scored[0].sc;
    return scored.filter(function (s) { return s.sc === top; }).slice(0, 6).map(function (s) { return s.it; });
  }

  function has(q, re) { return re.test(q); }
  function answer(raw) {
    var q = ' ' + raw.toLowerCase().replace(/[^a-z0-9$\' ]/g, ' ') + ' ';
    if (has(q, /\b(hi|hello|hey|howdy|good (morning|afternoon|evening))\b/) && q.trim().split(/\s+/).length <= 4) return A('Hi there! Ask me about our hours, services, pricing, or how to book\u2014or tap one of the questions below.');
    if (has(q, /\b(thanks|thank you|thx|great|awesome|perfect)\b/) && q.trim().split(/\s+/).length <= 5) return A('You\u2019re welcome! Anything else I can help with?');
    // custom / unverified topics -> honest demo placeholder
    if (has(q, /\b(parking|park|special|specials|deal|deals|discount|discounts|policy|policies|refund|warranty|guarantee|wifi|wi fi|reviews?|gluten|vegan|allerg\w*|kids|dog|dogs|pet|pets|wheelchair|accessible|cancel\w*|deposit|tip|gift card|gift cards|catering menu|financing)\b/)) {
      var ex0 = matchExtra(q); if (ex0) return ex0;
      var f = fallbackAns(); if (has(q, /\b(parking|park)\b/)) f.text = 'Great question about parking\u2014I don\u2019t have verified parking details yet. ' + demoNote() + '\n\nWe\u2019re at ' + (C.addressLine || C.address) + '.'; return f;
    }
    var ex = matchExtra(q); if (ex) return ex;
    var intents = {
      book: has(q, /\b(book|booking|appointment|appointments|reserve|reservation|reservations|schedule|consult|consultation|walk ?in|walk ins|order|ordering|takeout|take out|pickup|pick up)\b/),
      price: has(q, /\b(price|prices|pricing|cost|costs|how much|quote|quotes|estimate|estimates|fee|fees|rate|rates|menu|insurance|cheap|afford\w*|charge|charges|pay|payment|cash|coupon|coupons|\$)\b|\$/),
      hours: has(q, /\b(hour|hours|open|opens|opening|close|closes|closing|closed|today|tonight|tomorrow|weekend|weekends|sunday|monday|tuesday|wednesday|thursday|friday|saturday|time|times|late|early|holiday|holidays)\b/),
      loc: has(q, /\b(address|where|located|location|locations|directions|direction|map|street|find you|near|get there|neighborhood|area|serve|serving|service area)\b/),
      phone: has(q, /\b(phone|call|number|contact|email|reach|text|talk|speak|owner|manager)\b/),
      svc: has(q, /\b(service|services|what do you|offer|offers|specialt\w*|repair|fix|do you (do|fix|repair|have|sell|make|serve|carry)|anything|capabilit\w*|work on)\b/)
    };
    var hits = itemHits(raw);
    if (hits.length && (intents.price || !(intents.hours || intents.loc || intents.phone || intents.book))) {
      var lines = hits.map(function (h) { return '\u2022 ' + h.n + ' \u2014 ' + h.p; });
      var out = 'Here\u2019s what I found on our published ' + (C.pricing && C.pricing.itemWord || 'menu') + ':\n' + lines.join('\n');
      if (C.pricing && C.pricing.itemNote) out += '\n\n' + C.pricing.itemNote;
      var lk = [phoneLink()]; if (C.anchors && C.anchors.menu) lk.unshift({ label: 'See full menu & prices', href: C.anchors.menu, local: true });
      return A(out, lk);
    }
    if (intents.book) return bookAns();
    if (intents.price) return pricingAns();
    if (intents.hours && intents.loc) return hoursLocAns();
    if (intents.hours) return A(hoursAns(), [phoneLink()]);
    if (intents.loc) return locAns();
    if (intents.phone) return contactAns();
    if (intents.svc) return servicesAns();
    return fallbackAns();
  }
  function matchExtra(q) {
    var ex = C.extras || [];
    for (var i = 0; i < ex.length; i++) {
      var re = new RegExp('\\b(' + ex[i].k.join('|') + ')\\b', 'i');
      if (re.test(q)) { var links = ex[i].links ? ex[i].links.slice() : []; links.push(phoneLink()); return A(ex[i].a, links); }
    }
    return null;
  }

  /* ---------- UI ---------- */
  function addMsg(who, text, links, demo) {
    var m = el('div', 'dc-m ' + (who === 'user' ? 'dc-user' : 'dc-bot'));
    m.appendChild(document.createTextNode(text));
    if (links && links.length) {
      var l = el('div', 'dc-links');
      links.forEach(function (k) {
        var a = el('a', '', k.label); a.href = k.href;
        if (k.ext) { a.target = '_blank'; a.rel = 'noopener'; }
        if (k.local) a.addEventListener('click', function () { setOpen(false); });
        l.appendChild(a);
      });
      m.appendChild(l);
    }
    if (demo) m.appendChild(el('div', 'dc-demo', 'Demo reply'));
    msgs.appendChild(m); msgs.scrollTop = msgs.scrollHeight; return m;
  }
  var busy = false;
  function ask(text) {
    text = (text || '').trim(); if (!text || busy) return;
    addMsg('user', text); busy = true;
    var t = el('div', 'dc-typing'); t.appendChild(el('i')); t.appendChild(el('i')); t.appendChild(el('i'));
    msgs.appendChild(t); msgs.scrollTop = msgs.scrollHeight;
    var a = answer(text);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); addMsg('bot', a.text, a.links, a.demo); busy = false; }, 420);
  }
  var CH = C.chips || {};
  var chipDefs = [
    ['hours', CH.hours || 'Hours & location', function () { return hoursLocAns(); }],
    ['svc', CH.services || 'Services', function () { return servicesAns(); }],
    ['price', CH.pricing || 'Pricing', function () { return pricingAns(); }],
    ['book', CH.book || 'Book / Contact', function () { return bookAns(); }]
  ];
  chipDefs.forEach(function (d) {
    var b = el('button', 'dc-chip', d[1]); b.type = 'button';
    b.addEventListener('click', function () {
      if (busy) return; addMsg('user', d[1]); busy = true;
      var t = el('div', 'dc-typing'); t.appendChild(el('i')); t.appendChild(el('i')); t.appendChild(el('i')); msgs.appendChild(t); msgs.scrollTop = msgs.scrollHeight;
      var a = d[2]();
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); addMsg('bot', a.text, a.links, false); busy = false; }, 380);
    });
    chips.appendChild(b);
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value; input.value = ''; ask(v); });

  var welcomed = false;
  function setOpen(o) {
    if (o) {
      root.classList.add('dc-open');
      if (!welcomed) {
        welcomed = true;
        addMsg('bot', C.welcome || ('Hi! Welcome to ' + C.name + '. I can answer questions about our hours, services, pricing, and booking. What would you like to know?'));
      }
      setTimeout(function () { input.focus({ preventScroll: true }); }, 30);
    } else { root.classList.remove('dc-open'); launch.focus({ preventScroll: true }); }
  }
  launch.addEventListener('click', function () { setOpen(true); });
  x.addEventListener('click', function () { setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('dc-open')) setOpen(false); });
  window.DemoChat = { open: function () { setOpen(true); }, close: function () { setOpen(false); }, ask: ask };

  document.body.appendChild(root);
})();
