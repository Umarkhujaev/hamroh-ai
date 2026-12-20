// HAMROH 3D: soat va bilaguzuk modellarini protsedura usulida quradi.
// O'lchov birligi millimetr. Soat yuzi +Y tomonga qaragan, tasma YZ tekisligida.
import * as THREE from 'three';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';

// ---------------------------------------------------------------- teksturalar
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

const texCache = new Map();
function cached(key, make) { if (!texCache.has(key)) texCache.set(key, make()); return texCache.get(key); }

// Siferblat: hidden (to'q oyna), sunray, pearl, stone, matte
export function dialTexture(kind, base, accent, opts = {}) {
  return cached('dial:' + kind + base + accent + JSON.stringify(opts), () => canvasTex(1024, 1024, (g, w) => {
    const c = w / 2, R = w / 2;
    g.save(); g.beginPath(); g.arc(c, c, R, 0, Math.PI * 2); g.clip();
    const r = rnd(7);
    if (kind === 'hidden') {
      const gr = g.createRadialGradient(c * .8, c * .7, 10, c, c, R);
      gr.addColorStop(0, '#1b2230'); gr.addColorStop(1, '#030407');
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
      g.strokeStyle = 'rgba(160,180,210,.10)'; g.lineWidth = 4;
      for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, l = i % 5 ? 14 : 34; g.beginPath(); g.moveTo(c + Math.sin(a) * (R - 18), c - Math.cos(a) * (R - 18)); g.lineTo(c + Math.sin(a) * (R - 18 - l), c - Math.cos(a) * (R - 18 - l)); g.stroke(); }
    } else if (kind === 'sunray' || kind === 'matte') {
      g.fillStyle = base; g.fillRect(0, 0, w, w);
      if (kind === 'sunray') {
        for (let i = 0; i < 720; i++) {
          const a = i / 720 * Math.PI * 2; g.strokeStyle = `rgba(255,255,255,${0.04 + 0.08 * Math.abs(Math.sin(a * 2 + .6))})`;
          g.lineWidth = 1.2; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * R, c + Math.sin(a) * R); g.stroke();
        }
      } else {
        for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(0,0,0,${r() * .06})`; g.fillRect(r() * w, r() * w, 2, 2); }
      }
      const vg = g.createRadialGradient(c, c, R * .5, c, c, R); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = vg; g.fillRect(0, 0, w, w);
    } else if (kind === 'pearl') {
      g.fillStyle = '#f3efe9'; g.fillRect(0, 0, w, w);
      const cols = ['rgba(255,214,226,.45)', 'rgba(198,226,255,.45)', 'rgba(236,255,236,.35)', 'rgba(255,240,210,.45)', 'rgba(222,208,255,.40)'];
      for (let i = 0; i < 70; i++) {
        const x = r() * w, y = r() * w, rr = 40 + r() * 180; const gr = g.createRadialGradient(x, y, 0, x, y, rr);
        gr.addColorStop(0, cols[i % cols.length]); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w);
      }
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3;
      for (let i = 0; i < 40; i++) { g.beginPath(); const y = r() * w; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 60 * (r() - .5), w * .7, y + 60 * (r() - .5), w, y + 40 * (r() - .5)); g.stroke(); }
    } else if (kind === 'stone') {
      g.fillStyle = base; g.fillRect(0, 0, w, w);
      for (let i = 0; i < 160; i++) {
        const x = r() * w, y = r() * w, rr = 20 + r() * 120; const gr = g.createRadialGradient(x, y, 0, x, y, rr);
        gr.addColorStop(0, `rgba(255,255,255,${r() * .18})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w);
      }
      g.lineCap = 'round';
      for (let k = 0; k < 26; k++) {
        let x = r() * w, y = r() * w; g.strokeStyle = r() < .65 ? accent : 'rgba(40,30,20,.55)'; g.lineWidth = 1.5 + r() * 4;
        g.beginPath(); g.moveTo(x, y);
        for (let s = 0; s < 9; s++) { x += (r() - .5) * 120; y += (r() - .5) * 120; g.lineTo(x, y); }
        g.stroke();
      }
    }
    // indekslar va pastki kichik oyna
    if (opts.indices) {
      g.fillStyle = opts.indices;
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2; g.save(); g.translate(c + Math.sin(a) * (R - 70), c - Math.cos(a) * (R - 70)); g.rotate(a);
        const L = i % 3 === 0 ? 70 : 46; g.fillRect(-6, -L / 2, 12, L); g.restore();
      }
    }
    if (opts.subwindow) {
      g.fillStyle = '#05080c'; g.beginPath(); g.arc(c, c + R * .52, 74, 0, Math.PI * 2); g.fill();
      g.strokeStyle = opts.indices || '#c9a86a'; g.lineWidth = 6; g.stroke();
    }
    g.restore();
  }));
}

