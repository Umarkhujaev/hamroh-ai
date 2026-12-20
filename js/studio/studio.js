// HAMROH 3D studiya: sahna, boshqaruv, qismlarga ajratish, ranglar, ma'lumot paneli.
import * as THREE from 'three';
import { OrbitControls } from './OrbitControls.js';
import { RoomEnvironment } from './RoomEnvironment.js';
import { build } from './watches.js';
import { MODELS, fmtPrice } from './data.js';

const $ = id => document.getElementById(id);
const stage = $('stage'), canvas = $('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), .03).texture;
const camera = new THREE.PerspectiveCamera(30, 1, 1, 2000);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = .08; controls.minDistance = 60; controls.maxDistance = 320; controls.enablePan = false;
controls.autoRotate = true; controls.autoRotateSpeed = 1.0;
const key = new THREE.DirectionalLight('#ffffff', 2.2); key.position.set(60, 120, 80); scene.add(key);
const rim = new THREE.DirectionalLight('#9fd8ff', 1.4); rim.position.set(-90, 40, -80); scene.add(rim);
scene.add(new THREE.AmbientLight('#ffffff', .25));
const under = new THREE.DirectionalLight('#cfe0ff', 1.3); under.position.set(20, -120, 40); scene.add(under);
// yumshoq soya
const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })();
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(120, 90), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2; shadow.position.y = -58; scene.add(shadow);

let model = null, cur = MODELS[0], vIdx = 0, explodeT = 0, explodeTo = 0, glowT = 0, glowTo = 0, labels = [];
const holder = new THREE.Group(); scene.add(holder);

function dispose(o) { o.traverse(n => { if (n.geometry) n.geometry.dispose(); if (n.material) [].concat(n.material).forEach(m => m.dispose()); }); }
function load(m, vi) {
  if (model) { holder.remove(model); dispose(model); }
  cur = m; vIdx = vi;
  model = build(m.spec, m.variants[vi]);
  model.traverse(n => { if (n.userData.part) { n.userData.base = n.position.clone(); } });
  holder.add(model);
  const sc = m.spec.type === 'watch' ? (m.spec.R < 16 ? 1.35 : 1) : 1;
  holder.scale.setScalar(sc);
  buildLabels(); applyExplode(); applyGlow(); setStraps();
}
function buildLabels() {
  labels.forEach(l => l.el.remove()); labels = [];
  const list = [];
  model.traverse(n => { const p = n.userData.part; if (p && p.label) { const el = document.createElement('div'); el.className = 'lbl3d'; el.innerHTML = '<i></i><span></span>'; el.lastChild.textContent = p.label; $('labels').appendChild(el); list.push({ el, node: n }); } });
  list.sort((a, b) => b.node.userData.part.explode - a.node.userData.part.explode);
  list.forEach((l, i) => { l.left = i % 2 === 1; l.el.classList.toggle('left', l.left); });
  labels = list;
}
function applyExplode() {
  const t = explodeT, e = t * t * (3 - 2 * t);
  model.traverse(n => {
    const p = n.userData.part; if (!p) return;
    n.position.copy(n.userData.base); n.position.y += p.explode * e / holder.scale.x;
    if (n.userData.strapSide) n.position.z += n.userData.strapSide * 26 * e / holder.scale.x;
    if (n.userData.inner) n.visible = e > .02;
  });
  // ochilganda kamerani biroz uzoqlashtirish uchun nishon
  controls.target.set(0, -14 + 12 * e, 0);
  camera.zoom = baseZoom * (1 - .34 * e); camera.updateProjectionMatrix();
}
function applyGlow() {
  const pulse = glowTo ? .85 + .15 * Math.sin(performance.now() / 260) : 1;
  model.traverse(n => { if (n.userData.glow) n.material.opacity = glowT * pulse; });
}
const tmp = new THREE.Vector3();
function placeLabels() {
  const show = explodeT > .55, r = canvas.getBoundingClientRect();
  tmp.set(0, 0, 0); holder.localToWorld(tmp); tmp.project(camera); const cx = (tmp.x * .5 + .5) * r.width;
  labels.forEach(l => { const { el, node } = l;
    if (!show || !node.visible || hideStraps && node.userData.strapSide) { el.classList.remove('on'); return; }
    tmp.copy(node.userData.part.anchor); node.localToWorld(tmp); tmp.project(camera);
    const x = (tmp.x * .5 + .5) * r.width, y = (-tmp.y * .5 + .5) * r.height;
    let left = Math.abs(x - cx) > 30 ? x < cx : l.left; const w = el.offsetWidth;
    if (left && x - w < 8) left = false; else if (!left && x + w > r.width - 8) left = true; el.classList.toggle('left', left);
    el.style.transform = `translate(${x}px, ${y}px) translate(${left ? '-100%' : '0'}, -50%)`; el.classList.add('on');
  });
}
// kamera ko'rinishlari
const VIEWS = { uch: [80, 46, 116], old: [0, 165, 1], yon: [165, 0, 0], orqa: [0, -165, 1] };
let hideStraps = false, baseZoom = 1;
function setStraps() { if (model) model.traverse(n => { if (n.userData.strapSide) n.visible = !hideStraps; }); }
let camTo = null;
function view(name) { hideStraps = name === 'orqa'; setStraps(); document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === name)); camTo = new THREE.Vector3(...VIEWS[name]); controls.autoRotate = false; $('btnRot').classList.remove('on'); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; if (w >= 700) camera.setViewOffset(w, h, w * .14, 0, w, h); else camera.setViewOffset(w, h, 0, h * .13, w, h); baseZoom = Math.min(1, camera.aspect / 1.15); if (model) applyExplode(); camera.updateProjectionMatrix(); }
camera.position.set(...VIEWS.uch);
addEventListener('resize', resize);

