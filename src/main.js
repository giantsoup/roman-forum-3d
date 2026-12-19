import { walking } from './data/walking.js';
import { at, site, gridBearing } from './data/site.js';
import { setNarration } from './narration.js';
import { secondaryView, cameraPosition, streetViews } from './data/views.js';
import { saveOffline, showOffline } from './offline.js';
import { loadTextures } from './scene/textures.js';
import { createLighting } from './scene/light.js';
import { createSceneryDraw } from './scene/scenery.js';
import { createFinish } from './scene/finish.js';
import { applyShade } from './scene/shade.js';
import shadeData from './scene/shade.bin?url&inline';
import { batchLandmarks } from './scene/batch.js';
import './style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { UI_TEXT } from './data/i18n.js';
import { STOPS, OVERVIEW_VIEW } from './data/stops.js';
import { createMaterials } from './scene/materials.js';
import { createTerrain, getTerrainHeight } from './scene/terrain.js';
import { createLandmarks } from './scene/landmarks.js';
import { createPinVisibility } from './scene/pinVisibility.js';
import { createRoutePath } from './scene/routePath.js';

// =========================================================================
// STATE & PERSISTENCE
// =========================================================================
const STORAGE_KEYS = {
  lang: 'roman_forum_lang_v1',
  visited: 'roman_forum_visited_v1'
};

const boot = window.guideBoot;

function loadVisited() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.visited);
    if (raw) return new Set(JSON.parse(raw));
  } catch (_) {}
  return new Set();
}

function saveVisited(set) {
  try {
    localStorage.setItem(STORAGE_KEYS.visited, JSON.stringify([...set]));
  } catch (_) {}
}

const state = {
  lang: boot.lang,
  activeStopId: null, // null = Overview, 1..15 = active stop
  eraMode: 'now', // 'now' | 'blend' | 'ancient'
  eraTarget: 0.0,
  eraCurrent: 0.0,
  eraFrom: 0,
  eraStart: 0,
  sunset: new URLSearchParams(location.search).get('light') === 'sunset',
  clearView: false,
  alternate: new URLSearchParams(location.search).get('angle') === '2',
  cardExpanded: false,
  drawerOpen: false,
  visited: loadVisited()
};

// =========================================================================
// DOM ELEMENTS
// =========================================================================
const canvas = document.getElementById('scene-canvas');
const pinsLayer = document.getElementById('pins-layer');
const btnDrawer = document.getElementById('btn-drawer');
const stopCounterEl = document.getElementById('stop-counter');
const eraButtons = [...document.querySelectorAll('.era-btn')];
const btnLang = document.getElementById('btn-lang');
const btnOverview = document.getElementById('btn-overview');
const compassPill = document.getElementById('compass-pill');
const compassArrow = document.getElementById('compass-arrow');
const compassLabel = document.getElementById('compass-label');

const storyCard = document.getElementById('story-card');
const cardHandleZone = document.getElementById('card-handle-zone');
const cardStopBadge = document.getElementById('card-stop-badge');
const cardZoneLabel = document.getElementById('card-zone-label');
const cardTimeLabel = document.getElementById('card-time-label');
const cardTitle = document.getElementById('card-title');
const cardSubtitle = document.getElementById('card-subtitle');
const cardBody = document.getElementById('card-body');
const facts = document.getElementById('card-facts');
const cardStory = document.getElementById('card-story');
const cardLook = document.getElementById('card-look');
const cardTip = document.getElementById('card-tip');
const labelLookClosely = document.getElementById('label-look-closely');
const labelOnsiteTip = document.getElementById('label-onsite-tip');
const btnExpand = document.getElementById('btn-expand');
const btnPrev = document.getElementById('btn-prev');
const btnToggleDetails = document.getElementById('btn-toggle-details');
const btnNext = document.getElementById('btn-next');

const drawerBackdrop = document.getElementById('drawer-backdrop');
const routeDrawer = document.getElementById('route-drawer');
const drawerTitle = document.getElementById('drawer-title');
const drawerSubtitle = document.getElementById('drawer-subtitle');
const drawerList = document.getElementById('drawer-list');
const drawerHint = document.getElementById('drawer-hint');
const btnCloseDrawer = document.getElementById('btn-close-drawer');
const btnDrawerOverview = document.getElementById('btn-drawer-overview');
const btnDrawerLang = document.getElementById('btn-drawer-lang');

