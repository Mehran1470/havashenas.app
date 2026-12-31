/* انیمیشن‌ها و رنگ صفحه‌ی دقت حداکثری. هنگام بیلد به انتهای alerts.js اضافه می‌شود. */
;(function () {
  if (window.__hsFx) return;
  window.__hsFx = true;
  var st = document.createElement('style');
  st.textContent =
    '@keyframes hsaUp{from{opacity:0;transform:translateY(60px) scale(.96)}to{opacity:1;transform:none}}' +
    '@keyframes hsaSpin{to{transform:rotate(180deg)}}' +
    '.modal-overlay.show .modal-panel{animation:hsaUp .45s cubic-bezier(.2,.9,.3,1.2)}' +
    '.adv-overlay.show,.adv-cities.show{animation:hsaUp .45s cubic-bezier(.2,.8,.2,1)}' +
    '.settings-btn.hsa-spin{animation:hsaSpin .5s ease}' +
    '.settings-btn:active,.adv-icon-btn:active{transform:scale(.88)}' +
    '#maxAccuracyConfirm .modal-panel{background:linear-gradient(155deg,rgba(94,53,177,.94),rgba(2,132,163,.93) 55%,rgba(5,150,105,.92));border-color:rgba(255,255,255,.3)}' +
    '#maxAccuracyConfirm .modal-panel div{color:#fff}';
  document.head.appendChild(st);

  var btn = document.getElementById('settingsBtn');
  if (btn) {
    btn.addEventListener('click', function () { btn.classList.add('hsa-spin'); });
    btn.addEventListener('animationend', function () { btn.classList.remove('hsa-spin'); });
  }
})();
