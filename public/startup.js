// This small classic script runs independently of the 3D module.
(() => {
  const byId = (id) => document.getElementById(id);
  const url = new URL(location.href);
  const valid = (lang) => ['en', 'pl'].includes(lang) && lang;
  let lang = valid(url.searchParams.get('lang'));
  try {
    lang ||= valid(localStorage.getItem('roman_forum_lang_v1'));
  } catch {}
  lang ||= navigator.language.startsWith('pl') ? 'pl' : 'en';
  document.documentElement.lang = lang;
  const pl = lang === 'pl';
  const lite = url.searchParams.get('lite') === '1';
  const stages = pl
    ? [
        'Otwieranie przewodnika',
        'Uruchamianie grafiki 3D',
        'Wczytywanie tekstur',
        'Budowanie zabytków',
        'Wyświetlanie mapy'
      ]
    : [
        'Opening the guide',
        'Starting 3D graphics',
        'Loading textures',
        'Building landmarks',
        'Drawing the map'
      ];
  const hints = pl
    ? [
        'Jeśli otwierasz przewodnik po raz pierwszy, sprawdź połączenie z internetem i spróbuj ponownie w Safari.',
        'Nie udało się uruchomić WebGL 2. Zamknij inne karty i spróbuj ponownie w Safari.',
        'Nie udało się odczytać obrazu. Połącz się z Wi-Fi i odśwież stronę.',
        'Nie udało się zbudować modelu. Zamknij inne karty i spróbuj ponownie.',
        'Mapa 3D nie pojawiła się. Zamknij inne karty i spróbuj ponownie.'
      ]
    : [
        'For your first visit, check your connection and try opening the link directly in Safari.',
        'WebGL 2 could not start. Close other tabs and try again in Safari.',
        'A texture could not be read. Reconnect to Wi-Fi and reload the guide.',
        'The model could not be built. Close other tabs and try again.',
        'The 3D map did not appear. Close other tabs and try again.'
      ];
  const rows = stages.map((name) => {
    const row = document.createElement('li');
    row.textContent = name;
    byId('load-steps').appendChild(row);
    return row;
  });
  const label = byId('load-label');
  const hint = byId('load-hint');
  const actions = byId('load-actions');
  const retry = byId('load-retry');
  retry.textContent = pl ? 'Spróbuj ponownie' : 'Try again';
  retry.onclick = () => location.reload();
  const lighter = byId('load-lite');
  lighter.hidden = lite;
  url.searchParams.set('lite', '1');
  lighter.href = url.href;
  lighter.textContent = pl ? 'Uproszczona grafika' : 'Use lighter graphics';
  byId('open-in-browser').hidden = true;
  byId('load-panel').hidden = false;

  let current = 0;
  let timer;
  let status = 'loading';
  function show(step) {
    clearTimeout(timer);
    current = step;
    label.textContent =
      (pl ? 'Krok ' : 'Step ') + (step + 1) + (pl ? ' z ' : ' of ') + rows.length + ' · ' + stages[step];
    rows.forEach((row, i) => (row.className = i < step ? 'done' : i === step ? 'current' : ''));
    actions.hidden = true;
    hint.textContent = lite ? (pl ? 'Uproszczona grafika' : 'Lighter graphics') : '';
    timer = setTimeout(() => {
      hint.textContent =
        step === 0
          ? hints[0]
          : pl
            ? 'Ten krok trwa dłużej niż zwykle. Możesz poczekać lub spróbować ponownie.'
            : 'This step is taking longer than usual. You can wait or retry.';
      actions.hidden = false;
    }, 12000);
  }
  function fail(reason) {
    if (status === 'failed' || (status === 'ready' && reason !== 'lost')) return;
    status = 'failed';
    clearTimeout(timer);
    document.body.classList.remove('ready');
    document.body.classList.add('failed');
    byId('app')?.setAttribute('inert', '');
    label.textContent =
      (pl ? 'Błąd na etapie ' : 'Stopped at step ') + (current + 1) + ' · ' + stages[current];
    hint.textContent =
      reason === 'lost'
        ? pl
          ? 'Przeglądarka przerwała wyświetlanie grafiki 3D. Poczekaj chwilę lub spróbuj ponownie.'
          : 'The browser lost its 3D graphics connection. Wait for it to recover or try again.'
        : hints[current];
    actions.hidden = false;
  }
  window.addEventListener('error', () => fail());
  window.addEventListener('unhandledrejection', () => fail());
  show(0);
  window.guideBoot = {
    lang,
    lite,
    fail,
    async stage(step) {
      if (status !== 'loading') return;
      show(step);
      // Give Safari a paint before the next synchronous chunk of 3D work.
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    },
    textures(count, total) {
      rows[2].textContent = stages[2] + ' · ' + count + '/' + total;
    },
    finish() {
      clearTimeout(timer);
      status = 'ready';
      document.body.classList.remove('failed');
      document.body.classList.add('ready');
      byId('app').removeAttribute('inert');
    }
  };
})();
