/* دکمه‌ی ساده‌ی سایت */
;(function () {
  var st = document.createElement('style');
  st.textContent = '.hsa-site{background:#22c55e;color:#04210f;box-shadow:none;animation:none;font-weight:700}';
  document.head.appendChild(st);
  document.querySelectorAll('.hsa-site').forEach(function (a) { a.textContent = 'سایت'; });
})();
