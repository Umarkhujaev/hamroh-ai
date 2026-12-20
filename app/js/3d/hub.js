// HAMROH AI ilovasi — bitta 3D sahna, bitta WebGL. Kanvas qaysi ekran ochiq bo'lsa, o'sha joyga ko'chadi.
// Klassik skriptlar uchun API: window.HamrohWatch (attach, setModel, set, face, alert, models).
import * as THREE from 'three';
import { OrbitControls } from './OrbitControls.js';
import { RoomEnvironment } from './RoomEnvironment.js';
import { build } from './watches.js';
import { MODELS } from './models.js';

const canvas = document.createElement('canvas');
canvas.className = 'w3d-canvas';
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .03).texture;
const camera = new THREE.PerspectiveCamera(30, 1, 1, 2000);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = .08; controls.enablePan = false; controls.minDistance = 70; controls.maxDistance = 300;
const key = new THREE.DirectionalLight('#ffffff', 2.2); key.position.set(60, 120, 80); scene.add(key);
const rim = new THREE.DirectionalLight('#9fd8ff', 1.5); rim.position.set(-90, 40, -80); scene.add(rim);
const under = new THREE.DirectionalLight('#cfe0ff', 1.2); under.position.set(20, -120, 40); scene.add(under);
scene.add(new THREE.AmbientLight('#ffffff', .25));
const holder = new THREE.Group(); scene.add(holder);

const VIEWS = { hero: [80, 46, 116], top: [0, 165, 1], side: [165, 0, 0], back: [0, -165, 1], front: [0, 60, 150] };
const st = { slot: null, opts: {}, model: null, cur: MODELS[0], v: 0, ex: 0, exTo: 0, gl: 0, glTo: 0, labels: [], lblBox: null, zoom: 1, alert: 0, faceTex: null, face: { kind: 'time' }, hideStraps: false };

// ------------------------------------------------------------ jonli siferblat (Titan kabi yashirin ekranli modellar)
const faceCv = document.createElement('canvas'); faceCv.width = faceCv.height = 512;
function drawFace() {
  const g = faceCv.getContext('2d'), w = 512, c = w / 2, f = st.face, col = st.alert ? '#ff5a6a' : (st.cur.spec.glowColor || '#5fe8ff');
  g.clearRect(0, 0, w, w); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = col; g.shadowBlur = 22; g.fillStyle = col;
  const now = new Date(), hh = String(now.getHours()).padStart(2, '0'), mm = String(now.getMinutes()).padStart(2, '0');
  if (f.kind === 'time') {
    g.font = '800 112px Montserrat, Arial'; g.fillText(hh + ':' + mm, c, c - 6);
    g.font = '700 34px Manrope, Arial'; g.globalAlpha = .8; g.fillText('♥ ' + (f.pulse || 72), c, c + 86); g.globalAlpha = 1;
  } else {
    if (f.icon) { g.font = '800 64px Arial'; g.fillText(f.icon, c, c - 118); }
    g.font = '800 ' + (f.big && f.big.length > 6 ? 70 : 92) + 'px Montserrat, Arial'; g.fillText(f.big || '', c, c - 20);
    g.font = '700 34px Manrope, Arial';
    const words = (f.small || '').split(' '); let line = '', y = c + 58;
    words.forEach(wd => { const t = line ? line + ' ' + wd : wd; if (g.measureText(t).width > 340 && line) { g.fillText(line, c, y); y += 42; line = wd; } else line = t; });
    if (line) g.fillText(line, c, y);
  }
  if (st.faceTex) st.faceTex.needsUpdate = true;
}

