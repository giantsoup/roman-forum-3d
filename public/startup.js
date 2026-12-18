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

  const inspect = url.searchParams.get('diagnose') === '1';
  const proceed = byId('load-continue');
  proceed.textContent = pl ? 'Otwórz mapę' : 'Open map';
  proceed.onclick = reveal;
  const build = document.querySelector('meta[name="guide-version"]').content;
  const version = build.startsWith('__') ? 'dev' : build.slice(0, 8);
  const ua = navigator.userAgent;
  const ios = ua.match(/(?:CPU (?:iPhone )?OS) ([\d_]+)/);
  const browser = ua.match(/(CriOS|FxiOS|EdgiOS|Chrome|Firefox)\/([\d.]+)/);
  const safari = ua.match(/Version\/([\d.]+).*Safari/);
  const webkit = ua.match(/AppleWebKit\/([\d.]+)/);
  const engine = browser
    ? browser[1] + ' ' + browser[2].split('.')[0]
    : safari
      ? 'Safari ' + safari[1]
      : webkit
        ? 'WebKit ' + webkit[1]
        : 'Browser';
  const source =
    location.protocol === 'file:'
      ? 'file'
      : navigator.standalone || matchMedia('(display-mode: standalone)').matches
        ? 'PWA'
        : 'web';
  byId('report-title').textContent = pl ? 'Diagnostyka' : 'Diagnostics';
  const storageKey = 'forum:lastStartup';
  // Keep only an operation code in this tab. A reload can follow a browser crash.
  if (inspect) {
    try {
      const previous = sessionStorage.getItem(storageKey);
      if (previous && /^[A-Z0-9_]+$/.test(previous)) {
        byId('report-last').textContent = (pl ? 'Poprzednia próba · ' : 'Previous attempt · ') + previous;
      }
    } catch {}
  }
  function remember(code) {
    if (!inspect) return;
    try {
      if (code) sessionStorage.setItem(storageKey, code);
      else sessionStorage.removeItem(storageKey);
    } catch {}
  }

  const operations = {
    GUIDE: ['Receiving the HTML and embedded assets', 'Pobieranie HTML i zasobów przewodnika'],
    MODULE: ['HTML received. Starting JavaScript', 'Odebrano HTML. Uruchamianie JavaScriptu'],
    WEBGL2: ['Create WebGL 2 context and canvas', 'Tworzenie kontekstu WebGL 2 i płótna'],
    WEBP: ['Decode embedded WebP images', 'Dekodowanie obrazów WebP'],
    TERRAIN: ['Create terrain and materials', 'Tworzenie terenu i materiałów'],
    MONUMENTS: ['Create both eras of the 3D model', 'Tworzenie modeli 3D obu epok'],
    BATCH: ['Combine geometry and build route', 'Łączenie geometrii i budowanie trasy'],
    PINS: ['Index geometry for pin visibility', 'Indeksowanie geometrii dla znaczników'],
    UI: ['Prepare controls and camera', 'Przygotowanie przycisków i kamery'],
    DRAW: ['Compile shaders and draw first frame', 'Kompilacja shaderów i rysowanie klatki'],
    PIXELS: ['Read back the WebGL frame', 'Odczyt klatki WebGL'],
    FRAME_OK: ['Non-black pixel read from WebGL', 'Odczytano nieczarny piksel z WebGL']
  };
  const first = ['GUIDE', 'WEBGL2', 'WEBP', 'TERRAIN', 'UI'];
  let current = 0;
  let status = 'loading';
  let failure;
  let started;
  let ticker;
  let timer;
  function updateClock() {
    const now = performance.now();
    rows[current].dataset.time = ((now - started) / 1000).toFixed(1) + ' s';
    byId('report-time').textContent = (pl ? 'Razem ' : 'Total ') + (now / 1000).toFixed(1) + ' s';
    byId('report-device').textContent = [
      ios && 'iOS ' + ios[1].replaceAll('_', '.'),
      engine,
      innerWidth + '×' + innerHeight + ' @' + devicePixelRatio.toFixed(1)
    ]
      .filter(Boolean)
      .join(' · ');
    byId('report-build').textContent = [
      version,
      source,
      lite ? 'lite' : 'full',
      navigator.onLine ? 'online' : 'offline',
      document.readyState
    ].join(' · ');
  }
  function mark(code) {
    if (status !== 'loading') return;
    byId('report-operation').textContent = code + ' · ' + operations[code][pl ? 1 : 0];
    remember(code);
    updateClock();
  }
  function show(step) {
    if (step !== 0) updateClock();
    current = step;
    started = step === 0 ? 0 : performance.now();
    label.textContent =
      (pl ? 'Krok ' : 'Step ') + (step + 1) + (pl ? ' z ' : ' of ') + rows.length + ' · ' + stages[step];
    rows.forEach((row, i) => (row.className = i < step ? 'done' : i === step ? 'current' : ''));
    actions.hidden = true;
    hint.textContent = '';
    mark(first[step]);
    clearTimeout(timer);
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
  function stopClock() {
    clearInterval(ticker);
    clearTimeout(timer);
    updateClock();
  }
  // Never include a query string, file path, inline asset or stack in the screenshot.
  function concise(message) {
    return String(message || '')
      .slice(0, 512)
      .replace(/(?:[a-z]+:|\/)[/]{1,2}\S+|(?:data|blob):\S+|\?\S+|\/Users\/\S+/gi, '…')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 120);
  }
  function fail(code, detail) {
    if (status === 'failed' || (status !== 'loading' && code !== 'CONTEXT_LOST')) return;
    failure = code;
    status = 'failed';
    stopClock();
    remember(code);
    document.body.classList.remove('ready');
    document.body.classList.add('failed');
    byId('app')?.setAttribute('inert', '');
    label.textContent =
      (pl ? 'Błąd na etapie ' : 'Stopped at step ') + (current + 1) + ' · ' + stages[current];
    byId('report-error').textContent = [code, concise(detail)].filter(Boolean).join(' · ');
    hint.textContent =
      code === 'CONTEXT_LOST'
        ? pl
          ? 'Przeglądarka utraciła kontekst WebGL. Poczekaj na przywrócenie lub spróbuj ponownie.'
          : 'The browser lost its WebGL context. Wait for recovery or try again.'
        : hints[current];
    actions.hidden = false;
    proceed.hidden = true;
    retry.hidden = false;
    lighter.hidden = lite;
  }
  function reveal() {
    status = 'ready';
    document.body.classList.remove('failed');
    document.body.classList.add('ready');
    byId('app').removeAttribute('inert');
  }
  window.addEventListener('error', (event) => {
    const point = event.lineno ? 'L' + event.lineno + ' C' + event.colno + ' · ' : '';
    const message = event.message || event.error?.name || 'Error';
    fail(current === 1 && /WebGL context/i.test(message) ? 'GL_CREATE' : 'JS_ERROR', point + message);
  });
  window.addEventListener('unhandledrejection', ({ reason }) => {
    fail('JS_PROMISE', reason instanceof Error ? reason.name + ' · ' + reason.message : reason);
  });
  document.addEventListener('readystatechange', () => {
    if (
      document.readyState === 'interactive' &&
      current === 0 &&
      document.querySelector('script[type="module"]')
    ) {
      mark('MODULE');
    }
  });
  show(0);
  ticker = setInterval(updateClock, 500);
  async function paint() {
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }
  window.guideBoot = {
    lang,
    lite,
    fail,
    mark,
    async stage(step) {
      if (status !== 'loading') return;
      show(step);
      await paint();
    },
    async checkpoint(code) {
      mark(code);
      await paint();
    },
    graphics(gl) {
      byId('report-graphics').textContent =
        'WebGL 2 · ' +
        gl.drawingBufferWidth +
        '×' +
        gl.drawingBufferHeight +
        ' · MAX_TEX ' +
        gl.getParameter(gl.MAX_TEXTURE_SIZE);
    },
    textures(count, total, pending) {
      if (status !== 'loading') return;
      rows[2].textContent = stages[2] + ' · ' + count + '/' + total;
      if (pending.length && pending.length <= 3)
        byId('report-operation').textContent =
          'WEBP · ' + (pl ? 'Pozostało ' : 'Waiting for ') + pending.join(', ');
    },
    finish() {
      if (status === 'failed' && failure !== 'CONTEXT_LOST') return;
      if (failure === 'CONTEXT_LOST') {
        byId('report-error').textContent = pl ? 'Przywrócono WebGL' : 'WebGL context restored';
        failure = null;
      }
      status = 'loading';
      mark('FRAME_OK');
      remember(null);
      stopClock();
      if (!inspect) return reveal();
      status = 'report';
      document.body.classList.remove('failed');
      label.textContent = pl ? 'Mapa 3D jest gotowa' : '3D map ready';
      rows.forEach((row) => (row.className = 'done'));
      hint.textContent = pl ? 'Zrób zrzut ekranu lub otwórz mapę.' : 'Take a screenshot or open the map.';
      actions.hidden = false;
      proceed.hidden = false;
      retry.hidden = lighter.hidden = true;
    }
  };
})();
