// İçini Gör 3D motoru: "parçalara ayrılan nesne" formatı (three.js, 1080x1920)
// Konu dosyası bu modülü içe aktarır, parçaları kurar ve window.renderAt = t => frame(t, ...) tanımlar.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export { THREE, RoundedBoxGeometry };

export const W = 1080, H = 1920;
export const FONT = '"DejaVu Sans Mono", monospace';
export const GREEN = '#5fe0b0', BADGE = '#62d6a0', INK = '#e8f2ee';

// ---------- sahne
export const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
export const glc = renderer.domElement;
export const out = document.getElementById('out');
export const ctx = out.getContext('2d');
export const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1311);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;
export const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 200);
{
  const key = new THREE.DirectionalLight(0xfff4e6, 2.2); key.position.set(5, 8, 7); scene.add(key);
  const rim = new THREE.DirectionalLight(0x7fe0c0, 1.1); rim.position.set(-5, 3, -6); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0x9fb8c8, 0x101614, 0.5));
}
// rig: nesnenin tamamı (çapraz kompozisyon için z ekseninde döndür)
export const rig = new THREE.Group(); scene.add(rig);
export const obj = new THREE.Group(); rig.add(obj);

// ---------- yardımcılar
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export const seg = (t, a, b) => sm((t - a) / (b - a));
export const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .5, metalness: .2 }, o));
export const mats = {
  body: M(0x56627a, { roughness: .55 }), bodyD: M(0x3b4456, { roughness: .6 }), grip: M(0x1d2127, { roughness: .9 }),
  steel: M(0xc9ced6, { metalness: .85, roughness: .28 }), steelD: M(0x7d8594, { metalness: .8, roughness: .35 }),
  copper: M(0xd0813f, { metalness: .8, roughness: .3 }), brass: M(0xd8b45a, { metalness: .7, roughness: .3 }),
  orange: M(0xe39a35, { roughness: .45 }), red: M(0xb5443c, { roughness: .5 }), blue: M(0x3f5ea8, { roughness: .5 }),
  dark: M(0x2a2f38, { roughness: .6 }), rubber: M(0x16191d, { roughness: .9 }),
  led: M(0x46e08a, { emissive: 0x46e08a, emissiveIntensity: 0 }),
  spark: M(0x9fe8ff, { emissive: 0x9fe8ff, emissiveIntensity: 2 }),
  wireR: M(0xd2453d, { roughness: .5 }), wireB: M(0x222428, { roughness: .5 }), chip: M(0xd9a86a, { roughness: .9 }),
};
export function xAxis(geo) { geo.rotateZ(-Math.PI / 2); return geo; }            // y ekseni -> x ekseni
export function cyl(r1, r2, len, mat, segs = 48, open = false) {               // x ekseninde silindir (r1 arka, r2 ön)
  return new THREE.Mesh(xAxis(new THREE.CylinderGeometry(r2, r1, len, segs, 1, open)), mat);
}
export function rbox(w, h, d, r, mat) { return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat); }
export function gearGeo(Z, m, depth, internal = false, outerR = 0) {          // x ekseninde dişli (iç dişli: internal=true)
  const rp = m * Z / 2, rt = internal ? rp - m : rp + m, rr = internal ? rp + 1.25 * m : rp - 1.25 * m;
  const pts = [];
  for (let i = 0; i < Z; i++) {
    const a = i / Z * Math.PI * 2, s = Math.PI * 2 / Z;
    [[0, rr], [.18, rr], [.3, rt], [.55, rt], [.67, rr], [1, rr]].forEach(([f, r]) => pts.push(new THREE.Vector2(Math.cos(a + f * s) * r, Math.sin(a + f * s) * r)));
  }
  let shape;
  if (internal) { shape = new THREE.Shape(); shape.absarc(0, 0, outerR, 0, Math.PI * 2, false); shape.holes.push(new THREE.Path(pts.reverse())); }
  else shape = new THREE.Shape(pts);
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: .008, bevelSize: .006, bevelSegments: 1, curveSegments: 48 });
  g.translate(0, 0, -depth / 2); g.rotateY(Math.PI / 2); g.computeVertexNormals(); return g;
}
export function twisted(len, w, th, turns, mat) {                               // burgulu şerit (matkap ucu, vida)
  const g = new THREE.BoxGeometry(len, w, th, 80, 1, 1), pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), a = (x / len + .5) * turns * Math.PI * 2; pa.setY(i, y * Math.cos(a) - z * Math.sin(a)); pa.setZ(i, y * Math.sin(a) + z * Math.cos(a)); }
  g.computeVertexNormals(); return new THREE.Mesh(g, mat);
}
export function fadeable(group) {                                               // saydamlaşabilir malzemeler
  group.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; } });
  return group;
}
export function setOpacity(group, a) { group.traverse(o => { if (o.isMesh) o.material.opacity = a; }); group.visible = a > .01; }
export function tube(pts, r) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, r, 8, false); }
// yazı dokusu: satırlar [[metin, px, renk, x, y], ...]
export function textTexture(w, h, bg, lines) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
  if (bg) { c.fillStyle = bg; c.fillRect(0, 0, w, h); }
  for (const [s, px, col, x, y, al] of lines) { c.font = `bold ${px}px ${FONT}`; c.fillStyle = col; c.textAlign = al || 'left'; c.fillText(s, x, y); }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
