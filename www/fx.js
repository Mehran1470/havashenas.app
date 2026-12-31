/* انیمیشن‌ها و ظاهر دکمه‌ی تنظیمات. هنگام بیلد به انتهای alerts.js اضافه می‌شود. */
;(function () {
  if (window.__hsFx) return;
  window.__hsFx = true;
  var st = document.createElement('style');
  st.textContent =
    /* دکمه‌ی تنظیمات */
    '.settings-btn,.settings-btn:hover{width:46px;height:46px;border-radius:16px;transform:none;border:1px solid rgba(255,255,255,.28);background:linear-gradient(145deg,rgba(255,255,255,.22),rgba(79,172,254,.22) 55%,rgba(0,210,211,.28));box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 6px 18px rgba(0,160,220,.35);transition:transform .35s cubic-bezier(.3,1.6,.5,1)}' +
    '.settings-btn:active{transform:scale(.86)}' +
    '.settings-btn svg{width:24px;height:24px;transition:transform .6s cubic-bezier(.3,1.4,.5,1)}' +
    '.settings-btn.hsa-open svg{transform:rotate(120deg)}' +
    /* باز شدن پنجره از دل دکمه، مثل آیفون */
    '@keyframes hsaGrow{0%{opacity:0;transform:scale(.08);border-radius:90px}60%{opacity:1}100%{opacity:1;transform:scale(1)}}' +
    '@keyframes hsaItem{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}' +
    '@keyframes hsaUp{from{opacity:0;transform:translateY(60px) scale(.96)}to{opacity:1;transform:none}}' +
    '#settingsModal.show .modal-panel{animation:hsaGrow .5s cubic-bezier(.32,1.25,.5,1) both}' +
    '#settingsModal.show .modal-panel>*{animation:hsaItem .4s ease-out both;animation-delay:.12s}' +
    '#settingsModal.show .modal-panel>:nth-child(3){animation-delay:.16s}' +
    '#settingsModal.show .modal-panel>:nth-child(4){animation-delay:.2s}' +
    '#settingsModal.show .modal-panel>:nth-child(5){animation-delay:.24s}' +
    '#settingsModal.show .modal-panel>:nth-child(n+6){animation-delay:.28s}' +
    '#maxAccuracyConfirm.show .modal-panel{animation:hsaGrow .5s cubic-bezier(.32,1.25,.5,1) both}' +
    '.adv-menu-popup.show{transform-origin:bottom right;animation:hsaGrow .35s cubic-bezier(.32,1.3,.5,1) both}' +
    '.adv-overlay.show,.adv-cities.show{animation:hsaUp .45s cubic-bezier(.2,.8,.2,1)}' +
    '.adv-icon-btn:active{transform:scale(.88)}' +
    /* رنگ صفحه‌ی دقت حداکثری */
    '#maxAccuracyConfirm .modal-panel{background:linear-gradient(155deg,rgba(94,53,177,.94),rgba(2,132,163,.93) 55%,rgba(5,150,105,.92));border-color:rgba(255,255,255,.3)}' +
    '#maxAccuracyConfirm .modal-panel div{color:#fff}';
  document.head.appendChild(st);

  var btn = document.getElementById('settingsBtn');
  var modal = document.getElementById('settingsModal');
  if (!btn || !modal) return;
  btn.setAttribute('aria-label', 'تنظیمات');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>';

  // مبدأ انیمیشن را روی مرکز دکمه می‌گذارد
  btn.addEventListener('click', function () {
    var panel = modal.querySelector('.modal-panel'), r = btn.getBoundingClientRect();
    panel.style.transformOrigin = (r.left + r.width / 2 - panel.offsetLeft) + 'px ' + (r.top + r.height / 2 - panel.offsetTop) + 'px';
  });
  new MutationObserver(function () {
    btn.classList.toggle('hsa-open', modal.classList.contains('show'));
  }).observe(modal, { attributes: true, attributeFilter: ['class'] });
})();
