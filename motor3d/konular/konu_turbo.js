// KONU: Turbo neden yağ yakar? (oto video, seslendirmeli)
import {
  THREE, V, sm, seg, M, mats, xAxis, cyl, rbox, fadeable, setOpacity, textTexture, decal, screw, spring,
  P, part, placeParts, explodeAmt, angleFrom, makeCam, DIR0, frame, rig, obj, drawMeter, rod, arrow, makeFlow,
  drawChecklist, drawQuestion,
} from './engine3d.js';

// ---------- 1) ZAMAN (ses boşluk analizi)
const T = {
  badge: 1.2, slow: 3.6, explode: 4.6, turb: 4.9, comp: 6.8, shaft: 8.52, oil: 13.31, drain: 14.4, seal: 17.26, segman: 19.24, press: 20.6, leak: 22.61,
  c1: 24.32, c1b: 25.25, c1c: 27.4, c2: 30.25, c2b: 31.15, c2c: 35.28, c3: 36.62, c3b: 37.56, c3c: 40.43, c4: 41.49, c4b: 42.91, c4c: 45.43, c4d: 47.39,
  fix: 48.46, f1: 49.37, f2: 51.31, f3: 52.71, f4: 54.76, f5: 57.6, ask: 61.49, back: 61.7, fast: 63.8, next: 65.9, title: 66.4, end: 69.4,
};
const inW = (t, a, b) => seg(t, a, a + .4) * (1 - seg(t, b - .3, b));

// ---------- 2) MALZEMELER
const alu = M(0xc9ced6, { metalness: .75, roughness: .32 }), aluD = M(0x9aa1ab, { metalness: .7, roughness: .4 });
const iron = M(0x4a4d52, { metalness: .55, roughness: .6 }), ironHot = M(0x5a4038, { metalness: .5, roughness: .55, emissive: 0xff4010, emissiveIntensity: 0 });
const inconel = M(0x8a7f73, { metalness: .8, roughness: .35, emissive: 0xff5a20, emissiveIntensity: .0 });
const bronze = M(0xc58a3c, { metalness: .85, roughness: .3 }), sealM = M(0xd8dde4, { metalness: .9, roughness: .2, emissive: 0x5fe0b0, emissiveIntensity: 0 });
const oilM = M(0xe8b030, { emissive: 0xb07000, emissiveIntensity: .5, roughness: .3 }), coke = M(0x121010, { roughness: 1 });
const hoseM = M(0x1c1f24, { roughness: .85 }), pipeM = M(0xb8bec8, { metalness: .8, roughness: .3 });