function dispose(o) { o.traverse(n => { if (n.geometry) n.geometry.dispose(); if (n.material) [].concat(n.material).forEach(m => m.dispose()); }); }
function load() {
  if (st.model) { holder.remove(st.model); dispose(st.model); }
  const m = st.cur, v = m.variants[st.v] || m.variants[0];
  st.model = build(m.spec, v);
  st.faceTex = null;
  st.model.traverse(n => {
    if (n.userData.part) n.userData.base = n.position.clone();
    if (n.userData.glow) {
      n.userData.baseColor = n.material.color.clone();
      if (m.spec.type === 'watch' && m.spec.glowKind === 'time') { // yashirin ekran: jonli matn
        st.faceTex = new THREE.CanvasTexture(faceCv); st.faceTex.colorSpace = THREE.SRGBColorSpace; n.material.map = st.faceTex; n.material.needsUpdate = true;
      }
    }
  });
  drawFace();
  holder.add(st.model);
  holder.scale.setScalar(m.spec.type === 'watch' && m.spec.R < 16 ? 1.35 : 1);
  buildLabels(); applyExplode(); applyStraps();
}
function applyStraps() { if (st.model) st.model.traverse(n => { if (n.userData.strapSide) n.visible = !st.hideStraps; }); }
function applyExplode() {
  if (!st.model) return;
  const e = st.ex * st.ex * (3 - 2 * st.ex), k = 1 / holder.scale.x;
  st.model.traverse(n => {
    const p = n.userData.part; if (!p) return;
    n.position.copy(n.userData.base); n.position.y += p.explode * e * k;
    if (n.userData.strapSide) n.position.z += n.userData.strapSide * 26 * e * k;
    if (n.userData.inner) n.visible = e > .02;
  });
  controls.target.set(0, -14 + 12 * e, 0);
  camera.zoom = st.zoom * (st.az || 1) * (1 - .34 * e); camera.updateProjectionMatrix();
}
function buildLabels() {
  st.labels.forEach(l => l.el.remove()); st.labels = [];
  if (!st.lblBox || !st.model) return;
  const list = [];
  st.model.traverse(n => { const p = n.userData.part; if (p && p.label) { const e = document.createElement('div'); e.className = 'w3d-lbl'; e.innerHTML = '<i></i><span></span>'; e.lastChild.textContent = p.label; st.lblBox.appendChild(e); list.push({ el: e, node: n }); } });
  list.sort((a, b) => b.node.userData.part.explode - a.node.userData.part.explode);
  list.forEach((l, i) => { l.alt = i % 2 === 1; });
  st.labels = list;
}
const tmp = new THREE.Vector3();
function placeLabels(w, h) {
  const show = st.opts.labels && st.ex > .55;
  tmp.set(0, 0, 0); holder.localToWorld(tmp); tmp.project(camera); const cx = (tmp.x * .5 + .5) * w;
  st.labels.forEach(l => {
    if (!show || !l.node.visible) { l.el.classList.remove('on'); return; }
    tmp.copy(l.node.userData.part.anchor); l.node.localToWorld(tmp); tmp.project(camera);
    const x = (tmp.x * .5 + .5) * w, y = (-tmp.y * .5 + .5) * h;
    let left = Math.abs(x - cx) > 24 ? x < cx : l.alt; const lw = l.el.offsetWidth;
    if (left && x - lw < 4) left = false; else if (!left && x + lw > w - 4) left = true;
    l.el.classList.toggle('left', left);
    l.el.style.transform = `translate(${x}px, ${y}px) translate(${left ? '-100%' : '0'}, -50%)`; l.el.classList.add('on');
  });
}
function setView(name, instant) {
  const p = VIEWS[name] || VIEWS.hero; st.camTo = new THREE.Vector3(...p);
  if (instant) { camera.position.copy(st.camTo); st.camTo = null; }
}

