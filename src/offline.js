const file = location.protocol === 'file:';
const appleMobile =
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const setup = new URLSearchParams(location.search).get('setup') === '1';
let status = file ? 'file' : import.meta.env.PROD ? 'saving' : 'error';
let lang;
let previous = false;
const messages = {
  en: {
    file: 'Standalone copy',
    saving: 'Saving for offline use…',
    ready: 'Ready offline',
    error: 'Offline copy unavailable',
    save: 'Save HTML',
    update: 'Update guide',
    local: 'Opens from this device, even with mobile data on. Updates are manual.',
    previous: 'An earlier copy is saved on this device. To replace it, choose Update guide on Wi-Fi.',
    retry: 'Try again',
    hint: 'Reopen this page in the same browser in airplane mode to test it. Source links need internet.',
    install:
      'In Safari, tap Share → Add to Home Screen. Turn on Open as Web App and tap Add. Open the icon while online and check this menu again for “Ready offline”.',
    installed:
      'Close the guide and reopen the Home Screen icon in airplane mode to test it. Source links need internet.',
    fileHint: 'The full model and both languages are in this file. Source links need internet.',
    errorHint: 'Reconnect to the internet, check that storage is available and try again.'
  },
  pl: {
    file: 'Kopia lokalna',
    saving: 'Zapisywanie…',
    ready: 'Dostępne offline',
    error: 'Brak kopii offline',
    save: 'Pobierz HTML',
    update: 'Aktualizuj przewodnik',
    local:
      'Przewodnik otwiera się z pamięci urządzenia także przy włączonej transmisji danych. Aktualizacje są ręczne.',
    previous:
      'Na urządzeniu jest wcześniejsza wersja. Aby ją zastąpić, wybierz „Aktualizuj przewodnik” w sieci Wi-Fi.',
    retry: 'Spróbuj ponownie',
    hint: 'Włącz tryb samolotowy i otwórz stronę ponownie w tej samej przeglądarce. Źródła wymagają internetu.',
    install:
      'W Safari wybierz „Udostępnij” → „Do ekranu początkowego”. Włącz otwieranie jako aplikacji WWW i wybierz „Dodaj”. Otwórz nową ikonę z dostępem do internetu i sprawdź w tym menu, czy widzisz „Dostępne offline”.',
    installed:
      'Zamknij przewodnik, włącz tryb samolotowy i ponownie otwórz ikonę na ekranie początkowym. Źródła wymagają internetu.',
    fileHint: 'Ten plik zawiera cały model i obie wersje językowe. Źródła wymagają internetu.',
    errorHint: 'Połącz się z internetem, sprawdź dostępność miejsca na urządzeniu i spróbuj ponownie.'
  }
};

function metadata(rel, path) {
  const el = document.head.querySelector('link[rel="' + rel + '"]') || document.createElement('link');
  if (el.getAttribute('href') === path) return;
  el.rel = rel;
  el.href = path;
  document.head.appendChild(el);
}

export function showOffline(language) {
  lang = language;
  if (!file && import.meta.env.PROD) {
    metadata('apple-touch-icon', './forum-180.png');
    metadata('manifest', './guide-' + language + '.webmanifest');
  }
  const msg = messages[lang];
  const label = document.querySelector('#offline-status');
  label.textContent = msg[status];
  label.dataset.status = status;
  const save = document.querySelector('#save-copy');
  save.textContent = msg.save;
  save.hidden = file || !import.meta.env.PROD || appleMobile || installed || setup;
  const update = document.querySelector('#update-guide');
  update.hidden = status !== 'ready';
  update.textContent = msg.update;
  update.href = './update.html?lang=' + language;
  document.querySelector('#offline-hint').textContent =
    status === 'ready'
      ? previous
        ? msg.previous
        : msg.local
      : msg[status + 'Hint'] || (installed ? msg.installed : msg.hint);
  const install = document.querySelector('#install-hint');
  install.hidden = file || installed || !(appleMobile || setup);
  install.textContent = msg.install;
  document.querySelector('#offline-hint').hidden = !install.hidden && status === 'saving';
  const retry = document.querySelector('#retry-offline');
  retry.hidden = status !== 'error';
  retry.textContent = msg.retry;
}

function ask(controller, action) {
  return new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel();
    function done(result) {
      clearTimeout(timeout);
      port1.close();
      resolve(result);
    }
    const timeout = setTimeout(() => done(false), action === 'guide-status' ? 10000 : 210000);
    port1.onmessage = (event) => done(event.data);
    try {
      controller.postMessage(action, [port2]);
    } catch {
      done(false);
    }
  });
}

let revision = 0;
async function refresh(saveIfEmpty = false) {
  const id = ++revision;
  const controller = navigator.serviceWorker?.controller;
  let name = controller && (await ask(controller, 'guide-status'));
  // Only an explicit cache miss can start a first download. A slow reply,
  // reconnect or newer remote edition is never a reason to fetch the guide.
  if (name === null && controller && saveIfEmpty && id === revision) {
    await ask(controller, 'save-guide');
    name = await ask(controller, 'guide-status');
  }
  if (id !== revision || controller !== navigator.serviceWorker?.controller) return;
  const ready = typeof name === 'string' && name.startsWith('roman-forum-3d-');
  previous = ready && name !== 'roman-forum-3d-__GUIDE_VERSION__';
  status = ready ? 'ready' : 'error';
  showOffline(lang);
}

async function register() {
  status = 'saving';
  showOffline(lang);
  if (navigator.serviceWorker?.controller) return refresh(true);
  try {
    await navigator.serviceWorker.register('./sw.js');
    await navigator.serviceWorker.ready;
    // clients.claim() triggers controllerchange. It can also have happened
    // before registration resolved, for instance in another window.
    if (!navigator.serviceWorker.controller) await refresh();
  } catch {
    await refresh();
  }
}

export function saveOffline() {
  if (file || !import.meta.env.PROD) return;
  document.querySelector('#retry-offline').onclick = register;
  navigator.serviceWorker?.addEventListener('controllerchange', () => refresh(true));
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) refresh();
  });
  register();
}