export function decal(w, h, tex, opts = {}) {             // yüzeye yapışan yazı/şekil düzlemi
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial(Object.assign({ map: tex, transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2 }, opts)));
}
export function spring(r, len, turns, wire, mat) {       // x ekseninde helezon yay
  const pts = []; for (let i = 0; i <= turns * 16; i++) { const a = i / 16 * Math.PI * 2; pts.push(new THREE.Vector3(-len / 2 + len * i / (turns * 16), Math.cos(a) * r, Math.sin(a) * r)); }
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 24, wire, 6, false), mat);
}
export function screw(r = .035, mat) {                    // yüzeyde yıldız başlı vida (z ekseni dışa bakar)
  const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .02, 16), mat || M(0x1b1e23, { metalness: .6, roughness: .4 }));
  h.rotation.x = Math.PI / 2; g.add(h);
  for (const a of [0, Math.PI / 2]) { const s = new THREE.Mesh(new THREE.BoxGeometry(r * 1.3, r * .25, .012), M(0x050607)); s.rotation.z = a; s.position.z = .011; g.add(s); }
  return g;
}
// iki nokta arasında çubuk (bağlantı kolu, piston kolu, hatve çubuğu): r.set(a, b)
export function rod(r, mat, segs = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, segs), mat);
  m.set = (a, b) => { const d = b.clone().sub(a), L = d.length(); m.position.copy(a).add(b).multiplyScalar(.5); m.scale.set(1, Math.max(L, 1e-4), 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
  return m;
}
// yay ok (tork, dönüş yönü): xz düzleminde r yarıçaplı, arc radyan
export function arcArrow(r, arc, th, mat) {
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.TorusGeometry(r, th, 8, 64, arc), mat); t.rotation.x = Math.PI / 2; g.add(t);
  const c = new THREE.Mesh(new THREE.ConeGeometry(th * 2.6, th * 6, 16), mat);
  c.position.set(Math.cos(arc) * r, 0, -Math.sin(arc) * r); c.rotation.set(0, arc, Math.PI / 2 * 0); c.rotateX(Math.PI / 2); c.rotateZ(Math.PI); g.add(c);
  return g;
}
// düz ok: +y yönünde, uzunluk L
export function arrow(L, th, mat) {
  const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.CylinderGeometry(th, th, L, 12), mat); s.position.y = L / 2; g.add(s);
  const c = new THREE.Mesh(new THREE.ConeGeometry(th * 2.6, th * 6, 16), mat); c.position.y = L + th * 3; g.add(c); return g;
}
// akış parçacıkları (hava, sıvı, gaz): fn(i, u) -> Vector3, u 0..1 ilerleme; update(t, speed, visibleCount)
export function makeFlow(n, mat, size, parent = rig) {               // size: [x,y,z] kutu ya da sayı (küre yarıçapı)
  const geo = typeof size === 'number' ? new THREE.SphereGeometry(size, 10, 8) : new THREE.BoxGeometry(size[0], size[1], size[2]);
  const L = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, mat); parent.add(m); L.push(m); }
  return (t, fn, speed, count = n) => L.forEach((m, i) => { m.visible = i < count; if (m.visible) { const u = ((t * speed + i * .6180339) % 1 + 1) % 1; m.position.copy(fn(i, u)); } });
}
// fırçalanmış metal (kesit yüzeyi) ve döküm pürüzü (bumpMap)
export function brushedTexture(base = '#b9bfc8') {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = base; c.fillRect(0, 0, 256, 256);
  let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 900; i++) { const y = r() * 256, x = r() * 256, l = 20 + r() * 90, a = (r() * .25).toFixed(2); c.strokeStyle = r() > .5 ? `rgba(255,255,255,${a})` : `rgba(40,44,50,${a})`; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y + l * .35); c.stroke(); }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx;
}
export function noiseTexture(size = 256, scale = 1) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const c = cv.getContext('2d'); const im = c.createImageData(size, size);
  let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < size * size; i++) { const v = 110 + r() * 120; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
  c.putImageData(im, 0, 0); c.filter = 'blur(1px)'; c.drawImage(cv, 0, 0);
  const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(scale, scale); return tx;
}
// kesit gövde: bölümler [y0, y1, dışR, delikR, malzeme, (hex)] -> {back, front} grupları; kesit yüzü z=0'da fırçalanmış metal
export function sectionShell(secs, capMat) {
  const back = new THREE.Group(), front = new THREE.Group();
  for (const [y0, y1, R, r, mat, hex] of secs) {
    const h = y1 - y0, seg = hex ? 6 : 48, yc = (y0 + y1) / 2;
    const ob = new THREE.Mesh(new THREE.CylinderGeometry(R, R, h, seg, 1, true, Math.PI / 2, Math.PI), mat); ob.position.y = yc; back.add(ob);
    const ib = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 32, 1, true, Math.PI / 2, Math.PI), M(0x3a3e44, { metalness: .6, roughness: .5, side: THREE.BackSide })); ib.position.y = yc; back.add(ib);
    for (const sx of [-1, 1]) { const cp = new THREE.Mesh(new THREE.PlaneGeometry(R - r, h), capMat); cp.position.set(sx * (r + R) / 2, yc, 0.001); back.add(cp); }
    const of = new THREE.Mesh(new THREE.CylinderGeometry(R, R, h, seg, 1, false, -Math.PI / 2, Math.PI), mat.clone()); of.position.y = yc; front.add(of);
  }
  return { back, front };
}
export function woodTexture() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#b98852'; c.fillRect(0, 0, 256, 256);
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(110,70,35,${.15 + r() * .3})`; c.lineWidth = 1 + r() * 3; c.beginPath(); const y = r() * 256; c.moveTo(0, y); c.bezierCurveTo(80, y + 10 * r(), 170, y - 10 * r(), 256, y + 5); c.stroke(); }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}

// ---------- parçalar ve patlatma
export const P = {};
export function part(name, o, base, parent = obj) {
  const g = new THREE.Group(); g.add(o); g.position.copy(base);
  g.userData = Object.assign({}, o.userData, { base: base.clone() }); parent.add(g); P[name] = g; return g;
}
// EXP: parça -> patlama ofseti; ORDER: ayrılma sırası. T.explode / T.back zamanları.
export function explodeAmt(name, t, T, ORDER, stepOut = .07, stepIn = .09) {
  const i = Math.max(0, ORDER.indexOf(name));
  const a = seg(t, T.explode + i * stepOut, T.explode + .7 + i * stepOut);
  const j = ORDER.length - 1 - i;
  const b = seg(t, T.back + j * stepIn, T.back + .45 + j * stepIn);
  return a * (1 - b);
}
export function placeParts(t, T, EXP, ORDER) {
  for (const k in P) {
    const e = EXP[k] ? explodeAmt(k, t, T, ORDER) : 0;
    P[k].position.copy(P[k].userData.base).addScaledVector(EXP[k] || V(0, 0, 0), e);
  }
}
// açısal hız fonksiyonundan açı (integral)
export function angleFrom(wfun, maxT = 120) {
  const A = []; let a = 0; for (let i = 0; i <= maxT * 240; i++) { A.push(a); a += wfun(i / 240) / 240; }
  return t => A[Math.min(A.length - 1, Math.max(0, Math.round(t * 240)))];
}

// ---------- kamera: [t, hedef(obj yerel), mesafe, yön, 'L'(yön obj yerel)]
export const DIR0 = [.32, .38, 1];
export function makeCam(CAM) {
  const dirOf = k => { const d = V(...k[3]).normalize(); if (k[4] === 'L') d.applyQuaternion(rig.quaternion); return d; };
  return (t, offY = 0) => {
    let i = 0; while (i < CAM.length - 2 && t > CAM[i + 1][0]) i++;
    const k0 = CAM[i], k1 = CAM[i + 1], u = sm((t - k0[0]) / (k1[0] - k0[0]));
    const l = k0[1].map((v, k) => v + (k1[1][k] - v) * u), dist = k0[2] + (k1[2] - k0[2]) * u;
    rig.updateMatrixWorld(true);
    const tg = rig.localToWorld(V(l[0], l[1], l[2]));
    const dir = dirOf(k0).lerp(dirOf(k1), u).normalize().applyAxisAngle(V(0, 1, 0), Math.sin(t * .35) * .1);
    camera.position.copy(tg).addScaledVector(dir, dist); camera.lookAt(tg);
    camera.setViewOffset(W, H, 0, offY, W, H);
  };
}

// ---------- yıldızlar
export const stars = (() => {
  const g = new THREE.BufferGeometry(); const a = [];
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 900; i++) { const th = r() * 6.283, ph = Math.acos(2 * r() - 1), rr = 14 + r() * 20; a.push(rr * Math.sin(ph) * Math.cos(th), rr * Math.cos(ph), rr * Math.sin(ph) * Math.sin(th)); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
  const st = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x6f8f84, size: .06 })); scene.add(st); return st;
})();

// ---------- talaş / parçacık: pencere [a,b] içinde, origin'den saçılır (obj yerel)
export function makeChips(n, mat = mats.chip, parent = rig) {
  const L = []; for (let i = 0; i < n; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.05, .02, .035), mat); parent.add(c); L.push(c); }
  return (t, windows, ox = 3.0) => L.forEach((c, i) => {
    let vis = false;
    for (const [a, b] of windows) {
      const ts = a + (i % 70) * .035 + Math.floor(i / 70) * .018; let tt = t - ts;
      if (tt > 0) tt = tt % 2.45;
      if (t > ts && t < b && tt < 1.1) {
        let r = Math.sin(i * 12.9898) * 43758.5453; r -= Math.floor(r);
        let r2 = Math.sin(i * 78.233) * 12543.123; r2 -= Math.floor(r2);
        const ang = r * 6.283, sp = 1.2 + 1.6 * r2;
        c.position.set(ox - tt * (.6 + r2), Math.cos(ang) * .1 + tt * sp * Math.cos(ang) * .8 - 2.4 * tt * tt, Math.sin(ang) * .1 + tt * sp * Math.sin(ang));
        c.rotation.set(tt * 9 + i, tt * 7, i); vis = true;
      }
    }
    c.visible = vis;
  });
}

// ---------- etiket: [metin, anchor()->Vector3 dünya, t0, t1, dx, dy]
export function drawLabel(text, a, t, t0, t1, dx, dy) {
  if (t < t0 || t > t1 + .25) return;
  const fade = t > t1 ? 1 - (t - t1) / .25 : 1;
  const p = a.clone().project(camera); const ax = (p.x + 1) / 2 * W, ay = (1 - p.y) / 2 * H;
  const n = Math.min(text.length, Math.floor((t - t0) * 28));
  ctx.globalAlpha = fade; ctx.font = `bold 34px ${FONT}`;
  const tw = ctx.measureText(text).width;
  let bx = Math.max(30, Math.min(W - tw - 60, ax + dx)), by = Math.max(170, Math.min(H - 260, ay + dy));
  const lp = sm((t - t0) / .35), ex = bx + (bx > ax ? 0 : tw + 28), ey = by + 26;
  ctx.strokeStyle = GREEN; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + (ax - ex) * lp, ey + (ay - ey) * lp); ctx.stroke();
  ctx.fillStyle = GREEN; ctx.fillRect(ax - 7, ay - 7, 14, 14);
  if (n >= 1) {
    ctx.fillStyle = 'rgba(8,16,14,.92)'; ctx.fillRect(bx, by, tw + 28, 52);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(bx, by, tw + 28, 52);
    ctx.fillStyle = INK; ctx.fillText(text.slice(0, n), bx + 14, by + 38);
  }
  ctx.globalAlpha = 1;
}
// ---------- kaplama: vinyet, köşe çerçevesi, rozet, yavaş çekim, başlık, @hesap
// O: {badge:[metin,t0,t1], slow:[t0,t1,metin], fast:metin, title:[satır1,satır2,t0], subtitle:[metin,t0,t1]}
export function overlay(t, O) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(220,235,230,.55)'; ctx.lineWidth = 4;
  for (const [x, y, sx, sy] of [[40, 130, 1, 1], [W - 40, 130, -1, 1], [40, H - 200, 1, -1], [W - 40, H - 200, -1, -1]]) {
    ctx.beginPath(); ctx.moveTo(x, y + sy * 60); ctx.lineTo(x, y); ctx.lineTo(x + sx * 60, y); ctx.stroke();
  }
  if (O.badge && t > O.badge[1] && t < O.badge[2]) {
    const [msg, a, b] = O.badge; const n = Math.min(msg.length, Math.floor((t - a) * 30));
    ctx.font = `bold 30px ${FONT}`; const tw = ctx.measureText(msg).width;
    ctx.globalAlpha = t > b - .3 ? (b - t) / .3 : 1;
    ctx.fillStyle = BADGE; ctx.fillRect(60, 60, tw + 30, 48);
    ctx.fillStyle = '#07120e'; ctx.fillText(msg.slice(0, n) + (n < msg.length && Math.floor(t * 6) % 2 ? '_' : ''), 75, 95);
    ctx.globalAlpha = 1;
  }
  ctx.font = `bold 28px ${FONT}`; ctx.fillStyle = 'rgba(232,242,238,.85)';
  if (O.slow && t > O.slow[0] && t < O.slow[1]) {
    ctx.fillText(O.slow[2], 64, H - 150); ctx.fillStyle = BADGE; ctx.fillRect(64, H - 135, 260 * ((t * .7) % 1), 6);
  } else if (O.fast) ctx.fillText(O.fast, 64, H - 150);
  if (O.subtitle && t > O.subtitle[1] && t < O.subtitle[2]) {               // isteğe bağlı alt yazı / bilgi satırı
    ctx.font = `bold 36px ${FONT}`; const s = O.subtitle[0]; const w = ctx.measureText(s).width;
    ctx.fillStyle = 'rgba(8,16,14,.88)'; ctx.fillRect(W / 2 - w / 2 - 24, H - 330, w + 48, 64);
    ctx.fillStyle = INK; ctx.fillText(s, W / 2 - w / 2, H - 286);
  }
  if (O.title && t > O.title[2]) {
    const a = sm((t - O.title[2]) / .4); ctx.globalAlpha = a;
    ctx.font = `bold 64px ${FONT}`; const w1 = ctx.measureText(O.title[0]).width;
    ctx.fillStyle = 'rgba(8,16,14,.88)'; ctx.fillRect(W / 2 - w1 / 2 - 30, 190, w1 + 60, 150);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(W / 2 - w1 / 2 - 30, 190, w1 + 60, 150);
    ctx.fillStyle = INK; ctx.fillText(O.title[0], W / 2 - w1 / 2, 262);
    ctx.font = `bold 34px ${FONT}`; const w2 = ctx.measureText(O.title[1]).width;
    ctx.fillStyle = BADGE; ctx.fillText(O.title[1], W / 2 - w2 / 2, 314);
    ctx.globalAlpha = 1;
  }
  if (O.extra) O.extra(ctx, t);
  ctx.font = `bold 24px ${FONT}`; ctx.fillStyle = 'rgba(232,242,238,.45)'; ctx.fillText('@icinigor8bit', W - 270, H - 150);
}
// ---------- sayısal gösterge (O.extra içinden): etiket + çubuk + değer
export function drawMeter(c, x, y, label, v, max, unit = '', col = BADGE, alpha = 1) {
  c.globalAlpha = alpha; c.font = `bold 28px ${FONT}`;
  c.fillStyle = 'rgba(8,16,14,.9)'; c.fillRect(x, y, 330, 92); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, y, 330, 92);
  c.fillStyle = INK; c.fillText(label, x + 14, y + 34);
  const val = `${Math.round(v)}${unit}`; const w = c.measureText(val).width; c.fillStyle = col; c.fillText(val, x + 316 - w, y + 34);
  c.fillStyle = 'rgba(232,242,238,.15)'; c.fillRect(x + 14, y + 54, 302, 18);
  c.fillStyle = col; c.fillRect(x + 14, y + 54, 302 * Math.max(0, Math.min(1, v / max)), 18);
  c.globalAlpha = 1;
}
// ---------- kontrol listesi (O.extra içinden): items [[metin, t0], ...], sırayla kayarak gelir, ✓ ile
export function drawChecklist(c, t, title, items, y = 260, t1 = 1e9) {
  if (t < items[0][1] - .3 || t > t1 + .3) return;
  const a = t > t1 ? 1 - (t - t1) / .3 : 1; c.globalAlpha = a;
  c.font = `bold 34px ${FONT}`; c.fillStyle = BADGE; c.fillRect(56, y - 50, c.measureText(title).width + 30, 52);
  c.fillStyle = '#07120e'; c.fillText(title, 71, y - 12);
  items.forEach(([s, t0], i) => {
    if (t < t0) return; const p = sm((t - t0) / .3), yy = y + 20 + i * 70;
    c.font = `bold 30px ${FONT}`; const w = c.measureText(s).width;
    const x = 56 - (1 - p) * 500;
    c.fillStyle = 'rgba(8,16,14,.92)'; c.fillRect(x, yy, w + 84, 56); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x, yy, w + 84, 56);
    const bad = s.startsWith('✗ '), txt = bad ? s.slice(2) : s;   // '✗ ' ile başlayan madde: kırmızı çarpı (yapma!)
    c.fillStyle = bad ? '#ff6a5a' : BADGE; c.fillText(bad ? '✗' : '✓', x + 16, yy + 39); c.fillStyle = bad ? '#ffb0a8' : INK; c.fillText(txt, x + 60, yy + 39);
  });
  c.globalAlpha = 1;
}
// ---------- soru kartı: başlık satırları + A/B/C + 'CEVABINI YORUMA YAZ ↓' + sıradaki
export function drawQuestion(c, t, t0, lines, opts, next, t1 = 1e9) {
  if (t < t0 || t > t1 + .3) return;
  const a = sm((t - t0) / .35) * (t > t1 ? 1 - (t - t1) / .3 : 1); c.globalAlpha = a;
  const x = 60, y = 180, w = W - 120, h = 170 + 92 * opts.length + 70;
  c.fillStyle = 'rgba(8,16,14,.94)'; c.fillRect(x, y, w, h); c.strokeStyle = BADGE; c.lineWidth = 4; c.strokeRect(x, y, w, h);
  c.font = `bold 32px ${FONT}`; c.fillStyle = '#e39a35'; c.fillText('SIRA SENDE:', x + 30, y + 52);
  c.font = `bold 44px ${FONT}`; c.fillStyle = INK; lines.forEach((s, i) => c.fillText(s, x + 30, y + 108 + i * 54));
  opts.forEach((s, i) => { const tt = t0 + .5 + i * .35; if (t < tt) return; const yy = y + 100 + lines.length * 54 + i * 92;
    c.fillStyle = 'rgba(20,48,60,.95)'; c.fillRect(x + 30, yy, w - 60, 72); c.strokeStyle = '#2a7f8a'; c.lineWidth = 2; c.strokeRect(x + 30, yy, w - 60, 72);
    c.font = `bold 34px ${FONT}`; c.fillStyle = INK; c.fillText(s, x + 54, yy + 48); });
  if (t > t0 + 1.8 && Math.floor(t * 3) % 2 === 0) { c.font = `bold 32px ${FONT}`; c.fillStyle = '#f0b040'; c.fillText('CEVABINI YORUMA YAZ ↓', x + 30, y + h - 26); }
  if (next && t > next[1]) { c.font = `bold 30px ${FONT}`; const s = 'SIRADAKİ: ' + next[0]; const ww = c.measureText(s).width; c.fillStyle = 'rgba(8,16,14,.94)'; c.fillRect(x, y + h + 24, ww + 40, 58); c.fillStyle = '#62d6a0'; c.fillText(s, x + 20, y + h + 64); }
  c.globalAlpha = 1;
}
// ---------- kare: güncelle -> kamera -> render -> etiket -> kaplama
export function frame(t, update, camAt, LAB, O, offY = 0) {
  update(t);
  stars.rotation.y = t * .01;
  camAt(t, offY);
  renderer.render(scene, camera);
  ctx.drawImage(glc, 0, 0);
  for (const [s, a, t0, t1, dx, dy] of LAB) if (t >= t0 && t <= t1 + .25) drawLabel(s, a(), t, t0, t1, dx, dy);
  overlay(t, O);
}
// ---------- bölüm başlığı (O.extra içinden): turuncu numara kutusu + başlık, soldan kayar
export function drawSection(c, t, num, text, t0, t1, y = 150) {
  if (t < t0 || t > t1 + .3) return;
  const p = sm((t - t0) / .35), a = t > t1 ? 1 - (t - t1) / .3 : 1; c.globalAlpha = a;
  c.font = `bold 40px ${FONT}`; const w = c.measureText(text).width, x = 56 - (1 - p) * 600;
  c.fillStyle = '#e39a35'; c.fillRect(x, y, 64, 64); c.fillStyle = '#07120e'; c.fillText(String(num), x + 20, y + 47);
  c.fillStyle = 'rgba(8,16,14,.92)'; c.fillRect(x + 64, y, w + 40, 64); c.strokeStyle = '#e39a35'; c.lineWidth = 3; c.strokeRect(x, y, w + 104, 64);
  c.fillStyle = INK; c.fillText(text.slice(0, Math.floor((t - t0) * 30)), x + 84, y + 46);
  c.globalAlpha = 1;
}

// ---------- GERÇEKÇİLİK PAKETİ (26 Aralık 2026)
// stüdyo ışığı: yumuşak gölgeli ana ışık + sıcak dolgu + soğuk kenar + daha güçlü ortam yansıması
export function studioLights({ shadows = true, box = 9, env = .85, center = [0, 0, 0] } = {}) {
  scene.environmentIntensity = env; renderer.toneMappingExposure = 1.1;
  const key = new THREE.DirectionalLight(0xfff1df, 2.4); key.position.set(center[0] + 6, center[1] + 10, center[2] + 8); key.target.position.set(...center); scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xffc89a, .55); fill.position.set(-8, 2, 6); scene.add(fill);
  const back = new THREE.DirectionalLight(0x9fd8ff, 1.0); back.position.set(-3, 6, -9); scene.add(back);
  if (shadows) {
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .02;
    Object.assign(key.shadow.camera, { left: -box, right: box, top: box, bottom: -box, near: 1, far: 40 }); key.shadow.radius = 3;
  }
  return key;
}
export function enableShadows(root = rig) {      // modeli kurduktan sonra çağır (saydam ve parlayan parçalar gölge atmaz)
  root.traverse(o => { if (o.isMesh) { const tr = o.material.transparent || (o.material.emissiveIntensity > .8); o.castShadow = !tr; o.receiveShadow = true; } });
}
// helisel dişli: gearGeo + eksen boyunca burulma (Prius dişlileri helisel)
export function helicalGear(Z, m, depth, helix = .35, internal = false, outerR = 0) {
  const g = gearGeo(Z, m, depth, internal, outerR), pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), a = x / depth * helix; pa.setY(i, y * Math.cos(a) - z * Math.sin(a)); pa.setZ(i, y * Math.sin(a) + z * Math.cos(a)); }
  g.computeVertexNormals(); return g;
}
// dişli kavrama fazı: güneş/planet ve planet/çember dişlerini birbirine girmeden yerleştirir (gearGeo diş merkezi = adımın .425'i)
export const meshPhase = {
  planet: (theta, Zs, Zp, psiS = 0) => { const f = (((theta - psiS) / (2 * Math.PI / Zs)) % 1 + 1) % 1; return theta + Math.PI - (1.35 - f) * 2 * Math.PI / Zp; },
  ring: (theta, Zp, Zr, psiP) => { const g = (((theta - psiP) / (2 * Math.PI / Zp)) % 1 + 1) % 1, fr = (g + .5) % 1; return theta - fr * 2 * Math.PI / Zr; },
  pair: (theta, Za, Zb, psiA) => { const f = (((theta - psiA) / (2 * Math.PI / Za)) % 1 + 1) % 1; return theta + Math.PI - (1.35 - f) * 2 * Math.PI / Zb; },
};
// enerji kablosu: kılıflı kablo + içinde akan ışık darbeleri (yön ve hız ayarlanır). Kablonun içinden aktığı belli olsun diye
// dış kılıf yarı saydam, iç damar parlayan şerit dokusu taşır.
function stripeTex(col) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 8; const c = cv.getContext('2d');
  const gr = c.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.35, col); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(.65, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = '#000'; c.fillRect(0, 0, 256, 8); c.fillStyle = gr; c.fillRect(0, 0, 256, 8);
  const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function energyCable(curve, r, { color = 0xff7a1a, glow = '#ffd27a', seg = 120, pulses = 6, parent = obj } = {}) {
  const len = curve.getLength();
  const core = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r * .55, 10, false), new THREE.MeshStandardMaterial({ color: 0x2a1406, emissive: 0xffffff, emissiveMap: stripeTex(glow), emissiveIntensity: 0, roughness: .6 }));
  core.material.emissiveMap.repeat.set(Math.max(1, Math.round(len / .9 * pulses / 6)), 1);
  const sheath = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 14, false), new THREE.MeshPhysicalMaterial({ color, roughness: .45, metalness: 0, clearcoat: .4, transparent: true, opacity: .55, depthWrite: false }));
  const g = new THREE.Group(); g.add(core, sheath); parent.add(g);
  // set(t, yön(+1/-1/0), hız, parlaklık)
  g.userData.set = (t, dir = 1, speed = .6, k = 1) => { const m = core.material; m.emissiveIntensity = dir === 0 ? 0 : 1.6 * k; m.emissiveMap.offset.x = -t * speed * dir; sheath.material.opacity = .55 + .2 * (dir !== 0 ? k : 0); };
  g.userData.curve = curve; g.userData.r = r; return g;
}
// kablo/hortum çakışma denetimi: eğriler arası en yakın mesafe < r1+r2+pay ise konsola yazar (önizlemede bak)
export function clashCheck(list, gap = .02) {
  const S = list.map(([n, c, r]) => [n, c.getSpacedPoints(80), r]); const bad = [];
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
    let d = 1e9; for (const p of S[i][1]) for (const q of S[j][1]) d = Math.min(d, p.distanceTo(q));
    if (d < S[i][2] + S[j][2] + gap) bad.push(`${S[i][0]} ↔ ${S[j][0]}: ${d.toFixed(3)}`);
  }
  console.log(bad.length ? 'ÇAKIŞMA: ' + bad.join(' | ') : 'çakışma yok'); return bad;
}
// sıvı borusu: yarı saydam boru duvarı + içinde akan sıvı (parçacık + renkli çekirdek). Akışın borudan gittiği görünür.
// set(t, hız, yön(+1/-1/0), basınç 0..1) — basınç arttıkça sıvı sarıdan kırmızıya döner, çekirdek parlar
export function fluidPipe(curve, r, { n = 40, wall = 0xc9d2dc, lo = 0xe0a030, hi = 0xff3a20, parent = obj, opaque = false } = {}) {
  const g = new THREE.Group(); parent.add(g);
  const wallM = new THREE.MeshPhysicalMaterial({ color: wall, metalness: opaque ? .9 : .1, roughness: opaque ? .25 : .08, transmission: 0, transparent: !opaque, opacity: opaque ? 1 : .32, clearcoat: .8, depthWrite: opaque, side: THREE.DoubleSide });
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 96, r, 14, false), wallM));
  const coreM = new THREE.MeshStandardMaterial({ color: lo, emissive: lo, emissiveIntensity: .25, transparent: true, opacity: .55, roughness: .2, depthWrite: false });
  const core = new THREE.Mesh(new THREE.TubeGeometry(curve, 96, r * .62, 10, false), coreM); g.add(core);
  const pm = new THREE.MeshStandardMaterial({ color: 0xfff0c0, emissive: lo, emissiveIntensity: .8, roughness: .3 });
  const flow = makeFlow(n, pm, r * .34, g);
  const cLo = new THREE.Color(lo), cHi = new THREE.Color(hi), tmp = new THREE.Color();
  g.userData.set = (t, speed = .3, dir = 1, p = .3) => {
    tmp.copy(cLo).lerp(cHi, Math.min(1, p)); coreM.color.copy(tmp); coreM.emissive.copy(tmp); coreM.emissiveIntensity = .2 + .9 * p; pm.emissive.copy(tmp);
    flow(t, (i, u) => curve.getPointAt(dir >= 0 ? u : 1 - u).add(V(Math.sin(i * 2.1) * r * .25, Math.cos(i * 1.7) * r * .25, Math.sin(i * 3.3) * r * .25)), dir === 0 ? .0 : speed, dir === 0 ? Math.round(n * .5) : n);
  };
  g.userData.curve = curve; g.userData.r = r; return g;
}
// zaman grafiği (kaplama): [ad, renk, fonksiyon(t)->0..1] çizgileri, t0..t'ye kadar akan
export function drawGraph(c, t, x, y, w, h, t0, span, series, title, a = 1) {
  if (a < .01) return; c.globalAlpha = a;
  c.fillStyle = 'rgba(8,16,14,.92)'; c.fillRect(x, y, w, h); c.strokeStyle = '#e8f2ee'; c.lineWidth = 3; c.strokeRect(x, y, w, h);
  c.font = `bold 22px ${FONT}`; c.fillStyle = '#9fb3ad'; c.fillText(title, x + 14, y + 30);
  const px = x + 14, py = y + 44, pw = w - 28, ph = h - 92;
  c.fillStyle = 'rgba(232,242,238,.12)'; for (let i = 0; i <= 4; i++) c.fillRect(px, py + ph * i / 4, pw, 1);
  const t1 = Math.min(t, t0 + span), N = 160;
  series.forEach(([nm, col, f], si) => {
    c.strokeStyle = col; c.lineWidth = 3.5; c.beginPath();
    for (let i = 0; i <= N; i++) { const tt = t0 + (t1 - t0) * i / N, v = Math.max(0, Math.min(1, f(tt))); const X = px + pw * (tt - t0) / span, Y = py + ph * (1 - v); i ? c.lineTo(X, Y) : c.moveTo(X, Y); }
    c.stroke(); c.fillStyle = col; c.font = `bold 20px ${FONT}`; c.fillText(nm, px + si * (pw / series.length), y + h - 16);
  });
  c.globalAlpha = 1;
}

// ---------- inceleme çekimi: parçayı montajdan çıkarıp yüzünü kameraya çevirir (debriyaj diski, 30 Aralık)
// part: part() grubu, c: parçanın montajdaki merkezi (yerel), target: dışarıdaki merkez, k: 0..1, rotY: dönüş (eksen +x ise -1.25 ≈ yüz kameraya)
export function pullOut(part, c, target, k, rotY = -1.25) {
  const th = rotY * k; part.rotation.y = th;
  const rc = V(c.x * Math.cos(th) + c.z * Math.sin(th), c.y, -c.x * Math.sin(th) + c.z * Math.cos(th));
  part.position.add(c.clone().sub(rc)).add(target.clone().sub(c).multiplyScalar(k));
}