let last = performance.now(), visible = true;
new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(stage);
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (!visible) return;
  if (Math.abs(explodeT - explodeTo) > .001) { explodeT += Math.sign(explodeTo - explodeT) * Math.min(Math.abs(explodeTo - explodeT), dt * 1.4); applyExplode(); }
  if (Math.abs(glowT - glowTo) > .001) glowT += Math.sign(glowTo - glowT) * Math.min(Math.abs(glowTo - glowT), dt * 2.5);
  applyGlow();
  if (camTo) { camera.position.lerp(camTo, .08); if (camera.position.distanceTo(camTo) < .5) camTo = null; }
  if (azTo != null) {
    sph.setFromVector3(off.copy(camera.position).sub(controls.target));
    let d = azTo - sph.theta; d = Math.atan2(Math.sin(d), Math.cos(d));
    sph.theta += d * Math.min(1, dt * 5); camera.position.copy(controls.target).add(off.setFromSpherical(sph));
    if (Math.abs(d) < .003) azTo = null;
  }
  controls.update(); renderer.render(scene, camera); placeLabels(); trackSector(); placeHotspots();
}

// ------------------------------------------------------------ interfeys
function el(t, c, txt) { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
function renderTabs() {
  ['m', 'f'].forEach(g => {
    const box = $(g === 'm' ? 'tabsM' : 'tabsF'); box.innerHTML = '';
    MODELS.filter(m => m.g === g).forEach(m => {
      const b = el('button', 'tab' + (m === cur ? ' on' : '')); b.type = 'button';
      const im = el('img'); im.src = 'img/kol/' + m.id + '.jpg'; im.alt = ''; b.appendChild(im); b.appendChild(el('span', null, m.name));
      b.onclick = () => select(m, 0); box.appendChild(b);
    });
  });
}
function renderInfo() {
  const m = cur, v = m.variants[vIdx];
  document.getElementById('kolleksiya').style.setProperty('--acc', m.g === 'm' ? '#7fd8ff' : '#f1cfa8');
  $('mName').textContent = m.name; $('mTag').textContent = m.tag; $('mPrice').textContent = fmtPrice(m.price);
  $('mGender').textContent = m.g === 'm' ? 'Erkaklar uchun' : 'Ayollar uchun';
  const sw = $('swatches'); sw.innerHTML = '';
  m.variants.forEach((x, i) => {
    const b = el('button', 'sw' + (i === vIdx ? ' on' : '')); b.type = 'button'; b.title = x.name; b.setAttribute('aria-label', x.name);
    b.style.setProperty('--c1', x.case); b.style.setProperty('--c2', x.strap || x.case);
    b.onclick = () => select(m, i); sw.appendChild(b);
  });
  $('swName').textContent = v.name;
  const quick = $('quick'); quick.innerHTML = '';
  [['O\'lcham', m.size], ['Og\'irlik', m.weight], ['Batareya', m.battery], ['Aloqa', m.conn]].forEach(([k, val]) => { const d = el('div'); d.appendChild(el('small', null, k)); d.appendChild(el('b', null, val)); quick.appendChild(d); });
  const panes = { fn: m.fn, protect: m.protect, mat: m.mat };
  Object.keys(panes).forEach(k => { const ul = $('p-' + k); ul.innerHTML = ''; panes[k].forEach(([a, b]) => { const li = el('li'); li.appendChild(el('b', null, a)); li.appendChild(el('span', null, b)); ul.appendChild(li); }); });
  $('p-skin').textContent = m.skin; $('p-who').textContent = m.who;
  $('ph1').src = 'img/kol/' + m.id + '.jpg'; $('ph2').src = 'img/kol/' + m.id + '_w.jpg';
  $('ph1').alt = m.name + ' studiya surati'; $('ph2').alt = m.name + ' qo\'lda taqilgan';
}
function select(m, i) { load(m, i); renderTabs(); renderInfo(); if (sector >= 0) { setPane(SECT[sector]); renderCard(true); } }

$('btnRot').onclick = function () { controls.autoRotate = !controls.autoRotate; this.classList.toggle('on', controls.autoRotate); };
$('btnExp').onclick = function () { explodeTo = explodeTo ? 0 : 1; this.classList.toggle('on', !!explodeTo); this.lastChild.textContent = explodeTo ? ' Yig\'ish' : ' Qismlarga ajratish'; if (explodeTo) { glowTo = 1; $('btnGlow').classList.add('on'); } };
$('btnGlow').onclick = function () { glowTo = glowTo ? 0 : 1; this.classList.toggle('on', !!glowTo); };
document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => view(b.dataset.view));
document.querySelectorAll('.ptabs button').forEach(b => b.onclick = () => { const i = SECT.indexOf(b.dataset.p); turnTo(i); });
document.querySelectorAll('#scard .sc-prog i').forEach((d, i) => d.onclick = () => turnTo(i));
// ------------------------------------------------------------ aylanishda ma'lumot: har chorak — bitta bo'lim
const SECT = ['fn', 'protect', 'mat', 'who'];
const SECT_NAME = { fn: 'Funksiyalar', protect: 'Himoya', mat: 'Materiallar', who: 'Kimlar uchun' };
const sph = new THREE.Spherical(), off = new THREE.Vector3();
let azTo = null, sector = -1, autoGlow = false;
function azimuth() { off.copy(camera.position).sub(controls.target); const a = Math.atan2(off.x, off.z) * 180 / Math.PI; return (a + 360) % 360; }
function turnTo(i) { azTo = (i * 90 + 45) * Math.PI / 180; if (azTo > Math.PI) azTo -= Math.PI * 2; controls.autoRotate = false; $('btnRot').classList.remove('on'); camTo = null; }
function setPane(key) {
  document.querySelectorAll('.ptabs button').forEach(x => x.classList.toggle('on', x.dataset.p === key));
  document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.id === 'pane-' + key));
}
const short = t => t.split(/[,;:]/)[0];
function sectorRows(m, key) {
  if (key === 'fn') return m.fn.slice(0, 5);
  if (key === 'protect') return m.protect;
  if (key === 'mat') return m.mat.concat([['Teri uchun', m.skin.split('.')[0] + '.']]);
  return [['Kimga mos', m.who], ['Narx', fmtPrice(m.price) + ', 1 yil monitoring bilan'], ['Ranglar', m.variants.map(v => v.name).join(' · ')], ['Batareya', m.battery + ' · ' + m.weight]];
}
function renderCard(fresh) {
  const key = SECT[sector], m = cur, card = $('scard');
  $('scN').textContent = '0' + (sector + 1) + ' / 04'; $('scTitle').textContent = SECT_NAME[key];
  card.querySelectorAll('.sc-prog i').forEach((d, i) => d.classList.toggle('on', i === sector));
  const ul = $('scList'); ul.innerHTML = '';
  sectorRows(m, key).forEach(([a, b], i) => { const li = el('li'); li.style.animationDelay = (i * 70) + 'ms'; li.appendChild(el('b', null, a)); li.appendChild(el('span', null, b)); ul.appendChild(li); });
  const ph = $('scPh'); ph.hidden = key !== 'who'; if (key === 'who') ph.src = 'img/kol/' + m.id + '_w.jpg';
  if (fresh) { card.classList.remove('in'); void card.offsetWidth; card.classList.add('in'); }
  buildHotspots();
}
function trackSector() {
  const s2 = Math.floor(azimuth() / 90) % 4;
  if (s2 !== sector) {
    sector = s2; const key = SECT[sector]; setPane(key); renderCard(true);
    if (key === 'fn' && !glowTo) { glowTo = 1; autoGlow = true; $('btnGlow').classList.add('on'); }
    else if (key !== 'fn' && autoGlow && !explodeTo) { glowTo = 0; autoGlow = false; $('btnGlow').classList.remove('on'); }
  }
  $('scard').classList.toggle('hide', explodeT > .2);
}
// modeldagi nuqtali izohlar
let hotspots = [];
function findRole(role) {
  let found = null; const sp = cur.spec;
  model.traverse(n => { const p = n.userData.part; if (!p || found) return; const L = p.label || '';
    if (role === 'case' && (L === sp.caseLabel || L === 'Keramika kapsula')) found = n;
    if (role === 'glass' && /Safir kristall|Kichik oyna|Nur chizig|Oyna va nuqtali/.test(L)) found = n;
    if (role === 'dial' && L === sp.dialLabel) found = n;
    if (role === 'sensor' && /^Sensor/.test(L)) found = n;
    if (role === 'strap' && n.userData.strapSide === 1) found = n; });
  if (!found && role === 'dial') return findRole('glass');
  if (!found && role === 'strap') return findRole('sensor');
  return found;
}
function hotspotDefs(m, key) {
  const mat = k => { const r = m.mat.find(x => x[0] === k); return r ? short(r[1]) : null; };
  if (key === 'fn') return [['dial', short(m.fn[0][1])], ['sensor', 'Puls, SpO2, harorat'], ['case', 'Yiqilish va SOS']];
  if (key === 'protect') return [['glass', m.id === 'nafis' ? 'Mineral oyna' : 'Safir: tirnalmaydi'], ['case', 'IP68 · 5 ATM · chang'], ['strap', '−20…+50 °C · 1,5 m zarba']];
  if (key === 'mat') return [['case', short(m.mat[0][1])], ['strap', mat('Tasma') || mat('Ichki yuza') || mat('Sensor')], ['glass', mat('Siferblat') || mat('Oyna') || mat('Nur')]].filter(x => x[1]);
  return [];
}
function buildHotspots() {
  hotspots.forEach(h => h.el.remove()); hotspots = [];
  if (sector < 0 || !model) return;
  hotspotDefs(cur, SECT[sector]).forEach(([role, text], i) => {
    const node = findRole(role); if (!node) return;
    const e = el('div', 'hs'); e.innerHTML = '<i></i><span></span>'; e.lastChild.textContent = text; e.style.transitionDelay = (150 + i * 120) + 'ms';
    $('labels').appendChild(e); hotspots.push({ el: e, node });
  });
  requestAnimationFrame(() => hotspots.forEach(h => h.el.classList.add('on')));
}
const cpos = new THREE.Vector3(), wpos = new THREE.Vector3();
function placeHotspots() {
  const r = canvas.getBoundingClientRect(), vis = explodeT < .08;
  camera.getWorldPosition(cpos); holder.getWorldPosition(off);
  hotspots.forEach(({ el, node }) => {
    wpos.copy(node.userData.part.anchor); node.localToWorld(wpos);
    const facing = wpos.clone().sub(off).normalize().dot(cpos.clone().sub(off).normalize()) > -.15;
    tmp.copy(wpos).project(camera);
    const x = (tmp.x * .5 + .5) * r.width, y = (-tmp.y * .5 + .5) * r.height, left = x > r.width * .5;
    el.classList.toggle('left', left); el.classList.toggle('off', !vis || !facing);
    el.style.transform = `translate(${x}px, ${y}px) translate(${left ? '-100%' : '0'}, -50%)`;
  });
}

// solishtirish jadvali
const tb = $('cmp');
MODELS.forEach(m => { const tr = el('tr'); [m.name + (m.g === 'm' ? ' · E' : ' · A'), fmtPrice(m.price), m.battery, m.weight, m.conn, m.who.split(';')[0].split('.')[0]].forEach((t, i) => { const td = el(i ? 'td' : 'th', null, t); tr.appendChild(td); }); tr.onclick = () => { select(m, 0); stage.scrollIntoView({ behavior: 'smooth', block: 'center' }); }; tb.appendChild(tr); });

resize(); select(MODELS[0], 0); requestAnimationFrame(loop);
window.hamroh3d = { select: (id, v = 0) => select(MODELS.find(m => m.id === id), v), explode: on => { explodeTo = on ? 1 : 0; explodeT = explodeTo; applyExplode(); }, glow: on => { glowTo = glowT = on ? 1 : 0; applyGlow(); }, view: n => { view(n); camera.position.set(...VIEWS[n]); camTo = null; }, rot: on => { controls.autoRotate = on; } };
