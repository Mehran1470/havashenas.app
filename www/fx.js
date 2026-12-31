/* انیمیشن‌ها و طراحی تنظیمات. هنگام بیلد به انتهای alerts.js اضافه می‌شود. */
;(function () {
  if (window.__hsFx) return;
  window.__hsFx = true;
  var ease = ' cubic-bezier(.22,1,.36,1) both';
  var st = document.createElement('style');
  st.textContent =
    /* دکمه‌ی تنظیمات */
    '.settings-btn,.settings-btn:hover{width:46px;height:46px;border-radius:16px;transform:none;border:1px solid rgba(255,255,255,.28);background:linear-gradient(145deg,#2dd4bf,#7c3aed);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 6px 18px rgba(124,58,237,.45);transition:transform .3s cubic-bezier(.22,1,.36,1)}' +
    '.settings-btn:active{transform:scale(.9)}' +
    '.settings-btn svg{width:24px;height:24px;transition:transform .55s cubic-bezier(.22,1,.36,1)}' +
    '.settings-btn.hsa-open svg{transform:rotate(180deg)}' +
    /* طراحی تنظیمات */
    '#settingsModal{padding:12px}' +
    '#settingsModal .modal-panel{background:#17131f;border:1px solid #362d47;border-radius:30px;padding:0 14px 18px;max-height:92vh;overflow-y:auto;overscroll-behavior:contain}' +
    '#settingsModal .modal-title{position:sticky;top:0;z-index:3;background:#17131f;margin:0 -14px 12px;padding:18px 20px 14px;font-size:17px;font-weight:800;border-bottom:1px solid #2c2539}' +
    '#settingsModal .modal-close{width:34px;height:34px;border-radius:50%;background:#2c2539;border:0;color:#fff}' +
    '#settingsModal .settings-group,#advSettings .adv-set-group{background:#241e30;border:1px solid #362d47;border-radius:22px;padding:14px 16px;margin:0 0 12px}' +
    '#settingsModal .settings-group-title{color:#5eead4;font-size:13px;font-weight:800;margin-bottom:8px}' +
    '#settingsModal .toggle-row{min-height:46px;padding:4px 0;margin:0;border:0}' +
    '#settingsModal .toggle-row+.toggle-row{border-top:1px solid #342c44}' +
    '#settingsModal input:checked+.toggle-slider{background:#2dd4bf}' +
    '#settingsModal input[type=range]{accent-color:#2dd4bf!important}' +
    '#settingsModal .theme-swatch{width:46px;height:46px;border-radius:16px}' +
    '#advSettings{background:#17131f}' +
    '#advSettings .adv-set-group{margin:0 14px 12px}' +
    /* حالت دقت حداکثری */
    '#settingsModal #maxAccuracyGroup{background:linear-gradient(135deg,#9a3412,#be185d 55%,#6d28d9);border:0}' +
    '#settingsModal #maxAccuracyGroup *{color:#fff}' +
    '#maxAccuracyConfirm .modal-panel{background:linear-gradient(155deg,#c2410c,#be185d 52%,#5b21b6);border-color:rgba(255,255,255,.3)}' +
    '#maxAccuracyConfirm .modal-panel div{color:#fff}' +
    /* حالت سبک */
    'html.hsa-lite body,html.hsa-lite body *{--glass-bg:#1f2633;--glass-border:#323c4f;--adv-card:#1f2633;--adv-card-line:#323c4f}' +
    'html.hsa-lite .modal-overlay{background:rgba(5,5,10,.9)}' +
    'html.hsa-lite .adv-menu-popup{background:#241e30}' +
    /* انیمیشن روان: فقط transform و opacity، بدون تاری سنگین پشت پنجره */
    '.modal-overlay{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:rgba(3,6,12,.72)}' +
    '@keyframes hsaFade{from{opacity:0}to{opacity:1}}' +
    '@keyframes hsaGrow{from{opacity:0;transform:scale(.55)}to{opacity:1;transform:scale(1)}}' +
    '@keyframes hsaItem{from{opacity:0;transform:translate3d(0,10px,0)}to{opacity:1;transform:none}}' +
    '@keyframes hsaUp{from{opacity:0;transform:translate3d(0,40px,0)}to{opacity:1;transform:none}}' +
    '.modal-overlay.show{animation:hsaFade .3s ease-out both}' +
    '#settingsModal.show .modal-panel,#maxAccuracyConfirm.show .modal-panel{will-change:transform,opacity;animation:hsaGrow .48s' + ease + '}' +
    '#settingsModal.show .settings-group{animation:hsaItem .45s .08s' + ease + '}' +
    '.adv-menu-popup.show{transform-origin:bottom right;animation:hsaGrow .32s' + ease + '}' +
    '.adv-overlay.show,.adv-cities.show{will-change:transform,opacity;animation:hsaUp .45s' + ease + '}' +
    '.adv-icon-btn:active{transform:scale(.92)}';
  document.head.appendChild(st);

  var btn = document.getElementById('settingsBtn');
  var modal = document.getElementById('settingsModal');
  if (!btn || !modal) return;
  btn.setAttribute('aria-label', 'تنظیمات');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.4"/><circle cx="8" cy="17" r="2.4"/></svg>';

  // مبدأ انیمیشن را روی مرکز دکمه می‌گذارد
  btn.addEventListener('click', function () {
    var panel = modal.querySelector('.modal-panel'), r = btn.getBoundingClientRect();
    panel.style.transformOrigin = (r.left + r.width / 2 - panel.offsetLeft) + 'px ' + (r.top + r.height / 2 - panel.offsetTop) + 'px';
  });
  new MutationObserver(function () {
    btn.classList.toggle('hsa-open', modal.classList.contains('show'));
  }).observe(modal, { attributes: true, attributeFilter: ['class'] });
})();