// ---------- 3) PARÇALAR (mil x ekseninde; + kompresör, − türbin)
function volute(R, r, mat, side) {                 // salyangoz gövde yarısı (z>0 ya da z<0)
  const g = new THREE.Group();
  const tor = new THREE.Mesh(new THREE.TorusGeometry(R, r, 24, 64), mat); tor.rotation.y = Math.PI / 2; g.add(tor);
  const back = new THREE.Mesh(xAxis(new THREE.CylinderGeometry(R + r * .3, R + r * .3, r * 1.1, 64, 1, false)), mat); g.add(back);
  return g;
}
{ // kompresör gövdesi (alüminyum) + giriş borusu + çıkış ağzı + wastegate aktüatörü
  const g = new THREE.Group();
  const v = volute(.74, .3, alu); v.position.x = .05; g.add(v);
  const inl = cyl(.44, .4, 1.1, alu, 48, true); inl.material = alu.clone(); inl.material.side = THREE.DoubleSide; inl.position.x = .75; g.add(inl);
  const lip = cyl(.47, .47, .08, aluD); lip.position.x = 1.28; g.add(lip);
  const out = new THREE.Mesh(new THREE.CylinderGeometry(.26, .28, .9, 32), alu); out.position.set(-.05, .95, .55); g.add(out);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .07, 32), aluD); ring.position.set(-.05, 1.38, .55); g.add(ring);
  for (let i = 0; i < 6; i++) { const b = screw(.035); const a = i / 6 * 6.283; b.position.set(-.33, Math.cos(a) * .95, Math.sin(a) * .95); b.rotation.y = -Math.PI / 2; g.add(b); }
  // wastegate kutusu
  const can = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .2, 32).rotateX(Math.PI / 2), M(0x2c3038, { metalness: .5, roughness: .4 })); can.position.set(.2, -.55, .95); g.add(can);
  const br = rbox(.08, .5, .06, .02, aluD); br.position.set(.2, -.3, .85); g.add(br);
  fadeable(g); part('chousing', g, V(1.0, 0, 0));
}
{ // türbin gövdesi (dökme demir, ısınır) + çıkış + giriş flanşı
  const g = new THREE.Group();
  const v = volute(.74, .32, ironHot); v.position.x = -.05; g.add(v);
  const out = cyl(.36, .42, 1.2, ironHot, 48, true); out.material = ironHot; out.position.x = -.8; g.add(out);
  const fl = rbox(.25, .14, 1.0, .03, iron); fl.position.set(-1.4, 0, 0); g.add(fl);
  const inl = rbox(.7, .5, .55, .08, ironHot); inl.position.set(-.05, -.95, 0); g.add(inl);
  const ifl = rbox(.85, .08, .7, .02, iron); ifl.position.set(-.05, -1.22, 0); g.add(ifl);
  for (const z of [-.25, .25]) for (const x of [-.35, .25]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .14, 12), steelBolt()); b.position.set(x, -1.24, z); g.add(b); }
  fadeable(g); part('thousing', g, V(-1.0, 0, 0));
}
function steelBolt() { return M(0x9aa1ab, { metalness: .85, roughness: .3 }); }
{ // merkez gövde (CHRA): torna profili + soğutma kanatları + yağ giriş/dönüş flanşları
  const g = new THREE.Group();
  const prof = [[.2, -.56], [.46, -.55], [.5, -.45], [.42, -.35], [.42, .3], [.48, .4], [.48, .55], [.2, .56]];
  const lg = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 64); xAxis(lg);
  g.add(new THREE.Mesh(lg, M(0x6b6f76, { metalness: .6, roughness: .45, side: THREE.DoubleSide })));
  for (let i = 0; i < 5; i++) { const f = cyl(.47, .47, .03, M(0x5d6168, { metalness: .6, roughness: .45 }), 48); f.position.x = -.25 + i * .12; g.add(f); }
  const top = rbox(.28, .16, .28, .04, M(0x6b6f76, { metalness: .6 })); top.position.set(0, .47, 0); g.add(top);
  const bot = rbox(.4, .12, .4, .04, M(0x6b6f76, { metalness: .6 })); bot.position.set(0, -.47, 0); g.add(bot);
  const tx = textTexture(256, 64, null, [['OIL IN', 40, '#e39a35', 128, 46, 'center']]);
  const d = decal(.26, .065, tx); d.position.set(0, .48, .142); g.add(d);
  fadeable(g); part('chra', g, V(0, 0, 0));
}
{ // dönen grup: mil + kompresör çarkı + türbin çarkı
  const g = new THREE.Group();
  g.add(cyl(.065, .065, 2.3, M(0xd8dde4, { metalness: .9, roughness: .2 }), 24));
  const wheel = (dir, n, mat, R) => {
    const w = new THREE.Group();
    const hub = new THREE.Mesh(xAxis(new THREE.ConeGeometry(R * .55, .42, 32)), mat); hub.rotation.z = dir > 0 ? 0 : Math.PI; w.add(hub);
    const back = cyl(R * .72, R * .72, .05, mat, 48); back.position.x = -dir * .2; w.add(back);
    for (let i = 0; i < n; i++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(.4, R * .85, .025, 6, 4, 1), mat);
      const pa = bl.geometry.attributes.position;
      for (let k = 0; k < pa.count; k++) { const x = pa.getX(k), y = pa.getY(k); pa.setZ(k, pa.getZ(k) + .12 * (x / .4) * (y / (R * .85) + .5) * dir); pa.setY(k, y * (1 - (x * dir + .2) * .7)); }
      bl.geometry.computeVertexNormals();
      const a = i / n * 6.283; bl.position.set(0, Math.cos(a) * R * .45, Math.sin(a) * R * .45); bl.rotation.x = -a; w.add(bl);
    }
    const nut = cyl(.06, .06, .08, M(0xd8dde4, { metalness: .9 }), 6); nut.position.x = dir * .24; w.add(nut);
    return w;
  };
  const cw = wheel(1, 12, alu, .5); cw.position.x = 1.0; g.add(cw);
  const tw = wheel(-1, 11, inconel, .52); tw.position.x = -1.0; g.add(tw);
  part('rotor', g, V(0, 0, 0));
}
{ // yataklar, eksenel yatak, segmanlar
  for (const x of [-.22, .22]) { const b = new THREE.Mesh(new THREE.TorusGeometry(.1, .05, 12, 32).rotateY(Math.PI / 2), bronze); part('brg' + (x < 0 ? 'T' : 'C'), b, V(x, 0, 0)); }
  const th = cyl(.2, .2, .05, bronze, 32); part('thrust', th, V(.4, 0, 0));
  for (const [n, x] of [['sealT', -.53], ['sealC', .53]]) { const s = new THREE.Mesh(new THREE.TorusGeometry(.085, .018, 10, 40).rotateY(Math.PI / 2), sealM); part(n, s, V(x, 0, 0)); }
}
{ // yağ giriş borusu (motordan), dönüş borusu (kartere), karter, karter havalandırma hortumu, hava filtresi
  const inPts = [V(0, .55, 0), V(0, 1.1, 0), V(-.4, 1.6, 0), V(-1.6, 1.8, 0)];
  part('oilIn', new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(inPts), 40, .045, 10), pipeM), V(0, 0, 0));
  const pan = new THREE.Group();
  const box = rbox(3.0, .7, 1.6, .1, M(0x2b2f36, { metalness: .5, roughness: .5, transparent: true, opacity: .55 })); pan.add(box);
  const lvl = new THREE.Mesh(new THREE.BoxGeometry(2.9, .02, 1.5), oilM); lvl.position.y = -.05; pan.add(lvl);
  const ttx = textTexture(512, 80, null, [['KARTER', 60, '#e8f2ee', 256, 62, 'center']]); const dd = decal(.9, .14, ttx); dd.position.set(-.6, .1, .81); pan.add(dd);
  pan.userData = { lvl, box };
  part('pan', pan, V(0, -2.95, 0));
  const pcv = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(1.2, -2.6, 0), V(1.4, -1.6, .3), V(2.2, -.9, .5), V(2.3, -.42, .2)]), 48, .06, 10), hoseM);
  part('pcv', pcv, V(0, 0, 0));
  const filt = new THREE.Group();
  const fb = rbox(1.1, .9, .9, .08, M(0x2c3038, { roughness: .6, transparent: true, opacity: .45 })); filt.add(fb);
  const el = new THREE.Group(); for (let i = 0; i < 14; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(.04, .74, .7), M(0xe8e0c8, { roughness: .9 })); p.position.x = -.4 + i * .062; p.rotation.y = (i % 2 ? .3 : -.3); el.add(p); }
  filt.add(el); filt.userData = { el };
  const hose = cyl(.4, .4, .5, hoseM, 32); hose.position.x = -.75; filt.add(hose);
  for (let i = 0; i < 5; i++) { const r = cyl(.42, .42, .04, M(0x111316), 32); r.position.x = -.95 + i * .1; filt.add(r); }
  part('filter', filt, V(3.35, 0, 0));
}
const drainMesh = new THREE.Mesh(new THREE.BufferGeometry(), pipeM); obj.add(drainMesh);
const drainPath = pinch => [V(0, -.55, 0), V(0, -1.2, 0), V(.08 + .1 * pinch, -1.75, 0), V(0, -2.3, 0), V(0, -2.62, 0)];
// akışlar
const airF = makeFlow(40, M(0x8fd0ff, { emissive: 0x3a7ab0, emissiveIntensity: .6 }), [.08, .03, .03], obj);
const exF = makeFlow(40, M(0xff8a3a, { emissive: 0xff5010, emissiveIntensity: 1.2 }), [.08, .035, .035], obj);
const oilF = makeFlow(36, oilM, [.045, .045, .045], obj);
const leakF = makeFlow(26, oilM, [.04, .04, .04], obj);
const smokeF = makeFlow(26, M(0x7d95c8, { transparent: true, opacity: .45, emissive: 0x405880, emissiveIntensity: .4 }), [.18, .18, .18], obj);
const blowF = makeFlow(24, M(0x9aa0a8, { transparent: true, opacity: .6 }), [.07, .07, .07], obj);
const cokes = []; for (let i = 0; i < 22; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(.035 + (i % 3) * .012, 8, 6), coke); obj.add(c); cokes.push(c); }
const pArrows = [-1, 1].map(s => { const a = arrow(.25, .025, M(0x5fe0b0, { emissive: 0x30b080, emissiveIntensity: .8 })); a.rotation.z = s > 0 ? Math.PI / 2 : -Math.PI / 2; obj.add(a); return a; });
const pinchA = arrow(.35, .03, M(0xff5a4a, { emissive: 0xff3020, emissiveIntensity: .8 })); obj.add(pinchA);