// =========================================================================
// THREE.JS SCENE SETUP (SUNLIT MEDITERRANEAN SKY & MOBILE PERFORMANCE)
// =========================================================================
await boot.stage(1);
canvas.addEventListener('webglcontextcreationerror', (event) => boot.fail('GL_CREATE', event.statusMessage));
canvas.addEventListener('webglcontextlost', (event) => {
  boot.fail('CONTEXT_LOST', event.statusMessage);
  checkFrame = true;
});
let checkFrame = true;
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: false,
  powerPreference: boot.lite ? 'default' : 'high-performance'
});
function setResolution() {
  renderer.setPixelRatio(
    boot.lite
      ? 1
      : Math.min(Math.max(1.2, devicePixelRatio), 2.25, Math.sqrt(2550000 / (innerWidth * innerHeight)))
  );
}
setResolution();
renderer.setSize(window.innerWidth, window.innerHeight);
boot.graphics(renderer.getContext());
renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
  const shaderError =
    gl.getShaderInfoLog(fragment) || gl.getShaderInfoLog(vertex) || gl.getProgramInfoLog(program);
  boot.fail('GL_SHADER', shaderError);
};
renderer.shadowMap.enabled = !boot.lite;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;

await boot.stage(2);
try {
  await loadTextures(boot.textures);
} catch (error) {
  boot.fail('WEBP_DECODE', error.message);
  throw error;
}
await boot.stage(3);
const scene = new THREE.Scene();
const lighting = createLighting(scene, renderer);
const renderView = boot.lite ? (scene, camera) => renderer.render(scene, camera) : createFinish(renderer);
lighting.setLight(state.sunset ? 'sunset' : 'day');
const focusButton = document.getElementById('btn-focus');
const angleButton = document.getElementById('btn-angle');
const lightButton = document.getElementById('btn-light');
const clearButton = document.getElementById('btn-clear');
clearButton.addEventListener('click', () => {
  state.clearView = !state.clearView;
  document.body.classList.toggle('clear-view', state.clearView);
  clearButton.setAttribute('aria-pressed', String(state.clearView));
  frameView();
  displayTools();
});
function activeView() {
  if (state.alternate) return secondaryView(state.activeStopId);
  return STOPS.find((s) => s.id === state.activeStopId) || OVERVIEW_VIEW;
}
function displayTools() {
  const locked = !controls.enablePan;
  focusButton.querySelector('span').textContent = locked ? t().unlock : t().lock;
  focusButton.title = locked ? t().unlockHint : t().lockHint;
  focusButton.setAttribute('aria-pressed', String(locked));
  const pl = state.lang === 'pl';
  clearButton.title = state.clearView
    ? pl
      ? 'Pokaż przewodnik'
      : 'Show guide'
    : pl
      ? 'Ukryj przewodnik'
      : 'Hide guide';
  clearButton.setAttribute('aria-label', clearButton.title);
  const angle = state.alternate ? (pl ? 'Powrót' : 'Back') : pl ? 'Inny kadr' : 'Angle';
  const light = state.sunset ? (pl ? 'Dzień' : 'Daylight') : pl ? 'Zachód' : 'Sunset';
  for (const [button, caption] of [
    [angleButton, angle],
    [lightButton, light]
  ]) {
    button.querySelector('span').textContent = button.title = caption;
    button.setAttribute('aria-label', caption);
  }
  lightButton.classList.toggle('dusk', state.sunset);
  angleButton.classList.toggle('selected', state.alternate);
}
angleButton.addEventListener('click', () => {
  state.alternate = !state.alternate;
  setLocked(!!state.activeStopId || state.alternate);
  setCardExpanded(false);
  displayTools();
  const view = activeView();
  flyTo(view.cam, view.target, 780);
});
lightButton.addEventListener('click', () => {
  state.sunset = !state.sunset;
  lighting.setLight(state.sunset ? 'sunset' : 'day');
  displayTools();
  scheduleFrame();
});

function getResponsiveFov() {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  return aspect < 0.85 ? 58 : 46;
}

function adjustCamForViewport(camArr, targetArr) {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  return cameraPosition(camArr, targetArr, aspect, innerHeight, state.alternate);
}

const camera = new THREE.PerspectiveCamera(
  getResponsiveFov(),
  window.innerWidth / window.innerHeight,
  0.23,
  900
);
camera.position.set(...adjustCamForViewport(OVERVIEW_VIEW.cam, OVERVIEW_VIEW.target));

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.14;
controls.screenSpacePanning = false;
controls.maxPolarAngle = Math.PI * 0.465;
controls.minPolarAngle = 0.16;
controls.minDistance = 4.5;
controls.maxDistance = 390;
controls.target.set(...OVERVIEW_VIEW.target);
controls.update();

// Build World
const mats = createMaterials();
// Terrain shares textures, but only landmark materials use baked shade.
const terrain = createTerrain(createMaterials());
scene.add(terrain);
const draw = createSceneryDraw(terrain, renderView);

await boot.checkpoint('MONUMENTS');
const landmarks = createLandmarks(mats);
await boot.checkpoint('BATCH');
batchLandmarks(landmarks);
{
  const shade = atob(shadeData.slice(shadeData.indexOf(',') + 1));
  const values = new Uint8Array(shade.length);
  for (let i = 0; i < shade.length; i++) values[i] = shade.charCodeAt(i);
  applyShade(landmarks.root, values);
}
scene.add(landmarks.root);