// Yonib turadigan displey (emissive): vaqt yoki yurak bilan puls
export function glowTexture(kind, color) {
  return cached('glow:' + kind + color, () => canvasTex(1024, 1024, (g, w) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, w);
    g.fillStyle = color; g.shadowColor = color; g.shadowBlur = 24;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const dot = (txt, x, y, s) => { // nuqtali matritsa uslubi
      g.font = `700 ${s}px monospace`;
      const off = document.createElement('canvas'); off.width = s * txt.length; off.height = s * 1.2;
      const o = off.getContext('2d'); o.fillStyle = '#fff'; o.font = `700 ${s}px monospace`; o.textBaseline = 'top'; o.fillText(txt, 0, 0);
      const d = o.getImageData(0, 0, off.width, off.height).data, step = Math.max(6, s / 11);
      const tw = o.measureText(txt).width;
      for (let yy = 0; yy < off.height; yy += step) for (let xx = 0; xx < tw; xx += step) {
        if (d[(Math.floor(yy) * off.width + Math.floor(xx)) * 4] > 120) { g.beginPath(); g.arc(x - tw / 2 + xx, y - off.height / 2 + yy, step * .36, 0, Math.PI * 2); g.fill(); }
      }
    };
    const heart = (x, y, s) => { g.beginPath(); g.moveTo(x, y + s * .35); g.bezierCurveTo(x - s, y - s * .3, x - s * .45, y - s, x, y - s * .45); g.bezierCurveTo(x + s * .45, y - s, x + s, y - s * .3, x, y + s * .35); g.fill(); };
    if (kind === 'time') { dot('10:09', w / 2, w / 2 + 10, 150); heart(w / 2, w / 2 + 170, 34); }
    else if (kind === 'sub') { dot('72', w / 2, w / 2 + w * .26 + 28, 70); heart(w / 2, w / 2 + w * .26 - 26, 22); }
    else if (kind === 'dots') { for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(w / 2 - 120 + i * 60, w / 2, 14, 0, Math.PI * 2); g.fill(); } }
    else if (kind === 'line') { g.fillRect(0, w / 2 - 20, w, 40); }
    else if (kind === 'pulse') {
      g.lineWidth = 14; g.strokeStyle = color; g.beginPath();
      const pts = [[0, .5], [.3, .5], [.38, .3], [.46, .75], [.54, .15], [.62, .55], [.7, .5], [1, .5]];
      pts.forEach(([x, y], i) => i ? g.lineTo(x * w, y * w) : g.moveTo(x * w, y * w)); g.stroke();
    }
  }));
}

function noiseNormal(key, scale = 1, strength = 2.2) {
  return cached('nrm:' + key, () => {
    const W = 512, r = rnd(key.length * 31 + 5), h = new Float32Array(W * W);
    for (let o = 0; o < 4; o++) { const s = 4 << o, amp = 1 / (o + 1); const grid = []; for (let i = 0; i <= s; i++) { grid.push([]); for (let j = 0; j <= s; j++) grid[i].push(r()); }
      for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const gx = x / W * s, gy = y / W * s, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy;
        const a = grid[iy][ix], b = grid[iy][ix + 1], c2 = grid[iy + 1][ix], d = grid[iy + 1][ix + 1];
        h[y * W + x] += amp * (a * (1 - fx) * (1 - fy) + b * fx * (1 - fy) + c2 * (1 - fx) * fy + d * fx * fy); } }
    if (key.startsWith('leather')) for (let i = 0; i < W * W; i++) h[i] = Math.pow(Math.abs(Math.sin(h[i] * 22)), .6);
    if (key.startsWith('brushed')) for (let y = 0; y < W; y++) { let v = r(); for (let x = 0; x < W; x++) { v += (r() - .5) * .08; h[y * W + x] = v * .6 + h[y * W + x] * .1; } }
    if (key.startsWith('mesh')) for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) h[y * W + x] = .5 + .5 * Math.sin((x + y) * .9) * Math.sin((x - y) * .9);
    if (key.startsWith('fkm')) for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) h[y * W + x] = h[y * W + x] * .3 + .5 * (Math.sin(y * .55) > .6 ? 1 : 0);
    const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), img = g.createImageData(W, W);
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const hx = h[y * W + ((x + 1) % W)] - h[y * W + ((x - 1 + W) % W)], hy = h[((y + 1) % W) * W + x] - h[((y - 1 + W) % W) * W + x];
      let nx = -hx * strength, ny = -hy * strength, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      const i = (y * W + x) * 4; img.data[i] = (nx * .5 + .5) * 255; img.data[i + 1] = (ny * .5 + .5) * 255; img.data[i + 2] = (nz * .5 + .5) * 255; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(scale, scale); t.anisotropy = 8; return t;
  });
}