// ---------- 4) PATLATMA, HIZ, KAMERA, ETİKET
const EXP = { chousing: V(1.1, 0, 0), thousing: V(-1.1, 0, 0), filter: V(1.4, 0, 0) };
const ORDER = ['thousing', 'chousing', 'filter'];
const stop = t => seg(t, T.c4b + .2, T.c4b + 1.6) * (1 - seg(t, T.fix - .2, T.fix + .3));
const wS = t => (t < T.slow ? 30 : t < T.slow + .6 ? 30 - 28.5 * sm((t - T.slow) / .6) : t < T.fast - .5 ? 1.5 : t < T.fast ? 1.5 + 28.5 * sm((t - T.fast + .5) / .5) : 30) * (1 - stop(t));
const aS = angleFrom(wS);
const camAt = makeCam([
  [0, [.2, -.8, 0], 11.0, DIR0], [T.slow, [.2, -.7, 0], 9.6, DIR0], [T.explode + .9, [.2, -.6, 0], 11.5, DIR0],
  [T.turb + .5, [-1.4, 0, 0], 4.4, DIR0], [T.comp - .3, [-1.2, 0, 0], 4.4, DIR0], [T.comp + .4, [1.05, 0, 0], 3.6, DIR0], [T.shaft - .4, [1.0, 0, 0], 3.6, DIR0],
  [T.shaft + .5, [0, 0, 0], 3.6, DIR0], [T.oil - .3, [0, 0, 0], 3.3, DIR0], [T.oil + .5, [0, -1.0, 0], 7.0, DIR0], [T.seal - .3, [0, -1.0, 0], 6.8, DIR0],
  [T.seal + .4, [-.45, 0, 0], 3.1, DIR0], [T.press - .2, [-.35, 0, 0], 3.1, DIR0], [T.press + .4, [0, 0, 0], 3.6, DIR0], [T.c1 - .2, [0, 0, 0], 3.8, DIR0],
  [T.c1 + .4, [0, -1.4, 0], 5.2, DIR0], [T.c2 - .2, [0, -1.5, 0], 5.4, DIR0], [T.c2 + .4, [.3, -2.3, 0], 5.6, DIR0], [T.c3 - .2, [.5, -2.1, 0], 5.8, DIR0],
  [T.c3 + .4, [3.5, 0, 0], 7.8, DIR0], [T.c4 - .2, [3.3, 0, 0], 7.4, DIR0], [T.c4 + .4, [-.4, 0, 0], 4.4, DIR0], [T.fix - .2, [-.3, 0, 0], 4.0, DIR0],
  [T.fix + .6, [.4, -.9, 0], 12.0, DIR0], [T.ask - .2, [.4, -.9, 0], 11.0, DIR0], [T.back + .8, [.2, -1.2, 0], 12.5, DIR0], [T.end, [.2, -1.0, 0], 10.8, DIR0],
]);
const LAB = [
  ['TÜRBİN (EGZOZ)', () => P.rotor.localToWorld(V(-1.0, .45, 0)), T.turb, T.comp - .1, -60, -330],
  ['KOMPRESÖR (HAVA)', () => P.rotor.localToWorld(V(1.0, .48, 0)), T.comp, T.shaft - .3, -300, -330],
  ['MİL', () => P.rotor.localToWorld(V(.0, .07, 0)), T.shaft + .3, T.oil - .3, -360, -300],
  ['YATAKLAR · YAĞ FİLMİ', () => P.brgC.localToWorld(V(0, .14, 0)), T.shaft + 2.0, T.oil - .3, 60, -330],
  ['YAĞ GİRİŞİ', () => P.oilIn.localToWorld(V(0, 1.0, 0)), T.oil + .2, T.seal - .3, 80, -260],
  ['DÖNÜŞ (YERÇEKİMİ)', () => V(0, -1.6, 0).applyMatrix4(obj.matrixWorld), T.drain, T.seal - .3, 120, 0],
  ['METAL SEGMAN', () => P.sealT.localToWorld(V(0, .1, 0)), T.segman, T.c1 - .3, -380, -280],
  ['BASINÇ FARKI', () => P.sealT.localToWorld(V(-.1, -.1, 0)), T.press, T.c1 - .3, -300, 260],
  ['EZİLEN DÖNÜŞ BORUSU', () => V(.15, -1.75, 0).applyMatrix4(obj.matrixWorld), T.c1b, T.c2 - .3, 80, -120],
  ['KARTER HAVALANDIRMA', () => P.pcv.localToWorld(V(1.4, -1.6, .3)), T.c2b + .4, T.c3 - .3, 80, -260],
  ['KİRLİ HAVA FİLTRESİ', () => P.filter.localToWorld(V(0, .45, 0)), T.c3b, T.c4 - .3, -380, -300],
  ['VAKUM', () => P.rotor.localToWorld(V(1.0, -.3, .3)), T.c3c - .5, T.c4 - .3, -300, 240],
  ['SICAK GÖVDE', () => P.thousing.localToWorld(V(0, .6, .3)), T.c4b + .6, T.fix - .3, -120, -330],
  ['KOKLAŞAN YAĞ', () => P.brgT.localToWorld(V(0, -.1, 0)), T.c4c, T.fix - .3, 60, 260],
];
const O = {
  badge: ['ÇOK HIZLI. ZAMANI YAVAŞLATIYORUZ...', T.badge, T.explode + .4],
  slow: [T.slow + .4, T.fast - .3, 'YAVAŞ ÇEKİM ×1000'], fast: '100.000+ DEVİR/DK',
  title: ['TURBO', 'NEDEN YAĞ YAKAR?', T.title],
  extra: (c, t) => {
    const m = (a, b) => seg(t, a, a + .3) * (1 - seg(t, b - .3, b));
    if (t > T.press && t < T.c1) { drawMeter(c, 640, 200, 'GÖVDE', 40, 100, '', '#e39a35', m(T.press, T.c1)); drawMeter(c, 640, 310, 'GAZ TARAFI', 70 - 40 * seg(t, T.leak, T.leak + .6), 100, '', '#62d6a0', m(T.press, T.c1)); }
    if (t > T.c1b && t < T.c2) drawMeter(c, 640, 200, 'DÖNÜŞ AKIŞI', 100 - 85 * seg(t, T.c1b, T.c1b + 1.2), 100, '%', '#ff6a5a', m(T.c1b, T.c2));
    if (t > T.c2b && t < T.c3) drawMeter(c, 640, 200, 'KARTER BASINCI', 15 + 80 * seg(t, T.c2b + .4, T.c2b + 2), 100, '%', '#ff6a5a', m(T.c2b, T.c3));
    if (t > T.c3b && t < T.c4) drawMeter(c, 640, 200, 'KOMPRESÖR ARKASI', 50 - 45 * seg(t, T.c3b + .5, T.c3c), 100, '', '#ff6a5a', m(T.c3b, T.c4));
    if (t > T.c4b && t < T.fix) drawMeter(c, 640, 200, 'YAĞ AKIŞI', 100 * (1 - seg(t, T.c4b + .1, T.c4b + .8)), 100, '%', '#ff6a5a', m(T.c4b, T.fix));
    drawChecklist(c, t, 'NE YAPMALI?', [['HAVA FİLTRESİNİ ZAMANINDA DEĞİŞTİR', T.f1], ['YAĞI FAZLA DOLDURMA', T.f2], ['KARTER HAVALANDIRMASINI KONTROL ET', T.f3], ['SERT SÜRÜŞTEN SONRA 1 DK RÖLANTİ', T.f4], ['TURBOYU DEĞİŞTİRMEDEN SEBEBİ BUL', T.f5]], 1060, T.ask - .2);
    drawQuestion(c, t, T.ask, ['TURBOLU ARABAN', 'YAĞ EKSİLTİYOR MU?'], ['A) EVET, EKSİLTİYOR', 'B) HAYIR, SORUNSUZ', 'C) TURBOLU DEĞİL'], ['COMMON RAIL ENJEKTÖR', T.next], T.title - .3);
  },
};