const routePath = createRoutePath(getTerrainHeight, window.devicePixelRatio);
scene.add(routePath.group);

mats.updateEraMaterials(0, landmarks.ancientGroups, landmarks.ruinOnlyGroups);

// =========================================================================
// CAMERA FLY-THROUGH ANIMATION
// =========================================================================
const camAnim = {
  active: false,
  startTime: 0,
  duration: 950,
  fromPos: new THREE.Vector3(),
  toPos: new THREE.Vector3(),
  fromTarget: new THREE.Vector3(),
  toTarget: new THREE.Vector3()
};

let manualView = false;

function flyTo(camArr, targetArr, duration = 950, framed = true) {
  manualView = !framed;
  const adjustedCam = framed ? adjustCamForViewport(camArr, targetArr) : camArr;
  camAnim.fromPos.copy(camera.position);
  camAnim.toPos.set(...adjustedCam);
  camAnim.fromTarget.copy(controls.target);
  camAnim.toTarget.set(...targetArr);
  camAnim.startTime = performance.now();
  camAnim.duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : duration;
  camAnim.active = true;
  scheduleFrame();
}

// An early swipe should orbit the destination, not the point halfway there.
controls.addEventListener('start', () => {
  if (camAnim.active && !controls.enablePan) {
    controls.target.copy(camAnim.toTarget);
    camera.position.copy(camAnim.toPos);
    controls.update();
  }
  manualView = true;
  camAnim.active = false;
});

// =========================================================================
// PROJECTED 3D PINS & ORIENTATION LABELS
// =========================================================================
await boot.checkpoint('PINS');
const pinVisibility = createPinVisibility([terrain, landmarks.root]);
const pinRecords = STOPS.map((stop) => {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'pin-marker';
  el.textContent = String(stop.id);
  el.setAttribute('aria-label', `${stop.id}. ${stop[state.lang].title}`);
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    selectStop(stop.id, true);
  });
  pinsLayer.appendChild(el);

  // The numbered pin sits directly above the point we orbit when it is tapped.
  const [x, , z] = stop.target;
  const worldPos = new THREE.Vector3(x, getTerrainHeight(x, z) + 8.5, z);
  return { stop, el, worldPos, baseHeight: worldPos.y };
});

// Subtle orientation tags for iconic non-stop landmarks
const ORIENTATION_TAGS = [
  { key: 'colosseum', pos: new THREE.Vector3(...at(site.colosseum, 22)) },
  { key: 'venusRoma', pos: new THREE.Vector3(...at(site.venus, 14.8)) },
  { key: 'circusMaximus', pos: new THREE.Vector3(...at(site.circus, 6.5)) },
  { key: 'tabularium', pos: new THREE.Vector3(...at(site.tabularium, 31)) }
].map((item) => {
  const el = document.createElement('div');
  el.className = 'landmark-tag';
  pinsLayer.appendChild(el);
  return { ...item, el };
});

const projVec = new THREE.Vector3();
const pinCenter = new THREE.Vector3();

// Prefer the exact anchor, then small displacements on crowded overview maps.
const pinOffsets = [[0, 0]];
for (let ring = 1; ring <= 10; ring++) {
  const radius = 8 * ring;
  const steps = 8 * ring;
  for (let i = 0; i < steps; i++) {
    const a = (2 * Math.PI * i) / steps;
    pinOffsets.push([Math.round(radius * Math.sin(a)), -Math.round(radius * Math.cos(a))]);
  }
}

const pinObstacles = [
  ...document.querySelectorAll('#top-bar, #btn-focus, .tools, #compass-pill, #story-card')
];

// Layout can change after a language switch or a story card transition.
const pinLayout = new ResizeObserver(() => {
  if (routePath.group.visible) scheduleFrame();
});
for (const el of pinObstacles) pinLayout.observe(el);