// ---------------------------------------------------------------- materiallar
export function metal(color, rough = .32, brushed = true) {
  const m = new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness: rough, clearcoat: .25, clearcoatRoughness: .25 });
  if (brushed) { m.normalMap = noiseNormal('brushed', 2, 1.2); m.normalScale = new THREE.Vector2(.25, .25); }
  return m;
}
function strapMat(kind, color) {
  if (kind === 'leather' || kind === 'croc') { const m = new THREE.MeshPhysicalMaterial({ color, roughness: .62, sheen: .4, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), .25) });
    m.normalMap = noiseNormal(kind === 'croc' ? 'leather-croc' : 'leather', kind === 'croc' ? 4 : 12, kind === 'croc' ? 8 : 6); m.normalScale = new THREE.Vector2(kind === 'croc' ? .55 : .28, kind === 'croc' ? .55 : .28); return m; }
  if (kind === 'fkm' || kind === 'silicone') { const m = new THREE.MeshPhysicalMaterial({ color, roughness: kind === 'fkm' ? .55 : .42, clearcoat: kind === 'silicone' ? .3 : 0, sheen: .3 });
    if (kind === 'fkm') { m.normalMap = noiseNormal('fkm', 8, 4); m.normalScale = new THREE.Vector2(.3, .3); } return m; }
  if (kind === 'mesh') { const m = metal(color, .38, false); m.normalMap = noiseNormal('mesh', 14, 5); m.normalScale = new THREE.Vector2(1.2, 1.2); return m; }
  return new THREE.MeshStandardMaterial({ color });
}
const glassMat = () => new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0, roughness: 0, transmission: 1, thickness: 1.2, ior: 1.77, transparent: true, opacity: 1, clearcoat: 1, specularIntensity: 1, depthWrite: false });
const darkGlass = () => new THREE.MeshPhysicalMaterial({ color: '#0b0e14', metalness: .1, roughness: .05, clearcoat: 1, clearcoatRoughness: .02 });
const ceramic = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .18, clearcoat: 1, clearcoatRoughness: .05, sheen: .2 });
const glowMat = (tex) => new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0 });