// ---------- 5) KARE
const vol = (cx, R, a, y0 = 0) => V(cx, Math.cos(a) * R + y0, Math.sin(a) * R);
function update(t) {
  placeParts(t, T, EXP, ORDER);
  const ex = explodeAmt('thousing', t, T, ORDER);
  setOpacity(P.chousing, 1 - .72 * ex); setOpacity(P.thousing, 1 - .72 * ex);
  const cut = seg(t, T.shaft, T.shaft + .5) * (1 - seg(t, T.back, T.back + .5));
  setOpacity(P.chra, 1 - .78 * cut);
  P.chousing.visible = P.thousing.visible = true; P.chra.visible = true;
  const as = aS(t); P.rotor.rotation.x = as;
  // ısı: türbin parlar; sıcak kapatmada gövde kızarır
  const hot = .25 + .35 * (t < T.slow || t > T.fast ? 1 : 0) + .9 * seg(t, T.c4b, T.c4b + 1.5) * (1 - seg(t, T.fix, T.fix + .8));
  ironHot.emissiveIntensity = hot * .5; inconel.emissiveIntensity = hot * .35;
  // segman vurgusu
  sealM.emissiveIntensity = 1.6 * inW(t, T.segman, T.c1) * (.6 + .4 * Math.sin(t * 6));
  // dönüş borusu ezilmesi
  const pinch = inW(t, T.c1b, T.c2);
  drainMesh.geometry.dispose(); drainMesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(drainPath(pinch)), 48, .07, 12);
  drainMesh.scale.set(1, 1, 1 - .65 * pinch * 0);
  pinchA.visible = pinch > .02; pinchA.position.set(.55, -1.75, 0); pinchA.rotation.z = Math.PI / 2; pinchA.scale.setScalar(.01 + pinch);
  // filtre kirlenir
  P.filter.userData.el.children.forEach((p, i) => p.material.color.setHex(inW(t, T.c3, T.c4 + 6) > .5 ? 0x3a3428 : 0xe8e0c8));
  // basınç okları (segman bölümünde içe bakar)
  const pa = inW(t, T.press, T.c1);
  pArrows.forEach((a, i) => { a.visible = pa > .02; const s = i ? 1 : -1; a.position.set(s * .9, .2, .1); a.scale.setScalar(.01 + pa); });
  // karter
  P.pan.userData.lvl.position.y = -.05 + .12 * inW(t, T.f2 - .2, T.f3);
  // akışlar
  const run = (t < T.c4b + .6 || t > T.fix) ? 1 : 1 - seg(t, T.c4b + .2, T.c4b + .9);
  const sp = (t < T.slow || t > T.fast) ? 1.4 : .35;
  const vac = inW(t, T.c3b, T.c4);
  const exd = ex > .5;
  if (exd) {
    airF(t, (i, u) => { const a0 = i * 2.4; if (u < .5) { const k = u / .5, r = .08 + .15 * ((i * .37) % 1); return V(2.0 - .9 * k, Math.cos(a0) * r, Math.sin(a0) * r); } const k = (u - .5) / .5, r = .25 + .8 * k; return V(1.0 - .1 * k, Math.cos(a0 + k * 2) * r, Math.sin(a0 + k * 2) * r); }, sp * .6, Math.round(40 * run * (1 - .7 * vac)));
    exF(t, (i, u) => { const a0 = i * 2.4; if (u < .5) { const k = u / .5, r = 1.0 - .75 * k; return V(-1.0, Math.cos(a0 - k * 2) * r, Math.sin(a0 - k * 2) * r); } const k = (u - .5) / .5, r = .1 + .15 * ((i * .37) % 1); return V(-1.15 - .9 * k, Math.cos(a0) * r, Math.sin(a0) * r); }, sp * .6, Math.round(40 * run));
  } else {
  airF(t, (i, u) => { const r = .1 + .22 * ((i * .37) % 1), a0 = i * 2.4; if (u < .55) { const k = u / .55; return V(3.6 - 2.5 * k, Math.cos(a0) * r, Math.sin(a0) * r); } const k = (u - .55) / .45; return k < .7 ? vol(1.05, .74, a0 + k * 5) : V(.95, .4 + (k - .7) * 3, .55); }, sp * .6, Math.round(40 * run * (1 - .7 * vac)));
  exF(t, (i, u) => { const a0 = i * 2.4; if (u < .2) return V(-1.05, -1.25 + u * 2, 0); if (u < .6) { const k = (u - .2) / .4; return vol(-1.05, .74, -Math.PI / 2 + k * 5.5); } const k = (u - .6) / .4, r = .1 + .2 * ((i * .37) % 1); return V(-1.2 - 1.6 * k, Math.cos(a0) * r, Math.sin(a0) * r); }, sp * .6, Math.round(40 * run));
  }
  const drainCurve = new THREE.CatmullRomCurve3(drainPath(pinch));
  const inCurve = new THREE.CatmullRomCurve3([V(-1.6, 1.8, 0), V(-.4, 1.6, 0), V(0, 1.1, 0), V(0, .55, 0)]);
  const block = .85 * pinch + .8 * inW(t, T.c2b, T.c3) + seg(t, T.c4d - .6, T.c4d) * (1 - seg(t, T.fix, T.fix + .5));
  oilF(t, (i, u) => { if (u < .35) return inCurve.getPointAt(u / .35); if (u < .55) { const k = (u - .35) / .2; return V((i % 2 ? .22 : -.22) * k, .45 - .4 * k, ((i * .3) % .2) - .1); } return drainCurve.getPointAt(Math.min(1, (u - .55) / .45 * (1 - .9 * block) )); }, .22, Math.round(36 * Math.min(run, 1)) * (t > T.oil - .3 || t < T.explode ? 1 : 0));
  // kaçak yağ: sebeplerde segmanlardan dışarı (1, 2: iki uç; 3: kompresör tarafı)
  const lk = Math.max(inW(t, T.leak, T.c1) * .6, seg(t, T.c1c - .3, T.c1c + .3) * (1 - seg(t, T.c2 - .3, T.c2)), seg(t, T.c2c - .6, T.c2c) * (1 - seg(t, T.c3 - .3, T.c3)), seg(t, T.c3c - .4, T.c3c) * (1 - seg(t, T.c4 - .3, T.c4)));
  const onlyC = t > T.c3 && t < T.c4;
  leakF(t, (i, u) => { const s = onlyC ? 1 : (i % 2 ? 1 : -1), a0 = i * 2.4; return V(s * (.55 + .5 * u), Math.cos(a0) * (.1 + .35 * u), Math.sin(a0) * (.1 + .35 * u)); }, .5, Math.round(26 * lk));
  // mavi duman: kancada ve kaçaklarda egzozdan
  const sm_ = Math.max(t < T.explode ? 1 : 0, lk * (onlyC ? 0 : 1), t > T.c3c && t < T.c4 ? 1 : 0);
  smokeF(t, (i, u) => V(-2.4 - 1.6 * u, .1 * Math.sin(i) + .35 * u * Math.sin(i * 2.3), .1 * Math.cos(i) + .35 * u * Math.cos(i * 1.7)), .35, Math.round(26 * sm_));
  // blow-by gazı: karterden dönüş borusuna doğru yükselir
  const bb = inW(t, T.c2b, T.c3);
  blowF(t, (i, u) => { const k = u; return V(-1.0 + 2.0 * ((i * .41) % 1), -3.1 + .5 * k, -.5 + ((i * .29) % 1)).lerp(drainCurve.getPointAt(1 - .5 * k), k > .5 ? (k - .5) * 2 : 0); }, .4, Math.round(24 * bb));
  // koklaşma: yatak çevresinde kara birikinti büyür
  const ck = seg(t, T.c4c - .3, T.c4d) * (1 - seg(t, T.fix + .2, T.fix + .8));
  cokes.forEach((c, i) => { c.visible = ck > .02 && i / cokes.length < ck; const a = i * 2.4, x = (i % 3 - 1) * .25; c.position.set(x, Math.cos(a) * .17, Math.sin(a) * .17); if (i > 15) c.position.set((i - 18) * .04, -.48 - (i - 16) * .03, 0); });
  obj.position.y = 0;
}

window.DURATION = T.end;
window.renderAt = t => frame(t, update, camAt, LAB, O, -140 * seg(t, T.title, T.title + .8));
window.READY = true;
window.spriteHide = () => { obj.children.forEach(c => { if (c.isMesh && c.geometry.type === 'BoxGeometry') c.visible = false; }); P.pan.visible = P.filter.visible = P.pcv.visible = false; drainMesh.visible = false; };