function updateProjectedPins() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const used = [];
  const obstacles = routePath.group.visible ? pinObstacles.map((el) => el.getBoundingClientRect()) : [];

  function placePin({ worldPos, el, stop, baseHeight }) {
    worldPos.y = pinVisibility.anchorHeight(stop.id, worldPos.x, worldPos.z, baseHeight);
    projVec.copy(worldPos).project(camera);
    if (
      Math.max(Math.abs(projVec.x), Math.abs(projVec.y), Math.abs(projVec.z)) > 1 ||
      pinVisibility.blocked(camera.position, worldPos)
    )
      return false;

    const ax = (projVec.x * 0.5 + 0.5) * w;
    const ay = (-projVec.y * 0.5 + 0.5) * h;
    for (const [dx, dy] of pinOffsets) {
      const sx = ax + dx,
        sy = ay + dy;
      if (sx <= 18 || sx >= w - 18 || sy <= 32 || sy >= h - 10) continue;
      if (
        obstacles.some((r) => sx > r.left - 18 && sx < r.right + 18 && sy > r.top - 8 && sy < r.bottom + 32)
      )
        continue;
      if (used.some(([x, y]) => Math.hypot(x - sx, y - sy) < 31)) continue;

      // Check the button center at its anchor depth as well. Offsetting a
      // button to avoid a collision must never place it over a nearer wall.
      pinCenter.set((2 * sx) / w - 1, 1 - (2 * (sy - 14)) / h, projVec.z).unproject(camera);
      if (pinVisibility.blocked(camera.position, pinCenter)) {
        if (dx === 0 && dy === 0) return false;
        continue;
      }
      used.push([sx, sy]);
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
      el.classList.toggle('distant', camera.position.distanceTo(worldPos) > 115);
      return true;
    }
    return false;
  }

  for (const pin of pinRecords) {
    pin.el.style.display = routePath.group.visible && placePin(pin) ? 'inline-flex' : 'none';
  }

  for (const tag of ORIENTATION_TAGS) {
    projVec.copy(tag.pos).project(camera);
    const inFront = projVec.z >= -1 && projVec.z <= 1;
    const sx = (projVec.x * 0.5 + 0.5) * w;
    const sy = (-projVec.y * 0.5 + 0.5) * h;
    const visible =
      routePath.group.visible &&
      !used.some(([x, y]) => Math.abs(x - sx) < 78 && Math.abs(y - sy) < 27) &&
      inFront &&
      sx > 54 &&
      sx < w - 54 &&
      sy > 30 &&
      sy < h - 10 &&
      !obstacles.some((r) => sx > r.left - 55 && sx < r.right + 55 && sy > r.top - 6 && sy < r.bottom + 28) &&
      !pinVisibility.blocked(camera.position, tag.pos);
    tag.el.style.display = visible ? 'block' : 'none';
    if (visible) {
      tag.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
    }
  }
}

// =========================================================================
// ORBIT LOCK AND FREE MAP NAVIGATION
// =========================================================================
function setLocked(locked) {
  // Flush any remaining inertia without moving the view when switching modes.
  const eye = camera.position.clone();
  const target = controls.target.clone();
  controls.enableDamping = false;
  controls.update();
  camera.position.copy(eye);
  controls.target.copy(target);
  controls.enablePan = !locked;
  controls.enableDamping = locked;
  controls.zoomToCursor = !locked;
  controls.touches.ONE = locked ? THREE.TOUCH.ROTATE : THREE.TOUCH.PAN;
  controls.mouseButtons.LEFT = locked ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN;
  controls.mouseButtons.RIGHT = THREE.MOUSE.ROTATE;
  controls.update();
  displayTools();
  scheduleFrame();
}

function toggleFocus() {
  camAnim.active = false;
  manualView = true;
  setLocked(controls.enablePan);
}
focusButton.addEventListener('click', toggleFocus);

const raycaster = new THREE.Raycaster();
function focusAt(x, y, detail) {
  const rect = canvas.getBoundingClientRect();
  const pointer = new THREE.Vector2(
    ((x - rect.left) / rect.width) * 2 - 1,
    1 - ((y - rect.top) / rect.height) * 2
  );
  raycaster.setFromCamera(pointer, camera);
  const hit = pinVisibility.pick(raycaster.ray, camera.far);
  if (!hit) return;
  const stopId = hit.mesh.userData.stopId;
  if (!detail && stopId) {
    selectStop(stopId);
    return;
  }

  // For an unnumbered building (e.g. the Colosseum), orbit its center.
  // A stationary press always chooses the precise surface under the finger.
  let target = hit.point;
  let distance = Math.min(controls.getDistance(), 55);
  if (!detail && !stopId) {
    let group = hit.mesh;
    while (group.parent && group.parent !== landmarks.root) group = group.parent;
    if (group.parent === landmarks.root) {
      const bounds = new THREE.Box3().setFromObject(group);
      target = bounds.getCenter(new THREE.Vector3());
      const extent = bounds.getSize(new THREE.Vector3()).length();
      distance = extent * (innerWidth < innerHeight ? 1.65 : 1.05);
    }
  }
  setLocked(true);
  const eye = camera.position.clone().sub(controls.target).setLength(distance).add(target);
  flyTo(eye.toArray(), target.toArray(), 500, false);
}

