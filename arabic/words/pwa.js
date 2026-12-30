(() => {
  const byId = id => document.getElementById(id);
  const install = byId('install'), expand = byId('expand'), help = byId('install-help');
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = matchMedia('(display-mode: standalone)');
  const immersive = matchMedia('(display-mode: fullscreen)');
  let promptEvent, installed = !!navigator.standalone;
  const root = document.documentElement;
  function controls() {
    const expanded = !!document.fullscreenElement;
    const app = installed || standalone.matches || (immersive.matches && !expanded);
    install.hidden = app || expanded || !window.isSecureContext;
    expand.hidden = !document.fullscreenEnabled || (immersive.matches && !expanded);
    expand.title = expanded ? 'الخروج من ملء الشاشة' : 'ملء الشاشة';
    expand.setAttribute('aria-label',expand.title);
    expand.querySelector('path').setAttribute('d',expanded
      ? 'M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6'
      : 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6');
    root.classList.toggle('immersive', app || expanded);
  }
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    promptEvent = event;
    controls();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    promptEvent = null;
    if (help.open) help.close();
    controls();
  });
  install.addEventListener('click', async () => {
    if (promptEvent) {
      const event = promptEvent;
      promptEvent = null;
      try {
        await event.prompt();
        const result = await event.userChoice;
        if (result.outcome === 'accepted') install.hidden = true;
        return;
      } catch { /* The browser can also install from its own menu. */ }
    }
    byId('install-steps').textContent = apple
      ? 'افتح الصفحة في سفاري، واضغط على مشاركة، ثم اختر «إضافة إلى الشاشة الرئيسية». فعّل «فتح كتطبيق ويب» إذا ظهر، ثم اضغط على «إضافة».'
      : /Android/.test(navigator.userAgent)
        ? 'افتح الصفحة في كروم. من قائمة ⋮ اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»، ثم «تثبيت».'
        : 'افتح الصفحة على هاتفك، أو اختر تثبيت التطبيق من قائمة المتصفّح إذا كان يدعم التثبيت.';
    help.showModal();
  });
  expand.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await root.requestFullscreen();
    } catch { notify('تعذّر ملء الشاشة هنا. افتح التطبيق من الشاشة الرئيسية.'); }
  });
  document.addEventListener('fullscreenchange',controls);
  [standalone,immersive].forEach(mode => mode.addEventListener?.('change',controls));
  controls();

  const status = byId('offline-state');
  let ready = false, failed = false;
  function showStatus() {
    const offline = !navigator.onLine;
    root.classList.toggle('offline',offline);
    status.hidden = !offline && !ready && !failed;
    status.classList.toggle('ready',ready);
    status.textContent = ready
      ? (offline ? 'تعمل الآن دون إنترنت' : 'جاهز للاستخدام دون إنترنت')
      : failed ? 'تعذّر حفظ التطبيق دون إنترنت. أعد فتحه عند الاتصال.' : 'بانتظار الاتصال بالإنترنت';
  }
  window.addEventListener('online', showStatus);
  window.addEventListener('offline', showStatus);
  byId('library').addEventListener('click',event => {
    if (!navigator.onLine) {
      event.preventDefault();
      notify('تحتاج إلى الإنترنت لفتح مكتبة الأنشطة. يمكنك متابعة المذاكرة هنا.');
    }
  });
  showStatus();
  if ('serviceWorker' in navigator && window.isSecureContext) {
    const workers = navigator.serviceWorker;
    const workerFailed = () => {failed = true; showStatus();};
    workers.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg => {
      if (reg.installing) {
        const worker = reg.installing;
        worker.addEventListener('statechange',() => {
          if (worker.state === 'redundant' && !reg.active) workerFailed();
        });
      }
      // Do not reload in the middle of a quiz. New assets apply at next launch.
      document.addEventListener('visibilitychange',() => {
        if (!document.hidden && navigator.onLine) reg.update().catch(() => {});
      });
      return workers.ready;
    }).then(reg => {
      if (reg.scope === new URL('./',location.href).href) {
        ready = true;
        showStatus();
      }
    }).catch(workerFailed);
  }
})();