// ------------------------------------------------------------ joylashtirish
function attach(slot, opts = {}) {
  if (!slot) return;
  st.slot = slot; st.opts = Object.assign({ interactive: false, autoRotate: true, speed: 1.6, view: 'hero', zoom: 1, explode: 0, glow: 0, labels: false, offsetY: 0 }, opts);
  if (canvas.parentNode !== slot) slot.prepend(canvas);
  if (!st.lblBox) { st.lblBox = document.createElement('div'); st.lblBox.className = 'w3d-labels'; }
  slot.appendChild(st.lblBox); buildLabels();
  controls.enabled = !!st.opts.interactive; controls.autoRotate = !!st.opts.autoRotate; controls.autoRotateSpeed = st.opts.speed;
  canvas.style.pointerEvents = st.opts.interactive ? 'auto' : 'none';
  st.zoom = st.opts.zoom; st.exTo = st.opts.explode ? 1 : 0; if (opts.instant) st.ex = st.exTo;
  st.glTo = st.opts.glow ? 1 : 0;
  st.hideStraps = st.opts.view === 'back'; applyStraps();
  setView(st.opts.view, true); st.w = 0; applyExplode();
}
function visible(el) { return el && el.isConnected && el.getClientRects().length > 0 && el.offsetParent !== null; }
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  const slot = st.slot; if (!visible(slot)) return;
  const w = slot.clientWidth, h = slot.clientHeight; if (!w || !h) return;
  if (w !== st.w || h !== st.h) {
    st.w = w; st.h = h; renderer.setSize(w, h, false); camera.aspect = w / h; st.az = Math.min(1, camera.aspect / 1.05); applyExplode();
    const oy = st.opts.offsetY || 0; if (oy) camera.setViewOffset(w, h, 0, h * oy, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  if (Math.abs(st.ex - st.exTo) > .001) { st.ex += Math.sign(st.exTo - st.ex) * Math.min(Math.abs(st.exTo - st.ex), dt * 1.3); applyExplode(); }
  if (Math.abs(st.gl - st.glTo) > .001) st.gl += Math.sign(st.glTo - st.gl) * Math.min(Math.abs(st.glTo - st.gl), dt * 2.5);
  const pulse = st.alert ? .6 + .4 * Math.sin(now / 160) : (st.glTo ? .88 + .12 * Math.sin(now / 300) : 1);
  if (st.model) st.model.traverse(n => { if (n.userData.glow) { n.material.opacity = st.gl * pulse; n.material.color.copy(st.alert && !st.faceTex ? ALERT : n.userData.baseColor); } });
  if (st.camTo) { camera.position.lerp(st.camTo, .1); if (camera.position.distanceTo(st.camTo) < .5) st.camTo = null; }
  if (st.opts.float) holder.position.y = Math.sin(now / 900) * 2;
  if (st.face.kind === 'time' && (now - (st.faceAt || 0)) > 15000) { st.faceAt = now; drawFace(); }
  controls.update(); renderer.render(scene, camera); placeLabels(w, h);
}
const ALERT = new THREE.Color('#ff5a6a');

// ------------------------------------------------------------ API
let faceTimer = 0;
window.HamrohWatch = {
  models: MODELS,
  attach,
  setModel(id, v = 0) { const m = MODELS.find(x => x.id === id) || MODELS[0]; if (m === st.cur && v === st.v && st.model) return; st.cur = m; st.v = v; load(); },
  set(o) {
    if ('explode' in o) st.exTo = o.explode ? 1 : 0;
    if ('glow' in o) st.glTo = o.glow ? 1 : 0;
    if ('labels' in o) st.opts.labels = o.labels;
    if ('autoRotate' in o) { controls.autoRotate = o.autoRotate; }
    if ('view' in o) { st.hideStraps = o.view === 'back'; applyStraps(); setView(o.view); }
  },
  /** Braslet ekraniga xabar: {big, small, icon, ms, alert} */
  face(f) {
    clearTimeout(faceTimer); st.face = Object.assign({ kind: 'msg' }, f); st.alert = f.alert ? 1 : 0; st.glTo = 1; drawFace();
    faceTimer = setTimeout(() => { st.face = { kind: 'time' }; st.alert = 0; if (!st.opts.glow) st.glTo = 0; drawFace(); }, f.ms || 5000);
  },
  pulse(bpm) { st.face.pulse = bpm; if (st.face.kind === 'time') drawFace(); },
  state: () => ({ id: st.cur.id, v: st.v, explode: st.exTo, glow: st.glTo }),
  _dbg: () => ({ d: camera.position.distanceTo(controls.target), zoom: camera.zoom, az: st.az, ex: st.ex, w: st.w, h: st.h, sc: holder.scale.x, ty: controls.target.y })
};
if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawFace);
load(); requestAnimationFrame(loop);
window.dispatchEvent(new Event('w3d-ready'));