// A pinch, canceled touch or swipe that returns to its start is never a tap.
let tap = null;
canvas.addEventListener('pointerdown', (e) => {
  tap =
    e.isPrimary && e.button === 0
      ? { id: e.pointerId, x: e.clientX, y: e.clientY, time: performance.now() }
      : null;
});
canvas.addEventListener('pointermove', (e) => {
  if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 8) tap = null;
});
canvas.addEventListener('pointercancel', () => {
  tap = null;
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('pointerup', (e) => {
  const start = tap;
  tap = null;
  if (state.clearView || !start || e.pointerId !== start.id) return;
  if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) return;
  focusAt(start.x, start.y, performance.now() - start.time >= 450);
});

// =========================================================================
// UI RENDERING & ACTIONS
// =========================================================================
function t() {
  return UI_TEXT[state.lang];
}

function setEra(mode) {
  scheduleFrame();
  state.eraMode = mode;
  state.eraFrom = state.eraCurrent;
  state.eraStart = performance.now();
  state.eraTarget = mode === 'now' ? 0.0 : mode === 'blend' ? 0.5 : 1.0;

  eraButtons.forEach((btn) => {
    const active = btn.dataset.era === mode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-checked', String(active));
  });
}

function setCardExpanded(expanded) {
  state.cardExpanded = expanded;
  // Expanded cards repeat the walking cue at the start of the On site chapter.
  cardSubtitle.hidden = expanded;
  if (!state.activeStopId) scheduleFrame();
  storyCard.classList.toggle('collapsed', !expanded);
  cardHandleZone.setAttribute('aria-expanded', String(expanded));
  btnToggleDetails.textContent = expanded ? t().detailsLess : t().detailsMore;
}

function setDrawerOpen(open) {
  state.drawerOpen = open;
  routeDrawer.inert = !open;
  routeDrawer.classList.toggle('hidden', !open);
  drawerBackdrop.classList.toggle('hidden', !open);
}

function selectStop(stopId, shouldFly = true) {
  state.alternate = false;
  state.activeStopId = stopId;
  setLocked(stopId != null);
  cardBody.scrollTop = 0;
  scheduleFrame();
  if (stopId != null) {
    state.visited.add(stopId);
    saveVisited(state.visited);
    const stop = STOPS.find((s) => s.id === stopId);
    if (shouldFly && stop) {
      flyTo(stop.cam, stop.target);
    }
  } else {
    if (shouldFly) {
      flyTo(OVERVIEW_VIEW.cam, OVERVIEW_VIEW.target);
    }
  }

  // Collapse card on stop switch on small screens so the 3D landmark stays front & center
  if (window.innerWidth < 820) {
    setCardExpanded(false);
  }
  renderUI();
}

function setLanguage(lang) {
  cardBody.scrollTop = 0;
  state.lang = lang;
  document.documentElement.lang = lang;
  try {
    localStorage.setItem(STORAGE_KEYS.lang, lang);
  } catch (_) {}
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('lang', lang);
    window.history.replaceState({}, '', url.toString());
  } catch (_) {}
  renderUI();
}

function renderDrawer() {
  const txt = t();
  drawerTitle.textContent = txt.drawerTitle;
  drawerSubtitle.textContent = txt.drawerSubtitle;
  btnDrawerOverview.textContent = txt.drawerOverview;
  btnDrawerLang.textContent = txt.drawerSwitchLang;
  drawerHint.textContent = txt.drawerHint;

  const zones = ['palatine', 'viasacra', 'forum'];
  drawerList.innerHTML = '';

  const shortcuts = document.createElement('details');
  shortcuts.className = 'street-views';
  const label = document.createElement('summary');
  label.textContent = state.lang === 'pl' ? 'Widoki z ulicy' : 'Street views';
  shortcuts.appendChild(label);
  for (const view of streetViews) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = view[state.lang];
    button.addEventListener('click', () => {
      setDrawerOpen(false);
      setEra('now');
      selectStop(null, false);
      setLocked(true);
      if (!state.clearView) clearButton.click();
      flyTo(view.cam, view.target, 850, false);
    });
    shortcuts.appendChild(button);
  }
  drawerList.appendChild(shortcuts);

  zones.forEach((zoneKey) => {
    const heading = document.createElement('div');
    heading.className = 'drawer-zone-heading';
    heading.textContent = txt.zones[zoneKey];
    drawerList.appendChild(heading);

    STOPS.filter((s) => s.zone === zoneKey).forEach((stop) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isVisited = state.visited.has(stop.id);
      const isActive = state.activeStopId === stop.id;
      btn.className = `drawer-stop-item${isVisited ? ' visited' : ''}${isActive ? ' active' : ''}`;

      const loc = stop[state.lang];
      btn.innerHTML = `
        <span class="drawer-num">${stop.id}</span>
        <span class="drawer-stop-text">
          <span class="drawer-stop-name">${loc.title}</span>
          <span class="drawer-stop-sub">${txt.minWalk(stop.walkMin)}</span>
        </span>
        ${isVisited ? '<span class="drawer-check" aria-hidden="true">✓</span>' : ''}
      `;
      btn.addEventListener('click', () => {
        setDrawerOpen(false);
        selectStop(stop.id, true);
      });
      drawerList.appendChild(btn);
    });
  });
}