// ---------------------------------------------------------------- geometriya yordamchilari
// Yo'l bo'ylab yumaloq chetli to'rtburchak kesim (tasma, manjet)
function sweep(points, width, thick, opts = {}) {
  const segs = points.length, ring = 12, pos = [], uv = [], idx = [];
  const prof = []; // kesim: x (eni) va n (qalinlik) bo'yicha
  const rr = Math.min(thick / 2, width / 4);
  const corners = [[width / 2 - rr, thick / 2 - rr, 0], [-(width / 2 - rr), thick / 2 - rr, Math.PI / 2], [-(width / 2 - rr), -(thick / 2 - rr), Math.PI], [width / 2 - rr, -(thick / 2 - rr), Math.PI * 1.5]];
  corners.forEach(([cx, cy, a0]) => { for (let k = 0; k < ring / 4; k++) { const a = a0 + k / (ring / 4 - 1) * Math.PI / 2; prof.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } });
  const P = prof.length; let len = 0;
  for (let i = 0; i < segs; i++) {
    const p = points[i], q = points[Math.min(i + 1, segs - 1)], o = points[Math.max(i - 1, 0)];
    const t = new THREE.Vector3().subVectors(q, o).normalize();
    const side = opts.side || new THREE.Vector3(1, 0, 0);
    const n = new THREE.Vector3().crossVectors(side, t).normalize(); // YZ tekislikdagi normal
    if (i) len += p.distanceTo(points[i - 1]);
    for (let j = 0; j < P; j++) { const [x, y] = prof[j]; const v = p.clone().addScaledVector(side, x).addScaledVector(n, y); pos.push(v.x, v.y, v.z); uv.push(j / P, len / 30); }
  }
  for (let i = 0; i < segs - 1; i++) for (let j = 0; j < P; j++) { const a = i * P + j, b = i * P + (j + 1) % P, c = (i + 1) * P + j, d = (i + 1) * P + (j + 1) % P; idx.push(a, c, b, b, c, d); }
  // uchlarini yopish
  [0, segs - 1].forEach((i, e) => { const ctr = pos.length / 3; const p = points[i]; pos.push(p.x, p.y, p.z); uv.push(.5, 0); for (let j = 0; j < P; j++) { const a = i * P + j, b = i * P + (j + 1) % P; e ? idx.push(ctr, a, b) : idx.push(ctr, b, a); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// Bilak ellipsi bo'ylab nuqtalar (Y yuqoriga, Z oldinga)
function wristArc(cy, ry, rz, a0, a1, n, start) {
  const pts = []; if (start) pts.push(start);
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push(new THREE.Vector3(0, cy + Math.cos(a) * ry, Math.sin(a) * rz)); }
  return pts;
}
function caseLathe(R, H, bezel) {
  // yumaloq korpus profili (markazdan tashqariga, pastdan yuqoriga)
  const p = [], b = H * .5;
  p.push(new THREE.Vector2(0, -b)); p.push(new THREE.Vector2(R * .78, -b)); p.push(new THREE.Vector2(R * .93, -b + H * .12));
  for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI; p.push(new THREE.Vector2(R * .93 + Math.cos(a) * R * .07, Math.sin(a) * b * .78)); }
  p.push(new THREE.Vector2(R * .96, b * .86)); p.push(new THREE.Vector2(R - bezel, b)); p.push(new THREE.Vector2(R - bezel - .6, b));
  return new THREE.LatheGeometry(p, 96);
}

// ---------------------------------------------------------------- qism yorlig'i
function part(obj, label, explode, anchor) { obj.userData.part = { label, explode, anchor: anchor || new THREE.Vector3() }; return obj; }

// ---------------------------------------------------------------- soat (yumaloq yoki oval)
function buildWatch(spec, v) {
  const root = new THREE.Group(), R = spec.R, H = spec.H, sx = spec.oval ? .82 : 1;
  const caseM = metal(v.case, spec.caseRough ?? .3);
  // korpus
  const caseG = new THREE.Group();
  const body = new THREE.Mesh(caseLathe(R, H, 1.2), caseM); body.scale.set(sx, 1, 1); caseG.add(body);
  // quloqchalar
  [-1, 1].forEach(sz => [-1, 1].forEach(sxx => {
    const lug = new THREE.Mesh(new RoundedBoxGeometry(2.6, H * .55, 8, 3, .8), caseM);
    lug.position.set(sxx * (R * sx * .62), -H * .12, sz * (R * (spec.oval ? 1.0 : .92) + 1.5)); lug.rotation.x = sz * .25; caseG.add(lug);
  }));
  if (spec.crown) { const cr = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 2.6, 32), caseM); cr.rotation.z = Math.PI / 2; cr.position.set(R * sx + .9, 0, 0); caseG.add(cr); }
  root.add(part(caseG, spec.caseLabel, 0, new THREE.Vector3(R * sx, 0, 0)));
  // siferblat va qo'llar
  const dialG = new THREE.Group();
  const dialTex = dialTexture(v.dial.kind, v.dial.base, v.dial.accent, v.dial.opts || {});
  const dial = new THREE.Mesh(new THREE.CircleGeometry(R - 2.4, 96), new THREE.MeshPhysicalMaterial({ map: dialTex, roughness: v.dial.kind === 'hidden' ? .2 : .45, metalness: v.dial.kind === 'sunray' ? .5 : .05, clearcoat: v.dial.kind === 'pearl' || v.dial.kind === 'stone' ? .8 : .2, iridescence: v.dial.kind === 'pearl' ? .6 : 0 }));
  dial.rotation.x = -Math.PI / 2; dial.scale.set(sx, 1, 1); dial.position.y = H * .5 - 1.6; dialG.add(dial);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(R - 2.6, 64), glowMat(glowTexture(spec.glowKind, spec.glowColor)));
  glow.rotation.x = -Math.PI / 2; glow.scale.set(sx, 1, 1); glow.position.y = H * .5 - 1.4; glow.userData.glow = true; glow.renderOrder = 3; dialG.add(glow);
  if (spec.hands) {
    const hm = metal(v.hands || '#d8c08a', .25, false);
    const mk = (L, W, ang, y) => { const g = new THREE.Group(); const h = new THREE.Mesh(new RoundedBoxGeometry(W, .5, L, 2, .2), hm); h.position.z = -L / 2 + 1.5; g.add(h); g.rotation.y = -ang; g.position.y = y; return g; };
    const now = { h: 10, m: 9 };
    dialG.add(mk(R * .5, 1.6, (now.h + now.m / 60) / 12 * Math.PI * 2, H * .5 - 1.1));
    dialG.add(mk(R * .78, 1.1, now.m / 60 * Math.PI * 2, H * .5 - .7));
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.2, 24), hm); pin.position.y = H * .5 - .8; dialG.add(pin);
  }
  root.add(part(dialG, spec.dialLabel, 22, new THREE.Vector3(0, H * .5, -R * .4)));
  // oyna
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(R - 1.3, R - 1.3, 1.2, 96), spec.hiddenScreen ? new THREE.MeshPhysicalMaterial({ color: '#0a0d14', roughness: .04, metalness: 0, transparent: true, opacity: .9, clearcoat: 1, depthWrite: false }) : glassMat());
  glass.scale.set(sx, 1, 1); glass.renderOrder = 2; glass.position.y = H * .5 - .2; root.add(part(glass, 'Safir kristall oyna', 34, new THREE.Vector3(0, H * .5, R * .5)));
  // ichki qismlar (ochilganda ko'rinadi)
  const inner = (geo, mat, y, label, ex, anchor) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.scale.x = sx; m.visible = false; m.userData.inner = true; root.add(part(m, label, ex, anchor)); return m; };
  const pcb = inner(new THREE.CylinderGeometry(R - 3.5, R - 3.5, 1, 64), new THREE.MeshStandardMaterial({ color: '#0d4a33', roughness: .6 }), -.5, 'Asosiy plata: protsessor, LTE va GPS', -16, new THREE.Vector3(R - 4, 0, 0));
  const chipM = new THREE.MeshStandardMaterial({ color: '#15171b', roughness: .4, metalness: .3 });
  [[0, 0, 7, 7], [6, 4, 4, 3], [-6, 3, 4, 5], [-2, -7, 6, 3], [5, -5, 3, 3]].forEach(([x, z, w, d]) => { const c = new THREE.Mesh(new THREE.BoxGeometry(w, 1.2, d), chipM); c.position.set(x * sx, .9, z); pcb.add(c); });
  inner(new THREE.TorusGeometry(R - 1.8, .35, 8, 96), metal('#c47a3c', .3, false), .6, 'LTE va GPS antennasi', -8, new THREE.Vector3(-(R - 2), 0, 0)).rotation.x = Math.PI / 2;
  inner(new THREE.CylinderGeometry(R - 5, R - 5, 3, 64), metal('#b9bcc2', .35), -2.2, 'Batareya: 14 kungacha', -26, new THREE.Vector3(R - 5, 0, 0));
  const coil = new THREE.Group(); coil.position.y = -3.5; coil.visible = false; coil.userData.inner = true;
  for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(4 + i * 1.6, .45, 8, 64), metal('#c8733a', .3, false)); t.rotation.x = Math.PI / 2; coil.add(t); }
  root.add(part(coil, 'Simsiz zaryad g\'altagi', -34, new THREE.Vector3(-(R - 6), 0, 0)));
  // orqa qopqoq va sensor
  const backG = new THREE.Group();
  const back = new THREE.Mesh(new THREE.CylinderGeometry(R * .8, R * .86, 1.4, 64), metal(v.case, .4)); back.scale.x = sx; backG.add(back);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(R * .5, 48, 16, 0, Math.PI * 2, 0, Math.PI * .3), darkGlass()); dome.rotation.x = Math.PI; dome.position.y = R * .5 * Math.cos(Math.PI * .3) - .5; backG.add(dome);
  const ledM = new THREE.MeshBasicMaterial({ color: '#40ff8a', toneMapped: false });
  const dr = R * .5, dcy = dr * Math.cos(Math.PI * .3) - .5;
  [[-2.4, 0], [2.4, 0], [0, 2.4], [0, -2.4]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.SphereGeometry(.75, 16, 8), ledM); l.position.set(x, dcy - Math.sqrt(dr * dr - x * x - z * z) + .25, z); backG.add(l); });
  backG.position.y = -H * .5 - .4; root.add(part(backG, 'Sensorlar: puls, SpO2, harorat', -44, new THREE.Vector3(0, -2, R * .6)));
  // tasma
  const strapM = strapMat(spec.strap, v.strap);
  const Lz = R * (spec.oval ? 1.0 : .92) + 4, cy = -24, ry = 22, rz = Math.max(30, Lz + 6);
  const a0 = Math.asin(Math.min(.98, Lz / rz));
  [1, -1].forEach(s => {
    const pts = wristArc(cy, ry, rz, a0, Math.PI - .12, 40, new THREE.Vector3(0, -2, Lz - 2)).map(p => new THREE.Vector3(p.x, p.y, p.z * s));
    const geo = sweep(pts, spec.strapW, spec.strapT); const m = new THREE.Mesh(geo, strapM);
    const g = new THREE.Group(); g.add(m);
    if (s === 1) { const cl = new THREE.Mesh(new RoundedBoxGeometry(spec.strapW + 2, 2.2, 8, 3, .8), metal(v.case, .3)); cl.position.set(0, cy - ry - .6, rz * Math.sin(Math.PI - .12) - 4); g.add(cl); }
    g.userData.strapSide = s; root.add(part(g, s === 1 ? spec.strapLabel : '', 0, new THREE.Vector3(0, cy, rz * s)));
  });
  return root;
}

