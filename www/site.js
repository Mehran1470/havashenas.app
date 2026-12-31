/* دکمه‌ی ساده‌ی سایت و رفع پس‌زمینه‌ی نصفه‌ی حالت پیشرفته */
;(function () {
  var st = document.createElement('style');
  st.textContent = '.hsa-site{background:#22c55e;color:#04210f;box-shadow:none;animation:none;font-weight:700}' +
    /* transform ماندگار بعد از انیمیشن، لایه‌های ثابت را با اسکرول جابه‌جا می‌کرد */
    '.adv-overlay.show,.adv-cities.show{will-change:auto;animation-fill-mode:backwards}';
  document.head.appendChild(st);
  document.querySelectorAll('.hsa-site').forEach(function (a) { a.textContent = 'سایت'; });
})();