function renderUI() {
  const txt = t();
  displayTools();
  document
    .getElementById('progress')
    .style.setProperty('--pct', (100 * state.activeStopId) / STOPS.length + '%');
  showOffline(state.lang);
  document.title = txt.pageTitle;
  document.documentElement.lang = state.lang;
  const pl = state.lang === 'pl';
  for (const [id, enText, plText] of [
    ['btn-drawer', 'Open stops', 'Pokaż przystanki'],
    ['btn-close-drawer', 'Close', 'Zamknij'],
    ['era-switcher', 'Historical view', 'Widok historyczny'],
    ['card-nav', 'Stop navigation', 'Wybór przystanku'],
    ['route-drawer', 'Stops', 'Przystanki'],
    ['btn-expand', 'Toggle story', 'Rozwiń lub zwiń opis'],
    ['scene-canvas', 'Interactive 3D model', 'Interaktywny model 3D']
  ])
    document.getElementById(id).setAttribute('aria-label', pl ? plText : enText);

  // Top bar labels
  btnLang.textContent = txt.langButton;
  btnLang.setAttribute('aria-label', txt.langAria);
  btnOverview.title = txt.overviewTitleAttr;
  compassPill.title = txt.compassResetTitle;

  eraButtons.forEach((btn) => {
    const k = btn.dataset.era;
    btn.textContent = k === 'now' ? txt.eraNow : k === 'blend' ? txt.eraBlend : txt.eraAncient;
  });

  // Orientation tags & pins
  ORIENTATION_TAGS.forEach((tag) => {
    tag.el.textContent = txt.landmarks[tag.key];
  });
  pinRecords.forEach((rec) => {
    rec.el.classList.toggle('active', state.activeStopId === rec.stop.id);
    rec.el.classList.toggle('visited', state.visited.has(rec.stop.id));
    rec.el.setAttribute('aria-label', `${rec.stop.id}. ${rec.stop[state.lang].title}`);
  });

  // Story Card
  labelLookClosely.textContent = txt.lookClosely;
  labelOnsiteTip.textContent = txt.onsiteTip;
  btnToggleDetails.textContent = state.cardExpanded ? txt.detailsLess : txt.detailsMore;

  facts.hidden = state.activeStopId == null;
  document.getElementById('facts-title').textContent = txt.factsTitle;
  if (state.activeStopId == null) {
    stopCounterEl.textContent = `0/${STOPS.length}`;
    cardStopBadge.textContent = txt.overviewBadge;
    cardZoneLabel.textContent = txt.drawerSubtitle.split('·')[1]?.trim() || '';
    cardTimeLabel.textContent = '';
    cardTitle.textContent = txt.overviewTitle;
    cardSubtitle.textContent = walking[0][state.lang];
    cardStory.innerHTML = txt.overviewStory.map((p) => `<p>${p}</p>`).join('');
    cardLook.textContent = txt.overviewLook;
    cardTip.textContent = txt.overviewTip;
    btnPrev.textContent = txt.prev;
    btnPrev.disabled = true;
    btnNext.textContent = txt.startTour;
    btnNext.disabled = false;
  } else {
    const stop = STOPS.find((s) => s.id === state.activeStopId);
    const loc = stop[state.lang];
    stopCounterEl.textContent = `${stop.id}/${STOPS.length}`;
    cardStopBadge.textContent = txt.stopOf(stop.id, STOPS.length);
    cardZoneLabel.textContent = txt.zoneShort[stop.zone];
    cardTimeLabel.textContent = txt.minWalk(stop.walkMin);
    cardTitle.textContent = loc.title;
    cardSubtitle.textContent = walking[stop.id][state.lang];
    cardStory.innerHTML = loc.story.map((p) => `<p>${p}</p>`).join('');
    facts.querySelector('ul').replaceChildren(
      ...loc.facts.map((fact) => {
        const item = document.createElement('li');
        item.textContent = fact;
        return item;
      })
    );
    cardLook.textContent = loc.look;
    cardTip.textContent = loc.tip;
    btnPrev.textContent = txt.prev;
    btnPrev.disabled = stop.id <= 1;
    btnNext.textContent = txt.next;
    btnNext.disabled = stop.id >= STOPS.length;
  }

  const intro = state.activeStopId
    ? STOPS[state.activeStopId - 1][state.lang].subtitle
    : txt.overviewSubtitle;
  document.getElementById('story-intro').textContent = intro;
  document.getElementById('walk-cue').textContent = cardSubtitle.textContent;
  document.getElementById('walk-label').textContent =
    state.lang === 'pl' ? 'Na trasie' : 'Walking directions';
  setNarration(state.lang, state.activeStopId ?? 0, cardTitle.textContent);

  const sources = STOPS.find((s) => s.id === state.activeStopId)?.sources || [
    'https://colosseo.it/en/opening-times-and-tickets/',
    'https://colosseo.it/en/how-to-get-here/'
  ];
  const refs = document.getElementById('sources');
  refs.textContent = state.lang === 'pl' ? 'Źródła' : 'Sources';
  sources.forEach((url, index) => {
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = state.activeStopId
      ? index + 1 + '. ' + new URL(url).hostname.replace(/^www\./, '')
      : (state.lang === 'pl' ? ['Godziny otwarcia', 'Wejścia'] : ['Park hours', 'Entrances'])[index];
    refs.append(link);
  });
  const park = document.createElement('a');
  park.href = 'https://colosseo.it/en/the-park-for-all-services/';
  park.target = '_blank';
  park.rel = 'noopener noreferrer';
  park.textContent = state.lang === 'pl' ? 'Oficjalne informacje o trasach' : 'Official park paths';
  refs.append(park);
  renderDrawer();
}

