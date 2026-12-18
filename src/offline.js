const file = location.protocol === 'file:';
const appleMobile =
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const setup = new URLSearchParams(location.search).get('setup') === '1';
let status = file ? 'file' : import.meta.env.PROD ? 'saving' : 'error';
let lang;
const messages = {
  en: {
    file: 'Standalone copy',
    saving: 'Saving for offline use…',
    ready: 'Ready offline',
    error: 'Offline copy unavailable',
    save: 'Save HTML',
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
  document.querySelector('#offline-hint').textContent =
    msg[status + 'Hint'] || (installed ? msg.installed : msg.hint);
  const install = document.querySelector('#install-hint');
  install.hidden = file || installed || !(appleMobile || setup);
  install.textContent = msg.install;
  document.querySelector('#offline-hint').hidden = !install.hidden && status !== 'error';
  const retry = document.querySelector('#retry-offline');
  retry.hidden = status !== 'error';
  retry.textContent = msg.retry;
}

async function checkController() {
  const controller = navigator.serviceWorker?.controller;
  if (!controller) return false;
  return new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel();
    function done(verified) {
      clearTimeout(timeout);
      port1.close();
      resolve(verified);
    }
    const timeout = setTimeout(() => done(false), 5000);
    port1.onmessage = (event) =>
      done(
        event.data === 'roman-forum-3d-__GUIDE_VERSION__' && controller === navigator.serviceWorker.controller
      );
    try {
      controller.postMessage('guide-status', [port2]);
    } catch {
      done(false);
    }
  });
}

let revision = 0;
async function refresh() {
  const id = ++revision;
  const ready = await checkController();
  if (id !== revision) return;
  status = ready ? 'ready' : 'error';
  showOffline(lang);
}

async function register() {
  status = 'saving';
  showOffline(lang);
  try {
    const reg = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
    const pending = reg.installing || reg.waiting;
    if (pending) {
      pending.addEventListener('statechange', () => {
        if (['activated', 'redundant'].includes(pending.state)) refresh();
      });
    } else await refresh();
  } catch {
    await refresh();
  }
}

export function saveOffline() {
  if (file || !import.meta.env.PROD) return;
  document.querySelector('#retry-offline').onclick = register;
  navigator.serviceWorker?.addEventListener('controllerchange', refresh);
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) refresh();
  });
  window.addEventListener('online', () => {
    if (status === 'error') register();
  });
  if (navigator.serviceWorker?.controller && navigator.onLine === false) refresh();
  else register();
}
