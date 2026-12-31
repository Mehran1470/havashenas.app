/* حالت آفلاین + دکمه‌ی دریانوردی. باید قبل از کد اصلی اجرا شود. */
(function () {
  'use strict';
  var orig = window.fetch.bind(window), bar = null;

  function hide() { if (bar) { bar.remove(); bar = null; } }
  function show(t) {
    if (!document.body) return;
    if (!bar) {
      bar = document.createElement('div');
      bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;padding:10px 14px;border-radius:14px;background:#b45309;color:#fff;font-size:13px;text-align:center;direction:rtl;pointer-events:none';
      document.body.appendChild(bar);
    }
    bar.textContent = '📴 آفلاین: داده‌ی ذخیره‌شده از ' + new Date(t).toLocaleString('fa-IR', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
  function save(key, body) {
    if (body.length > 400000) return;
    var value = JSON.stringify({ t: Date.now(), b: body });
    try { localStorage.setItem(key, value); } catch (e) {
      Object.keys(localStorage).forEach(function (k) { if (k.indexOf('hsoff:') === 0) localStorage.removeItem(k); });
      try { localStorage.setItem(key, value); } catch (x) {}
    }
  }

  window.fetch = function (input, opt) {
    var url = typeof input === 'string' ? input : (input.url || String(input));
    var method = (opt && opt.method) || input.method || 'GET';
    if (method !== 'GET' || !/^https?:/.test(url) || url.indexOf(location.origin) === 0) return orig(input, opt);
    var key = 'hsoff:' + url.replace(/&(_|t|ts)=\d+/g, '');
    return orig(input, opt).then(function (res) {
      if (res.ok) {
        hide();
        if (/json/.test(res.headers.get('content-type') || '')) res.clone().text().then(function (b) { save(key, b); }).catch(function () {});
      }
      return res;
    }).catch(function (err) {
      var saved = null;
      try { saved = JSON.parse(localStorage.getItem(key)); } catch (e) {}
      if (!saved) throw err;
      show(saved.t);
      return new Response(saved.b, { status: 200, headers: { 'Content-Type': 'application/json' } });
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    function button() {
      var a = document.createElement('a');
      a.href = 'marine.html';
      a.textContent = '🧭 حالت دریانوردی';
      a.style.cssText = 'display:block;flex:none;margin:14px 8px 0;padding:14px;border-radius:18px;text-align:center;direction:rtl;font-weight:800;font-size:15px;color:#fff;text-decoration:none;background:linear-gradient(135deg,#0369a1,#0d9488);box-shadow:0 6px 18px rgba(13,148,136,.4)';
      return a;
    }
    var hero = document.getElementById('heroCard');
    if (hero) hero.parentNode.insertBefore(button(), hero);
    var adv = document.querySelector('#advSettings .adv-set-scroll');
    if (adv) adv.appendChild(button());
  });
})();