// =========================================================================
// EVENT LISTENERS & TOUCH SWIPE ON STORY CARD
// =========================================================================
eraButtons.forEach((btn) => {
  btn.addEventListener('click', () => setEra(btn.dataset.era));
});

btnLang.addEventListener('click', () => {
  setLanguage(state.lang === 'en' ? 'pl' : 'en');
});

btnDrawerLang.addEventListener('click', () => {
  setLanguage(state.lang === 'en' ? 'pl' : 'en');
});

btnOverview.addEventListener('click', () => selectStop(null, true));
btnDrawerOverview.addEventListener('click', () => {
  setDrawerOpen(false);
  selectStop(null, true);
});

btnDrawer.addEventListener('click', () => setDrawerOpen(true));
btnCloseDrawer.addEventListener('click', () => setDrawerOpen(false));
drawerBackdrop.addEventListener('click', () => setDrawerOpen(false));

cardHandleZone.addEventListener('click', () => setCardExpanded(!state.cardExpanded));
btnExpand.addEventListener('click', (e) => {
  e.stopPropagation();
  setCardExpanded(!state.cardExpanded);
});
btnToggleDetails.addEventListener('click', () => setCardExpanded(!state.cardExpanded));

// Vertical swipe on story card header to expand / collapse smoothly on phones
let touchStartY = 0;
cardHandleZone.addEventListener(
  'touchstart',
  (e) => {
    touchStartY = e.touches[0].clientY;
  },
  { passive: true }
);
cardHandleZone.addEventListener(
  'touchend',
  (e) => {
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (dy < -24) setCardExpanded(true);
    else if (dy > 24) setCardExpanded(false);
  },
  { passive: true }
);

btnPrev.addEventListener('click', () => {
  if (state.activeStopId && state.activeStopId > 1) {
    selectStop(state.activeStopId - 1, true);
  }
});

btnNext.addEventListener('click', () => {
  if (state.activeStopId == null) {
    selectStop(1, true);
  } else if (state.activeStopId < STOPS.length) {
    selectStop(state.activeStopId + 1, true);
  }
});

// Tap compass pill to smoothly snap camera looking true north
compassPill.addEventListener('click', () => {
  const offset = camera.position.clone().sub(controls.target);
  const horiz = Math.hypot(offset.x, offset.z);
  const radius = Math.max(horiz, 16);
  const newPos = [
    controls.target.x + radius * Math.sin(gridBearing),
    camera.position.y,
    controls.target.z + radius * Math.cos(gridBearing)
  ];
  flyTo(newPos, controls.target.toArray(), 650, false);
});

// Keyboard shortcuts for desktop preview
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') btnNext.click();
  else if (e.key === 'ArrowLeft') btnPrev.click();
  else if (e.key === 'Escape') {
    if (state.clearView) clearButton.click();
    else if (state.drawerOpen) setDrawerOpen(false);
    else if (state.cardExpanded) setCardExpanded(false);
    else if (!controls.enablePan) toggleFocus();
  }
});