// ---------------------------------------------------------------- manjet (ochiq bilaguzuk)
function buildCuff(spec, v) {
  const root = new THREE.Group(), cy = -18, ry = 24, rz = 30;
  const shellM = metal(v.case, spec.caseRough ?? .3);
  const pts = wristArc(cy, ry, rz, -Math.PI * .82, Math.PI * .82, 120);
  const shell = new THREE.Mesh(sweep(pts, spec.W, spec.T), shellM);
  const g = new THREE.Group(); g.add(shell);
  [pts[0], pts[pts.length - 1]].forEach(p => { const e = new THREE.Mesh(new THREE.SphereGeometry(spec.T * .7, 24, 12), shellM); e.scale.set(spec.W / spec.T * .7, 1, 1); e.position.copy(p); g.add(e); });
  root.add(part(g, spec.caseLabel, 0, new THREE.Vector3(spec.W / 2, cy, rz)));
  const topY = cy + ry + spec.T / 2;
  if (spec.window) {
    const win = new THREE.Mesh(new RoundedBoxGeometry(spec.W * .62, .8, 16, 3, .3), darkGlass()); win.position.y = topY + .2;
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(spec.W * .5, 14), glowMat(glowTexture('pulse', spec.glowColor))); gl.rotation.x = -Math.PI / 2; gl.rotation.z = Math.PI / 2; gl.position.y = topY + .65; gl.userData.glow = true;
    const wg = new THREE.Group(); wg.add(win, gl); root.add(part(wg, 'Kichik oyna: puls chizig\'i', 16, new THREE.Vector3(0, topY, 8)));
  } else {
    const lpts = wristArc(cy, ry + spec.T / 2 + .05, rz + spec.T / 2 + .05, -.55, .55, 40);
    const line = new THREE.Mesh(sweep(lpts, .9, .3), glowMat(glowTexture('line', spec.glowColor))); line.material.map = null; line.material.color = new THREE.Color(spec.glowColor); line.userData.glow = true;
    root.add(part(line, 'Nur chizig\'i: eslatma va qo\'ng\'iroq', 14, new THREE.Vector3(0, topY, 0)));
  }
  const inner = (obj, label, ex, anchor) => { obj.visible = false; obj.userData.inner = true; root.add(part(obj, label, ex, anchor)); return obj; };
  const fpts = wristArc(cy, ry - spec.T * .8, rz - spec.T * .8, -.9, .9, 40);
  inner(new THREE.Mesh(sweep(fpts, spec.W * .7, .5), new THREE.MeshStandardMaterial({ color: '#0d4a33', roughness: .6 })), 'Egiluvchan plata va antenna', -6, new THREE.Vector3(0, cy + Math.cos(.75) * (ry - spec.T), Math.sin(.75) * (rz - spec.T)));
  const bat = new THREE.Mesh(new RoundedBoxGeometry(spec.W * .6, 2.2, 18, 3, .6), metal('#b9bcc2', .35)); bat.position.y = topY - spec.T - 2; inner(bat, 'Egilgan batareya', -20, new THREE.Vector3(0, topY - 6, -8));
  const sens = new THREE.Group(); const d = new THREE.Mesh(new THREE.SphereGeometry(3.4, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), darkGlass()); d.rotation.x = Math.PI; sens.add(d);
  const led = new THREE.Mesh(new THREE.SphereGeometry(.6, 12, 8), new THREE.MeshBasicMaterial({ color: '#40ff8a', toneMapped: false })); led.position.y = -2.6; sens.add(led);
  sens.position.y = topY - spec.T - .4; root.add(part(sens, 'Sensor: puls, SpO2, harorat', -26, new THREE.Vector3(0, topY - 8, 0)));
  return root;
}

