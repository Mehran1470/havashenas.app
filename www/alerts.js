/* هشدارهای هوا: حالت ساده (کارت‌های کشویی) و حالت پیشرفته (کارت به سبک Apple Weather) */
(function () {
  'use strict';
  if (window.__hsAlerts) return;
  window.__hsAlerts = true;

  var LEVELS = { 1: ['توجه', '#ffd54a', 'Advisory'], 2: ['خطر', '#ff9a3c', 'Warning'], 3: ['خطرناک', '#ff5252', 'Severe Warning'] };

  var st = document.createElement('style');
  st.textContent =
    '.hsa-wrap{margin-top:16px}' +
    '.hsa-track{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;border-radius:var(--radius,24px)}' +
    '.hsa-track::-webkit-scrollbar{display:none}' +
    '.hsa-card{flex:0 0 100%;scroll-snap-align:center;box-sizing:border-box;min-height:118px;padding:18px 20px;background:var(--glass-bg);border:1px solid var(--glass-border);border-right:5px solid var(--hsa-c);border-radius:var(--radius,24px);backdrop-filter:blur(16px)}' +
    '.hsa-head{font-size:13px;font-weight:700;color:var(--hsa-c)}' +
    '.hsa-msg{font-size:16px;font-weight:700;margin-top:8px;line-height:1.8}' +
    '.hsa-sub{font-size:12px;color:var(--text-dim);margin-top:6px;line-height:1.7}' +
    '.hsa-dots{display:flex;justify-content:center;gap:8px;margin-top:10px}' +
    '.hsa-dots b{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.3)}' +
    '.hsa-dots b.on{background:#fff}' +
    '.hsa-adv{direction:ltr;text-align:left;margin:2px 16px 14px;padding:14px 16px;background:var(--adv-card);border:1px solid var(--adv-card-line);border-radius:22px;backdrop-filter:blur(20px) saturate(140%);-webkit-backdrop-filter:blur(20px) saturate(140%);cursor:pointer;flex:none}' +
    '.hsa-adv-t{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:600;letter-spacing:.6px;text-transform:uppercase;opacity:.75}' +
    '.hsa-adv-h{font-size:17px;font-weight:600;margin-top:8px}' +
    '.hsa-adv-b{font-size:14px;line-height:1.45;margin-top:4px;opacity:.9}' +
    '.hsa-adv-more{display:flex;justify-content:space-between;margin-top:10px;padding-top:10px;border-top:1px solid var(--adv-card-line);font-size:14px}' +
    '.hsa-adv-item{margin-top:12px;padding-top:12px;border-top:1px solid var(--adv-card-line)}' +
    '.hsa-site{display:block;flex:none;margin:20px 8px 10px;padding:14px;border-radius:16px;text-align:center;direction:rtl;font-size:15px;font-weight:800;text-decoration:none;color:#03130a;background:#39ff14;box-shadow:0 0 12px #39ff14,0 0 28px rgba(57,255,20,.6);animation:hsaBounce 1.2s ease-in-out infinite}' +
    '@keyframes hsaBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}' +
    'html.hsa-lite *,html.hsa-lite *::before,html.hsa-lite *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}' +
    'html.hsa-lite .adv-sky,html.hsa-lite .adv-flash,html.hsa-lite .adv-bolt{display:none!important}';
  document.head.appendChild(st);

  function fa(n, d) { return Number(n).toLocaleString('fa-IR', { maximumFractionDigits: d || 0, useGrouping: false }); }
  function hm(iso, loc) { return new Date(iso).toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit', hour12: false }); }
  function getJSON(u) {
    return fetch(u, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function lvl(v, a, b, c) { return v >= c ? 3 : v >= b ? 2 : v >= a ? 1 : 0; }
  function start(times, cur) {
    var ref = String(cur).slice(0, 13) + ':00';
    var i = times.findIndex(function (t) { return t >= ref; });
    return i < 0 ? 0 : i;
  }
  function peak(arr, s, n, low) {
    var best = null;
    for (var i = s; i < Math.min((arr || []).length, s + n); i++) {
      var v = arr[i];
      if (typeof v === 'number' && (!best || (low ? v < best.val : v > best.val))) best = { val: v, i: i };
    }
    return best;
  }

  var cache = {};
  function load(lat, lon) {
    var key = lat.toFixed(3) + ',' + lon.toFixed(3);
    var hit = cache[key];
    if (hit && Date.now() - hit.t < 540000) return hit.p;
    var base = 'latitude=' + lat + '&longitude=' + lon + '&timezone=auto&forecast_days=2';
    var p = Promise.all([
      getJSON('https://api.open-meteo.com/v1/forecast?' + base + '&current=weather_code&wind_speed_unit=kn&hourly=wind_speed_10m,wind_gusts_10m,apparent_temperature,visibility,weather_code'),
      getJSON('https://marine-api.open-meteo.com/v1/marine?' + base + '&hourly=wave_height&cell_selection=sea'),
      getJSON('https://air-quality-api.open-meteo.com/v1/air-quality?' + base + '&current=us_aqi&hourly=pm10')
    ]).then(function (r) {
      if (!r[0] || !r[0].hourly || !r[0].current) { delete cache[key]; return null; }
      return analyse(r[0], r[1], r[2]);
    });
    cache[key] = { t: Date.now(), p: p };
    return p;
  }

  function analyse(wx, sea, air) {
    var h = wx.hourly, s = start(h.time, wx.current.time), list = [];
    function add(level, icon, time, title, msg, sub, en, body) {
      list.push({ level: level, icon: icon, title: title, msg: msg, sub: 'حدود ساعت ' + hm(time, 'fa-IR') + ' • ' + sub, en: en, body: body + ' around ' + hm(time, 'en-GB') + '.' });
    }
    var w = peak(h.wind_speed_10m, s, 24), g = peak(h.wind_gusts_10m, s, 24);
    var lw = w ? lvl(w.val, 20, 27, 34) : 0, lg = g ? lvl(g.val, 27, 34, 41) : 0;
    if (lw || lg) add(Math.max(lw, lg), '💨', h.time[(lg >= lw && g ? g : w).i], 'هشدار باد',
      'باد تا ' + fa(w.val) + ' گره' + (g ? ' و تندباد تا ' + fa(g.val) + ' گره' : ''), 'برای قایق کوچک احتیاط کنید.',
      'Wind', 'Winds up to ' + Math.round(w.val) + ' kn' + (g ? ', gusts ' + Math.round(g.val) + ' kn,' : '') + ' peaking');
    var t = peak(h.apparent_temperature, s, 24);
    if (t && lvl(t.val, 40, 45, 50)) add(lvl(t.val, 40, 45, 50), '🥵', h.time[t.i], 'هشدار گرما',
      'دمای احساسی تا ' + fa(t.val) + ' درجه', 'از فعالیت سنگین در فضای باز پرهیز کنید.',
      'Heat', 'Feels like up to ' + Math.round(t.val) + '°');
    var v = peak(h.visibility, s, 24, true);
    if (v && v.val < 5000) add(v.val < 1000 ? 3 : v.val < 2000 ? 2 : 1, '🌫️', h.time[v.i], 'دید افقی کم',
      'دید افقی تا ' + fa(v.val / 1000, 1) + ' کیلومتر', 'در رانندگی و دریانوردی احتیاط کنید.',
      'Low Visibility', 'Visibility down to ' + (v.val / 1000).toFixed(1) + ' km');
    var tl = 0, ti = 0;
    for (var i = s; i < Math.min(h.weather_code.length, s + 12); i++) {
      var c = h.weather_code[i], l = c === 96 || c === 99 ? 3 : c === 95 ? 2 : 0;
      if (l > tl) { tl = l; ti = i; }
    }
    if (tl) add(tl, '⛈️', h.time[ti], 'رعد و برق', 'احتمال رعدوبرق در ساعات آینده', 'از فضای باز و دریا دور بمانید.',
      'Thunderstorm', 'Thunderstorms possible');
    if (sea && sea.hourly) {
      var m = peak(sea.hourly.wave_height, start(sea.hourly.time, wx.current.time), 24);
      if (m && m.val >= 1) add(lvl(m.val, 1, 1.5, 2.5), '🌊', sea.hourly.time[m.i], 'هشدار موج',
        'ارتفاع موج تا ' + fa(m.val, 1) + ' متر', 'برای قایق کوچک احتیاط کنید.',
        'High Waves', 'Waves up to ' + m.val.toFixed(1) + ' m');
    }
    if (air && air.hourly) {
      var d = peak(air.hourly.pm10, start(air.hourly.time, wx.current.time), 24);
      if (d && d.val >= 150) add(lvl(d.val, 150, 250, 350), '🌪️', air.hourly.time[d.i], 'هشدار گردوغبار',
        'ذرات معلق PM10 تا ' + fa(d.val), 'افراد حساس ماسک بزنند.',
        'Dust', 'PM10 up to ' + Math.round(d.val));
    }
    list.sort(function (a, b) { return b.level - a.level; });
    var aqi = air && air.current && typeof air.current.us_aqi === 'number' ? Math.round(air.current.us_aqi) : null;
    return { list: list, aqi: aqi };
  }

  function el(tag, cls, text, parent) {
    var e = document.createElement(tag);
    e.className = cls;
    if (text) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }

  /* ---------- حالت سبک (بدون انیمیشن) و دکمه‌ی سایت در تنظیمات ---------- */
  var LITE_KEY = 'havashenas_lite', boxes = [];
  function isLite() {
    var saved = null;
    try { saved = localStorage.getItem(LITE_KEY); } catch (e) {}
    if (saved !== null) return saved === '1';
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4;
  }
  function applyLite(on) {
    document.documentElement.classList.toggle('hsa-lite', on);
    boxes.forEach(function (b) { b.checked = on; });
  }

  [['#settingsModal .modal-panel', 'toggle-row', 'toggle-switch'], ['#advSettings .adv-set-scroll', 'adv-set-row', 'adv-toggle']].forEach(function (q) {
    var box = document.querySelector(q[0]);
    if (!box) return;
    var group = el('div', q[1] === 'adv-set-row' ? 'adv-set-group' : 'settings-group', '', box);
    group.style.flex = 'none';
    var row = el('div', q[1], '', group);
    el('span', '', 'حالت سبک (بدون انیمیشن)', row);
    var label = el('label', q[2], '', row);
    var input = el('input', '', '', label);
    input.type = 'checkbox';
    el(q[2] === 'adv-toggle' ? 'i' : 'span', q[2] === 'adv-toggle' ? '' : 'toggle-slider', '', label);
    input.addEventListener('change', function () {
      try { localStorage.setItem(LITE_KEY, input.checked ? '1' : '0'); } catch (e) {}
      applyLite(input.checked);
    });
    boxes.push(input);

    var a = el('a', 'hsa-site', '🌐 مهرانزاری1470 هواشناسی هرمزگان', box);
    a.href = 'https://mehran1470.github.io/havashenas/';
    a.target = '_blank';
    a.rel = 'noopener';
  });
  applyLite(isLite());

  /* ---------- حالت ساده ---------- */
  var wrap = el('div', 'hsa-wrap');
  var hero = document.getElementById('heroCard');
  if (hero) hero.insertAdjacentElement('afterend', wrap);
  var seq = 0;

  function simple() {
    var my = ++seq, c = cities[citySelect.value];
    if (!c) return;
    load(c.lat, c.lon).then(function (r) {
      if (my !== seq) return;
      wrap.innerHTML = '';
      if (!r) return;
      var cards = r.list.map(function (a) {
        return { color: LEVELS[a.level][1], head: a.icon + ' ' + a.title + ' • سطح ' + LEVELS[a.level][0], msg: a.msg, sub: a.sub + ' داده مدل عددی است؛ هشدار رسمی را هم ببینید.' };
      });
      if (!cards.length) cards.push({ color: '#4ade80', head: '✅ بدون هشدار', msg: 'در ۲۴ ساعت آینده هشدار مهمی برای این منطقه نیست.', sub: '' });
      if (r.aqi != null) cards.push({ color: r.aqi <= 50 ? '#4ade80' : r.aqi <= 100 ? '#ffd54a' : r.aqi <= 150 ? '#ff9a3c' : '#ff5252', head: '🍃 کیفیت هوا', msg: 'شاخص ' + fa(r.aqi), sub: '' });
      var track = el('div', 'hsa-track', '', wrap), dots = el('div', 'hsa-dots', '', wrap);
      cards.forEach(function (cd, i) {
        var card = el('div', 'hsa-card', '', track);
        card.style.setProperty('--hsa-c', cd.color);
        el('div', 'hsa-head', cd.head, card);
        el('div', 'hsa-msg', cd.msg, card);
        if (cd.sub) el('div', 'hsa-sub', cd.sub, card);
        if (cards.length > 1) el('b', i ? '' : 'on', '', dots);
      });
      track.addEventListener('scroll', function () {
        var n = Math.round(Math.abs(track.scrollLeft) / (track.clientWidth || 1));
        Array.prototype.forEach.call(dots.children, function (b, i) { b.classList.toggle('on', i === n); });
      }, { passive: true });
    });
  }

  /* ---------- حالت پیشرفته ---------- */
  var content = document.getElementById('advContent');
  function advanced() {
    var header = content && content.querySelector('.adv-header');
    if (!header || !advLastData || header.dataset.hsa) return;
    header.dataset.hsa = '1';
    load(advLastData.lat, advLastData.lon).then(function (r) {
      if (!header.isConnected || !r || !r.list.length) return;
      var top = r.list[0], open = false;
      var card = el('div', 'hsa-adv');
      var title = el('div', 'hsa-adv-t', '', card);
      el('span', '', '⚠︎', title).style.color = LEVELS[top.level][1];
      el('span', '', 'Weather Alert', title);
      el('div', 'hsa-adv-h', top.en + ' ' + LEVELS[top.level][2], card);
      el('div', 'hsa-adv-b', top.body, card);
      var extra = el('div', '', '', card);
      extra.style.display = 'none';
      r.list.slice(1).forEach(function (a) {
        var item = el('div', 'hsa-adv-item', '', extra);
        el('div', 'hsa-adv-h', a.en + ' ' + LEVELS[a.level][2], item).style.marginTop = '0';
        el('div', 'hsa-adv-b', a.body, item);
      });
      el('div', 'hsa-adv-item hsa-adv-b', 'Based on Open-Meteo model data. Check official warnings too.', extra);
      var more = el('div', 'hsa-adv-more', '', card);
      var label = el('span', '', '', more);
      el('span', '', '›', more);
      function text() {
        label.textContent = open ? 'Show less' : r.list.length > 1 ? 'See more (' + (r.list.length - 1) + ')' : 'See more';
      }
      text();
      card.addEventListener('click', function () {
        open = !open;
        extra.style.display = open ? '' : 'none';
        text();
      });
      header.insertAdjacentElement('afterend', card);
    });
  }
  if (content) {
    new MutationObserver(advanced).observe(content, { childList: true });
    advanced();
  }

  citySelect.addEventListener('change', simple);
  simple();
  setInterval(simple, 600000);
})();
