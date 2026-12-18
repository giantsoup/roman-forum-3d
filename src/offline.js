const file = location.protocol === 'file:';
let status = file ? 'file' : 'saving';
let lang;
const messages = {
  en: {
    file: 'Standalone copy',
    saving: 'Saving for offline use…',
    ready: 'Ready offline',
    error: 'Offline copy unavailable',
    save: 'Save HTML',
    hint: 'Check in airplane mode. Reopen this page in the same browser. Source links need internet.',
    fileHint: 'The full model and both languages are in this file. Source links need internet.',
    errorHint:
      'Try a regular browser tab with storage enabled, or download the HTML file and open it in a browser.'
  },
  pl: {
    file: 'Kopia lokalna',
    saving: 'Zapisywanie…',
    ready: 'Dostępne offline',
    error: 'Brak kopii offline',
    save: 'Pobierz HTML',
    hint: 'Włącz tryb samolotowy i otwórz stronę ponownie w tej samej przeglądarce. Źródła wymagają internetu.',
    fileHint: 'Ten plik zawiera cały model i obie wersje językowe. Źródła wymagają internetu.',
    errorHint:
      'Otwórz zwykłą kartę i zezwól na zapis danych lub pobierz plik HTML i otwórz go w przeglądarce.'
  }
};
export function showOffline(language) {
  lang = language;
  const msg = messages[lang];
  const label = document.querySelector('#offline-status');
  label.textContent = msg[status];
  label.dataset.status = status;
  const save = document.querySelector('#save-copy');
  save.textContent = msg.save;
  save.hidden = file || !import.meta.env.PROD;
  document.querySelector('#offline-hint').textContent = msg[status + 'Hint'] || msg.hint;
}

export async function saveOffline() {
  if (file) return;
  const refresh = async () => {
    try {
      const cached = await caches.match(new URL('./', location.href), {
        cacheName: 'roman-forum-3d-__GUIDE_VERSION__'
      });
      status = cached?.ok ? 'ready' : 'error';
    } catch {
      status = 'error';
    }
    showOffline(lang);
  };
  try {
    if (!import.meta.env.PROD || !navigator.serviceWorker) throw new Error('No service worker');
    navigator.serviceWorker.addEventListener('controllerchange', refresh);
    const registration = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
    const pending = registration.installing || registration.waiting;
    if (pending)
      pending.addEventListener('statechange', () => {
        if (['activated', 'redundant'].includes(pending.state)) refresh();
      });
    if (registration.active || !pending) await refresh();
    window.addEventListener('pageshow', refresh);
  } catch {
    await refresh();
  }
}