// ---------------------------------------------------------------- band (kapsula + silikon tasma)
function buildBand(spec, v) {
  const root = new THREE.Group();
  const cap = new THREE.Mesh(new THREE.CapsuleGeometry(6, 16, 12, 48), ceramic(v.case)); cap.rotation.x = Math.PI / 2; cap.scale.set(1.08, 1, .55);
  const cg = new THREE.Group(); cg.add(cap); root.add(part(cg, 'Keramika kapsula', 0, new THREE.Vector3(6, 0, 0)));
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), glowMat(glowTexture('dots', spec.glowColor))); gl.rotation.x = -Math.PI / 2; gl.position.y = 3.45; gl.userData.glow = true;
  const top = new THREE.Mesh(new THREE.CapsuleGeometry(5.2, 15, 8, 32), new THREE.MeshPhysicalMaterial({ color: v.case, roughness: .05, transmission: .25, clearcoat: 1, transparent: true })); top.rotation.x = Math.PI / 2; top.scale.set(1.0, 1, .12); top.position.y = 3.1;
  const tg = new THREE.Group(); tg.add(top, gl); root.add(part(tg, 'Oyna va nuqtali yorug\'lik', 16, new THREE.Vector3(0, 3.4, 8)));
  const strapM = strapMat('silicone', v.strap);
  [1, -1].forEach(s => { const pts = wristArc(-21, 19, 26, Math.asin(12 / 26), Math.PI, 40, new THREE.Vector3(0, -1, 11)).map(p => new THREE.Vector3(p.x, p.y, p.z * s));
    const m = new THREE.Mesh(sweep(pts, 14, 2.6), strapM); const g = new THREE.Group(); g.add(m); g.userData.strapSide = s; root.add(part(g, s === 1 ? 'Tibbiy silikon tasma' : '', 0, new THREE.Vector3(0, -21, 26 * s))); });
  const inner = (obj, y, label, ex, anchor) => { obj.position.y = y; obj.visible = false; obj.userData.inner = true; root.add(part(obj, label, ex, anchor)); };
  inner(new THREE.Mesh(new RoundedBoxGeometry(9, .8, 20, 2, .3), new THREE.MeshStandardMaterial({ color: '#0d4a33' })), .5, 'Plata: Bluetooth, sensorlar', -12, new THREE.Vector3(4.5, 0, 0));
  inner(new THREE.Mesh(new RoundedBoxGeometry(8, 1.8, 14, 2, .5), metal('#b9bcc2', .35)), -.8, 'Batareya', -20, new THREE.Vector3(4, 0, 0));
  const s = new THREE.Group(); const d = new THREE.Mesh(new THREE.SphereGeometry(3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), darkGlass()); d.rotation.x = Math.PI; s.add(d);
  inner(s, -3.2, 'Sensor: puls, SpO2', -30, new THREE.Vector3(0, -3, 0));
  return root;
}

export function build(spec, variant) {
  if (spec.type === 'cuff') return buildCuff(spec, variant);
  if (spec.type === 'band') return buildBand(spec, variant);
  return buildWatch(spec, variant);
}