window.addEventListener('resize', () => {
  setResolution();
  camera.fov = getResponsiveFov();
  camera.aspect = window.innerWidth / window.innerHeight;
  frameView();
  if (!manualView) {
    const view = activeView();
    flyTo(view.cam, view.target, 300);
  }
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// =========================================================================
// LIVE COMPASS & RENDER LOOP
// =========================================================================
const lookDir = new THREE.Vector3();

function updateCompass() {
  camera.getWorldDirection(lookDir);
  const angleRad = Math.atan2(lookDir.x, -lookDir.z) + gridBearing;
  const deg = (angleRad * 180) / Math.PI;
  // Arrow points to North relative to viewer's heading
  compassArrow.style.transform = `rotate(${(-deg).toFixed(1)}deg)`;
  const norm = ((deg % 360) + 360) % 360;
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  compassLabel.textContent = dirs[Math.round(norm / 45) % 8];
}

let pendingFrame = 0,
  lastShadowEra = false;
let ready = false;
function scheduleFrame() {
  if (ready && !pendingFrame) pendingFrame = requestAnimationFrame(animate);
}
controls.addEventListener('change', scheduleFrame);
canvas.addEventListener('webglcontextrestored', () => {
  renderer.shadowMap.needsUpdate = true;
  scheduleFrame();
});
window.addEventListener('pageshow', scheduleFrame);
function frameView() {
  camera.setViewOffset(
    innerWidth,
    innerHeight,
    0,
    innerWidth < 820 && innerHeight > 520 && !state.clearView ? innerHeight * 0.075 : 0,
    innerWidth,
    innerHeight
  );
  scheduleFrame();
}
frameView();

// Initialize from optional deep-link query params (?stop=7&era=blend)
{
  const params = new URLSearchParams(window.location.search);
  const eraParam = params.get('era')?.toLowerCase();
  if (eraParam === 'now' || eraParam === 'blend' || eraParam === 'ancient') {
    setEra(eraParam);
    state.eraCurrent = state.eraTarget;
    mats.updateEraMaterials(state.eraCurrent, landmarks.ancientGroups, landmarks.ruinOnlyGroups);
  }
  const stopParam = parseInt(params.get('stop') || '', 10);
  if (stopParam >= 1 && stopParam <= STOPS.length) {
    state.activeStopId = stopParam;
    state.visited.add(stopParam);
  }
  if (state.activeStopId || state.alternate) {
    const stop = activeView();
    camera.position.set(...adjustCamForViewport(stop.cam, stop.target));
    controls.target.set(...stop.target);
  }
}

await boot.stage(4);
setLocked(!!state.activeStopId || state.alternate);
renderUI();
saveOffline();
if (
  new URLSearchParams(location.search).get('setup') === '1' &&
  !navigator.standalone &&
  !matchMedia('(display-mode: standalone)').matches
) {
  setDrawerOpen(true);
}

function animate() {
  pendingFrame = 0;

  // Smooth camera fly-through
  if (camAnim.active) {
    const rawT = Math.min(1, (performance.now() - camAnim.startTime) / camAnim.duration);
    const ease = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
    camera.position.lerpVectors(camAnim.fromPos, camAnim.toPos, ease);
    controls.target.lerpVectors(camAnim.fromTarget, camAnim.toTarget, ease);
    const lift = Math.min(24, camAnim.fromPos.distanceTo(camAnim.toPos) * 0.31);
    camera.position.y += Math.sin(ease * Math.PI) * lift;
    if (rawT >= 1) camAnim.active = false;
  }

  controls.maxPolarAngle = Math.PI * (state.alternate && state.activeStopId === 7 ? 0.64 : 0.465);
  const moved = controls.update();

  // Smoothly interpolate Then vs. Now transition
  if (state.eraTarget !== state.eraCurrent) {
    const elapsed = performance.now() - state.eraStart;
    const t = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : Math.min(1, elapsed / 430);
    state.eraCurrent =
      t === 1 ? state.eraTarget : THREE.MathUtils.lerp(state.eraFrom, state.eraTarget, t * t * (3 - 2 * t));
    mats.updateEraMaterials(state.eraCurrent, landmarks.ancientGroups, landmarks.ruinOnlyGroups);
  }

  const shadowEra = state.eraCurrent >= 0.94;
  if (shadowEra !== lastShadowEra) {
    renderer.shadowMap.needsUpdate = true;
    lastShadowEra = shadowEra;
  }
  for (const layer of landmarks.ancientGroups) {
    for (const mesh of layer.children) mesh.castShadow = shadowEra;
  }
  routePath.group.visible = !state.clearView && controls.enablePan && !state.alternate;
  const moving = moved || camAnim.active || state.eraCurrent !== state.eraTarget;
  if (moving) scheduleFrame();
  lighting.frame(camera, controls.target, moving);
  draw(scene, camera, moving, renderer.shadowMap.enabled && renderer.shadowMap.needsUpdate);
  updateProjectedPins();
  updateCompass();
  if (checkFrame) {
    const gl = renderer.getContext();
    if (gl.isContextLost()) {
      boot.fail('CONTEXT_LOST');
      return;
    }
    boot.mark('PIXELS');
    // Only sample during startup or restoration. A successful render call
    // can still leave the whole drawing buffer black on a failing GPU.
    const pixel = new Uint8Array(4);
    for (const point of [0.5, 0.2, 0.8]) {
      gl.readPixels(
        Math.floor(gl.drawingBufferWidth * point),
        Math.floor(gl.drawingBufferHeight * point),
        1,
        1,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        pixel
      );
      if (pixel[0] || pixel[1] || pixel[2]) {
        checkFrame = false;
        boot.finish();
        return;
      }
    }
    const error = gl.getError();
    if (error === gl.NO_ERROR) boot.fail('BLACK_FRAME', '3 × RGB(0, 0, 0)');
    else boot.fail('GL_ERROR', 'gl.getError() = 0x' + error.toString(16));
  }
}

await boot.checkpoint('DRAW');
ready = true;
scheduleFrame();
