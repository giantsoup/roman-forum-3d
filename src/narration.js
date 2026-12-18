// Vite embeds these files in the standalone HTML. Only decode the selected track.
const clips = import.meta.glob('./audio/*/*.mp3', { eager: true, query: '?url', import: 'default' });
const labels = {
  en: {
    listen: 'Listen',
    pause: 'Pause',
    resume: 'Resume',
    seek: 'Playback position',
    speed: 'Speed',
    error: 'Audio could not start. Tap Listen to try again.'
  },
  pl: {
    listen: 'Słuchaj',
    pause: 'Pauza',
    resume: 'Wznów',
    seek: 'Pozycja nagrania',
    speed: 'Prędkość',
    error: 'Nie udało się odtworzyć nagrania. Dotknij „Słuchaj”, aby spróbować ponownie.'
  }
};

const button = document.getElementById('btn-audio');
const label = button.querySelector('span');
const timeline = document.getElementById('audio-timeline');
const seek = document.getElementById('audio-seek');
const elapsed = document.getElementById('audio-elapsed');
const duration = document.getElementById('audio-duration');
const error = document.getElementById('audio-error');
const speedLabel = document.getElementById('audio-speed-label');
const speeds = [...document.querySelectorAll('[data-speed]')];
const speedKey = 'roman_forum_audio_speed';
let track, player, text, title;
let speed = 1;
try {
  const saved = localStorage.getItem(speedKey);
  if (speeds.some((el) => el.dataset.speed === saved)) speed = Number(saved);
} catch {}

function applySpeed(audio) {
  audio.preservesPitch = true;
  if ('webkitPreservesPitch' in audio) audio.webkitPreservesPitch = true;
  audio.defaultPlaybackRate = speed;
  audio.playbackRate = speed;
}

function markSpeed() {
  for (const el of speeds) el.setAttribute('aria-pressed', String(Number(el.dataset.speed) === speed));
}

for (const el of speeds) {
  el.addEventListener('click', () => {
    speed = Number(el.dataset.speed);
    if (player) player.playbackRate = speed;
    markSpeed();
    try {
      localStorage.setItem(speedKey, String(speed));
    } catch {}
  });
}

function clock(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

function updateButton(action) {
  label.textContent = text[action];
  button.classList.toggle('playing', action === 'pause');
  button.setAttribute('aria-label', text[action] + ' — ' + title);
}

function reset() {
  const previous = player;
  player = null;
  if (previous) {
    previous.pause();
    previous.removeAttribute('src');
    previous.load();
  }
  timeline.hidden = true;
  error.hidden = true;
  updateButton('listen');
}

export function setNarration(lang, id, name) {
  const key = `./audio/${lang}/${id}.mp3`;
  if (track === key) return;
  track = key;
  text = labels[lang];
  title = name;
  seek.setAttribute('aria-label', text.seek);
  speedLabel.textContent = text.speed;
  for (const el of speeds) {
    el.textContent = Number(el.dataset.speed).toLocaleString(lang) + '×';
  }
  markSpeed();
  reset();
}

function showTime() {
  if (!player || !Number.isFinite(player.duration)) return;
  seek.max = player.duration;
  seek.value = player.currentTime;
  elapsed.textContent = clock(player.currentTime);
  duration.textContent = clock(player.duration);
  seek.setAttribute('aria-valuetext', elapsed.textContent + ' / ' + duration.textContent);
  timeline.hidden = false;
}

function failed(audio) {
  if (player !== audio) return;
  reset();
  error.textContent = text.error;
  error.hidden = false;
}

function startTrack() {
  error.hidden = true;
  const audio = new Audio();
  audio.onloadedmetadata = audio.ontimeupdate = showTime;
  audio.onplay = () => {
    if (player === audio) updateButton('pause');
  };
  audio.onpause = () => {
    if (player === audio) updateButton('resume');
  };
  audio.onended = () => {
    if (player === audio) reset();
  };
  audio.onerror = () => failed(audio);
  audio.src = clips[track];
  applySpeed(audio);
  return audio;
}

button.addEventListener('click', () => {
  const audio = (player ??= startTrack());
  if (audio.paused) audio.play().catch(() => failed(audio));
  else audio.pause();
});

seek.addEventListener('input', () => {
  if (!player) return;
  player.currentTime = seek.valueAsNumber;
  showTime();
});
