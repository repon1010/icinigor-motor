// KONU: Helikopter rotoru nasıl döner? (seslendirmesiz kısa örnek)
import {
  THREE, V, sm, seg, M, mats, xAxis, cyl, rbox, gearGeo, fadeable, setOpacity, textTexture, decal, screw,
  P, part, placeParts, explodeAmt, angleFrom, makeCam, DIR0, frame, rig, obj, drawMeter, rod, arcArrow, arrow, makeFlow,
} from './engine3d.js';

// ---------- 1) ZAMAN
const T = { badge: .4, slow: 2.4, explode: 3.0, engine: 4.4, gbox: 7.0, swash: 9.6, coll: 10.6, cyc: 12.4, tail: 14.4, back: 16.6, fast: 18.0, end: 21.0 };

// ---------- 2) MALZEMELER
const paint = M(0x56627a, { roughness: .45, metalness: .25 }), paintD = M(0x3b4456, { roughness: .55 }), accent = M(0xe39a35, { roughness: .4 });
const glass = M(0x7fb8d6, { roughness: .05, metalness: .6, transparent: true, opacity: .38, side: THREE.DoubleSide });
const steel = mats.steel, steelD = mats.steelD, dark = M(0x1d2127, { roughness: .7 }), black = M(0x0c0e11, { roughness: .9 });
const hot = M(0xff7a2a, { emissive: 0xff5a10, emissiveIntensity: 1.6, roughness: .4 });

// ---------- 3) PARÇALAR
const MX = .25, HUBY = 2.62;                // rotor mili x ve göbek yüksekliği
function cabinHalf(side) {
  const g = new THREE.Group(), ph0 = side > 0 ? 0 : Math.PI;
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40, ph0, Math.PI), paint); body.scale.set(2.05, 1.0, .95); body.position.set(.35, .4, 0); g.add(body);
  const can = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32, ph0, Math.PI, 0, Math.PI * .62), glass); can.scale.set(1.25, .95, .88); can.position.set(1.15, .52, 0); can.rotation.z = -.55; g.add(can);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24, ph0, Math.PI, Math.PI * .55, Math.PI * .45), paintD); belly.scale.set(2.0, .98, .93); belly.position.set(.35, .4, 0); g.add(belly);
  // turuncu şerit, kapı çizgisi, pencere, tescil yazısı, vidalar (sadece görünen yan)
  if (side > 0) {
    const st = decal(2.6, .1, textTexture(512, 32, '#e39a35', [])); st.position.set(.1, .18, .935); g.add(st);
    const door = decal(.95, .85, textTexture(256, 256, null, [['', 10, '#000', 0, 0]])); door.position.set(.2, .5, .94);
    const dc = document.createElement('canvas'); dc.width = 256; dc.height = 256; const c = dc.getContext('2d'); c.strokeStyle = '#141820'; c.lineWidth = 6; c.beginPath(); c.roundRect(8, 8, 240, 240, 40); c.stroke();
    c.fillStyle = 'rgba(30,45,60,.85)'; c.beginPath(); c.roundRect(40, 30, 176, 100, 24); c.fill(); c.fillStyle = '#9aa3ad'; c.fillRect(190, 150, 30, 10);
    const tx = new THREE.CanvasTexture(dc); tx.colorSpace = THREE.SRGBColorSpace; door.material.map = tx; g.add(door);
    const reg = decal(.9, .2, textTexture(512, 112, null, [['TC-İGR', 92, '#e8f2ee', 256, 90, 'center']])); reg.position.set(-.95, .5, .78); reg.rotation.y = -.35; g.add(reg);
    for (const [x, y, z] of [[-.4, .95, .78], [.75, .95, .8], [-.55, -.1, .86], [.85, -.1, .86]]) { const s = screw(.03); s.position.set(x, y, z); g.add(s); }
  }
  fadeable(g); return g;
}
part('cabL', cabinHalf(-1), V(0, 0, 0)); part('cabR', cabinHalf(1), V(0, 0, 0));
// kuyruk, dikey kanat, yatay stabilize, kızaklar (sabit)
{
  const g = new THREE.Group();
  const boom = cyl(.11, .3, 3.2, paint, 40); boom.position.set(-3.0, .62, 0); g.add(boom);
  const bs = cyl(.112, .302, 3.2, accent, 40, true); bs.scale.set(1, .25, 1.02); bs.position.set(-3.0, .5, 0); g.add(bs);
  const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(.55, 0); fin.lineTo(.2, .95); fin.lineTo(-.1, .95); fin.lineTo(0, 0);
  const fg = new THREE.ExtrudeGeometry(fin, { depth: .06, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2 }); fg.translate(0, 0, -.03);
  const f = new THREE.Mesh(fg, paint); f.position.set(-4.75, .6, 0); g.add(f);
  const fl = new THREE.Mesh(fg, M(0x0e1013)); fl.scale.set(.25, .25, 1.2); fl.position.set(-4.62, 1.3, 0); g.add(fl);
  const stab = rbox(.4, .04, 1.3, .02, paint); stab.position.set(-4.0, .62, 0); g.add(stab);
  for (const z of [-.65, .65]) { const e = rbox(.25, .3, .03, .02, accent); e.position.set(-4.0, .7, z); g.add(e); }
  // kızaklar
  for (const z of [-.78, .78]) {
    const pts = [V(-1.35, -.92, z), V(1.2, -.92, z), V(1.6, -.82, z), V(1.78, -.6, z)];
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, .05, 10, false), steelD));
  }
  for (const x of [-.6, .85]) {
    const pts = [V(x, -.92, -.78), V(x, -.5, -.62), V(x, -.42, 0), V(x, -.5, .62), V(x, -.92, .78)];
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, .045, 10, false), steelD));
  }
  // çekiş anteni, ışıklar
  const bl = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 8), M(0xff3030, { emissive: 0xff2020, emissiveIntensity: 2 })); bl.position.set(-.3, -.6, 0); bl.name = 'beacon'; g.add(bl);
  part('frame', g, V(0, 0, 0));
}
// motor kaportası (kalkar)
{
  const g = new THREE.Group();
  const c = rbox(2.0, .6, .95, .2, paint); g.add(c);
  for (const z of [-.476, .476]) for (let i = 0; i < 7; i++) { const s = rbox(.05, .3, .015, .01, black); s.position.set(-.85 + i * .09, 0, z); g.add(s); }
  const ex = cyl(.13, .16, .4, M(0x2a2d31, { metalness: .6, roughness: .45 }), 24); ex.position.set(-1.1, .05, 0); g.add(ex);
  const top = rbox(.6, .05, .5, .02, accent); top.position.set(.2, .31, 0); g.add(top);
  fadeable(g); part('cowl', g, V(-.55, 1.38, 0));
}
// türbin motor: saydam gövde + dönen kompresör/türbin
{
  const casing = cyl(.29, .29, 1.25, M(0xb8bec8, { metalness: .8, roughness: .3, side: THREE.DoubleSide }), 40, true);
  const g = new THREE.Group(); g.add(casing);
  const inlet = cyl(.3, .34, .08, steelD); inlet.position.x = -.62; g.add(inlet);
  fadeable(g); part('engCase', g, V(-.8, 1.35, 0));
  const spin = new THREE.Group();
  const disc = (x, n, r, col) => { const d = new THREE.Group(); d.add(cyl(.08, .08, .06, steelD, 20)); for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.04, r, .05), col); const a = i / n * 6.283; b.position.set(0, Math.cos(a) * r / 2, Math.sin(a) * r / 2); b.rotation.x = -a; b.rotateY(.45); d.add(b); } d.position.x = x; return d; };
  spin.add(disc(-.5, 18, .5, steel), disc(-.38, 16, .44, steel), disc(.12, 14, .48, M(0xc9a24a, { metalness: .8, roughness: .3 })), disc(.25, 14, .5, M(0xc9a24a, { metalness: .8, roughness: .3 })));
  const sh = cyl(.04, .04, 1.4, steel, 16); sh.position.x = .2; spin.add(sh);
  part('engSpin', spin, V(-.8, 1.35, 0));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.2, .045, 12, 40), hot); ring.rotation.y = Math.PI / 2; part('burn', ring, V(-.92, 1.35, 0));
}
// ana dişli kutusu: kasa (saydamlaşır), konik giriş + taç dişli, planet kademesi
{
  const c = new THREE.Group(); c.add(rbox(.8, .62, .8, .1, M(0x2d3138, { roughness: .55, side: THREE.DoubleSide })));
  for (let i = 0; i < 5; i++) { const f = rbox(.82, .03, .04, .01, M(0x22252b)); f.position.set(0, -.22 + i * .1, .41); c.add(f); }
  fadeable(c); part('gcase', c, V(MX, 1.3, 0));
  const pin = new THREE.Mesh(gearGeo(11, .022, .12), steel); part('pinion', pin, V(-.08, 1.2, 0));
  const cg = gearGeo(33, .022, .07); cg.rotateZ(Math.PI / 2);
  part('crown', new THREE.Mesh(cg, M(0xc9a24a, { metalness: .8, roughness: .3 })), V(MX, 1.12, 0));
  const yz = g => { g.rotateZ(Math.PI / 2); return g; };
  part('psun', new THREE.Mesh(yz(gearGeo(12, .016, .1)), steel), V(MX, 1.45, 0));
  for (let i = 0; i < 3; i++) part('ppl' + i, new THREE.Mesh(yz(gearGeo(12, .016, .1)), M(0xd8b45a, { metalness: .7, roughness: .3 })), V(MX, 1.45, 0));
  part('pring', new THREE.Mesh(yz(gearGeo(36, .016, .11, true, .36)), M(0x7d8594, { metalness: .8, roughness: .35, side: THREE.DoubleSide })), V(MX, 1.45, 0));
  part('outShaft', cyl(.04, .04, .4, steel, 16), V(-.25, 1.2, 0));
}
// rotor mili, salınım plakası, servolar, göbek, kanatlar, hatve çubukları
{
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(.07, .08, 1.3, 24), steel); part('mast', mast, V(MX, 1.95, 0));
  const lower = new THREE.Group(); lower.add(new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .06, 40), M(0x2b2f36, { roughness: .5 })));
  for (let i = 0; i < 3; i++) { const e = rbox(.1, .05, .08, .02, M(0x2b2f36)); const a = i * 2.094; e.position.set(Math.cos(a) * .36, 0, Math.sin(a) * .36); e.rotation.y = -a; lower.add(e); }
  part('swLow', lower, V(MX, 2.0, 0));
  const upper = new THREE.Group(); upper.add(new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .05, 40), steel));
  for (let i = 0; i < 4; i++) { const e = rbox(.1, .04, .07, .02, steel); const a = i * Math.PI / 2; e.position.set(Math.cos(a) * .33, 0, Math.sin(a) * .33); e.rotation.y = -a; upper.add(e); }
  for (let i = 0; i < 16; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 6), steel); const a = i / 16 * 6.283; b.position.set(Math.cos(a) * .24, -.04, Math.sin(a) * .24); upper.add(b); }
  part('swUp', upper, V(MX, 2.07, 0));
  const hub = new THREE.Group();
  hub.add(new THREE.Mesh(new THREE.CylinderGeometry(.2, .22, .16, 32), steelD));
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.13, 24, 12, 0, 6.283, 0, Math.PI / 2), accent); cap.position.y = .08; hub.add(cap);
  const blades = [];
  for (let k = 0; k < 4; k++) {
    const arm = new THREE.Group(); arm.rotation.y = -k * Math.PI / 2;
    const grip = new THREE.Group(); grip.position.x = .2;
    const g1 = new THREE.Mesh(xAxis(new THREE.CylinderGeometry(.06, .07, .34, 20)), steel); g1.position.x = .17; grip.add(g1);
    const horn = rbox(.06, .04, .16, .01, steelD); horn.position.set(.1, -.06, .1); grip.add(horn);
    const bl = new THREE.Group();
    const blade = new THREE.Mesh(new THREE.BoxGeometry(2.65, .035, .25), paint); blade.position.x = 1.7; bl.add(blade);
    const lead = new THREE.Mesh(xAxis(new THREE.CylinderGeometry(.02, .02, 2.65, 8)), steel); lead.position.set(1.7, 0, -.125); bl.add(lead);
    const tip = rbox(.22, .04, .26, .015, black); tip.position.x = 3.05; bl.add(tip);
    const band = rbox(.16, .037, .252, .01, accent); band.position.x = 2.8; bl.add(band);
    grip.add(bl); arm.add(grip); hub.add(arm);
    blades.push(grip);
  }
  hub.userData = { blades };
  part('hub', hub, V(MX, HUBY, 0));
  const blur = new THREE.Mesh(new THREE.CircleGeometry(3.15, 64), M(0x9fb0c0, { transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  blur.rotation.x = -Math.PI / 2; part('blur', blur, V(MX, HUBY, 0));
}
const servos = [0, 1, 2].map(() => { const b = rod(.045, M(0x3a3f47, { metalness: .5, roughness: .4 })); const r = rod(.02, steel); obj.add(b); obj.add(r); return [b, r]; });
const links = [0, 1, 2, 3].map(() => { const l = rod(.018, M(0xd8b45a, { metalness: .8, roughness: .3 })); obj.add(l); return l; });
// kuyruk mili + kuyruk rotoru
{
  part('tshaft', cyl(.035, .035, 3.9, steel, 12), V(-2.55, 1.0, 0));
  for (let i = 0; i < 5; i++) { const h = rbox(.08, .08, .1, .02, M(0x2b2f36)); part('tbr' + i, h, V(-1.0 - i * .78, .96, 0)); }
  const tg = rbox(.22, .22, .22, .05, M(0x2d3138)); part('tbox', tg, V(-4.55, 1.0, 0));
  const tr = new THREE.Group();
  tr.add(new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .1, 16).rotateX(Math.PI / 2), steelD));
  for (let k = 0; k < 2; k++) { const b = rbox(.55, .1, .02, .01, paint); b.position.x = 0; b.geometry.translate(.3, 0, 0); b.rotation.z = k * Math.PI; tr.add(b); const t2 = rbox(.08, .1, .025, .01, accent); t2.position.set(k ? -.52 : .52, 0, 0); tr.add(t2); }
  part('trotor', tr, V(-4.6, 1.15, .2));
}
// ortam: iniş pisti, hava akışı, ok işaretleri
const pad = new THREE.Group(); rig.add(pad);
{
  const tx = textTexture(512, 512, '#20262c', [['H', 300, '#e8f2ee', 256, 360, 'center']]);
  const c = document.createElement('canvas');
  const d = new THREE.Mesh(new THREE.CircleGeometry(3.6, 64), M(0xffffff, { map: tx, roughness: .9 })); d.rotation.x = -Math.PI / 2; d.position.y = -.96; pad.add(d);
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.3, 3.45, 64), M(0xe39a35, { roughness: .6 })); ring.rotation.x = -Math.PI / 2; ring.position.y = -.955; pad.add(ring);
  fadeable(pad);
}
const flow = makeFlow(70, M(0xcfe6ef, { transparent: true, opacity: .55, emissive: 0x6f8f9c, emissiveIntensity: .4 }), [.02, .34, .02], obj);
const torq = arcArrow(1.5, 4.4, .045, M(0xff5a4a, { emissive: 0xff3020, emissiveIntensity: .6 })); torq.position.set(MX, .3, 0); obj.add(torq);
const thrust = arrow(.9, .04, M(0x5fe0b0, { emissive: 0x30b080, emissiveIntensity: .6 })); thrust.position.set(-4.6, 1.15, .3); thrust.rotation.x = Math.PI / 2; obj.add(thrust);

// ---------- 4) PATLATMA, HIZ, KAMERA, ETİKET
const EXP = { cabR: V(0, 0, 2.6), cabL: V(0, 0, -1.8), cowl: V(0, 1.5, 0), gcase: V(0, 0, 0) };
const ORDER = ['cabR', 'cabL', 'cowl', 'gcase'];
const wR = t => t < T.slow ? 19 : t < T.slow + .6 ? 19 - 18.2 * sm((t - T.slow) / .6) : t < T.fast - .5 ? .8 : t < T.fast ? .8 + 18.2 * sm((t - T.fast + .5) / .5) : 19;
const aR = angleFrom(wR), aE = angleFrom(t => wR(t) * 15), aT = angleFrom(t => wR(t) * 5);
const DH = [.95, .5, .78], DG = [.35, .45, 1], DS = [.85, .55, .7], DS2 = [.9, .06, .75], DT = [.25, .95, .85];
const camAt = makeCam([
  [0, [-.5, .8, 0], 17.0, DH], [T.slow, [-.4, .85, 0], 15.0, DH], [T.explode + 1.0, [-.6, .9, 0], 14.5, DH],
  [T.engine + .4, [-.75, 1.35, 0], 4.6, DG], [T.gbox - .3, [-.6, 1.35, 0], 4.2, DG],
  [T.gbox + .4, [MX, 1.3, 0], 3.4, DS], [T.swash - .3, [MX, 1.35, 0], 3.1, DS],
  [T.swash + .4, [MX, 2.05, 0], 4.8, DS2], [T.cyc + 1.2, [MX, 2.05, 0], 5.4, DS2],
  [T.tail + .4, [-2.6, .9, 0], 12.0, DT], [T.back - .2, [-2.7, .9, 0], 11.6, DT],
  [T.back + .7, [-.6, .9, 0], 15.0, DH], [T.fast + .6, [-.8, 1.1, 0], 20.0, DH], [T.end, [-.8, 1.3, 0], 19.0, DH],
]);
const LAB = [
  ['TURBO ŞAFT MOTOR', () => P.engCase.localToWorld(V(0, .29, 0)), T.engine + .3, T.gbox - .3, -120, -330],
  ['KOMPRESÖR', () => P.engSpin.localToWorld(V(-.5, .2, .1)), T.engine + .9, T.gbox - .3, -360, 220],
  ['YANMA ODASI', () => P.burn.localToWorld(V(0, .2, 0)), T.engine + 1.4, T.gbox - .3, -120, 360],
  ['TÜRBİN', () => P.engSpin.localToWorld(V(.2, .22, .1)), T.engine + 1.9, T.gbox - .3, 140, 200],
  ['ANA DİŞLİ KUTUSU', () => P.gcase.localToWorld(V(0, .31, 0)), T.gbox + .3, T.swash - .3, -380, -360],
  ['KONİK DİŞLİ', () => P.pinion.localToWorld(V(0, .1, .05)), T.gbox + .9, T.swash - .3, -380, 240],
  ['PLANET DİŞLİ', () => P.ppl0.localToWorld(V(0, .05, 0)), T.gbox + 1.5, T.swash - .3, 120, -300],
  ['SALINIM PLAKASI', () => P.swUp.localToWorld(V(.3, 0, 0)), T.swash + .2, T.tail - .3, 120, -380],
  ['SABİT ALT PLAKA', () => P.swLow.localToWorld(V(0, 0, .33)), T.swash + .6, T.coll - .1, -400, 200],
  ['DÖNEN ÜST PLAKA', () => P.swUp.localToWorld(V(0, .03, .3)), T.swash + .6, T.coll - .1, 100, 260],
  ['SERVOLAR', () => servos[0][0].position.clone().applyMatrix4(obj.matrixWorld), T.swash + .9, T.coll + .8, -420, 120],
  ['HATVE ÇUBUĞU', () => links[0].position.clone().applyMatrix4(obj.matrixWorld), T.coll + .2, T.tail - .3, -420, -200],
  ['KUYRUK ROTORU', () => P.trotor.localToWorld(V(0, 0, .05)), T.tail + .4, T.back - .1, 60, -260],
  ['GÖVDE TERS DÖNMEK İSTER', () => torq.localToWorld(V(-1.5, 0, 0)), T.tail + 1.0, T.back - .1, -440, 260],
  ['KUYRUK KARŞI İTER', () => thrust.localToWorld(V(0, .9, 0)), T.tail + 1.5, T.back - .1, 40, 340],
];
const O = {
  badge: ['ÇOK HIZLI. ZAMANI YAVAŞLATIYORUZ...', T.badge, T.explode + .6],
  slow: [T.slow + .4, T.fast - .3, 'YAVAŞ ÇEKİM ×25'], fast: '~400 DEVİR/DK',
  title: ['HELİKOPTER ROTORU', 'NASIL DÖNER?', T.fast + .6],
  extra: (c, t) => {
    if (t > T.gbox + 1.9 && t < T.swash - .1) {
      const a = seg(t, T.gbox + 1.9, T.gbox + 2.2) * (1 - seg(t, T.swash - .4, T.swash - .1));
      drawMeter(c, 640, 200, 'MOTOR', 6000, 6000, '', '#62d6a0', a); drawMeter(c, 640, 310, 'ROTOR', 400, 6000, '', '#e39a35', a);
    }
    const sub = t > T.coll && t < T.cyc - .1 ? 'KOLEKTİF: TÜM KANATLAR BİRDEN → YÜKSEL' : (t > T.cyc && t < T.tail - .2 ? 'SİKLİK: PLAKA EĞİLİR → İLERİ GİT' : null);
    if (sub) {
      c.font = 'bold 34px "DejaVu Sans Mono", monospace'; const w = c.measureText(sub).width;
      c.fillStyle = 'rgba(8,16,14,.9)'; c.fillRect(540 - w / 2 - 22, 1560, w + 44, 62); c.strokeStyle = '#62d6a0'; c.lineWidth = 3; c.strokeRect(540 - w / 2 - 22, 1560, w + 44, 62);
      c.fillStyle = '#e8f2ee'; c.fillText(sub, 540 - w / 2, 1603);
    }
  },
};

// ---------- 5) KARE
function update(t) {
  placeParts(t, T, EXP, ORDER);
  const hOpen = Math.max(explodeAmt('cabR', t, T, ORDER), explodeAmt('cabL', t, T, ORDER));
  setOpacity(P.cabR, 1 - hOpen); setOpacity(P.cabL, 1 - .85 * hOpen);
  setOpacity(P.cowl, 1 - explodeAmt('cowl', t, T, ORDER));
  const inEng = seg(t, T.explode + .5, T.explode + 1.0) * (1 - seg(t, T.back, T.back + .5));
  setOpacity(P.engCase, 1 - .75 * inEng); setOpacity(P.gcase, 1 - .8 * seg(t, T.gbox, T.gbox + .5) * (1 - seg(t, T.back, T.back + .5)));
  // dönüşler
  const ar = aR(t), ae = aE(t), at = aT(t);
  P.engSpin.rotation.x = ae; P.outShaft.rotation.x = ae; P.pinion.rotation.x = ae;
  P.crown.rotation.y = -ae / 3; P.psun.rotation.y = -ae / 3;
  const ac = -ae / 12;                                    // taşıyıcı = mil
  for (let i = 0; i < 3; i++) { const p = P['ppl' + i], phi = ac + i * 2.094; p.position.x += Math.cos(phi) * .192; p.position.z += Math.sin(phi) * .192; p.rotation.y = 2 * ac + ae / 3; }
  P.mast.rotation.y = ar; P.hub.rotation.y = ar; P.swUp.rotation.y = ar; P.trotor.rotation.z = at; P.tshaft.rotation.x = ae / 3;
  P.burn.children[0].material.emissiveIntensity = 1.2 + .5 * Math.sin(t * 30);
  // kolektif / siklik
  const col = .06 + .22 * seg(t, T.coll + .3, T.coll + .9) * (1 - seg(t, T.cyc - .7, T.cyc - .2)) + .08 * (t < T.slow || t > T.fast ? 1 : 0);
  const cyc = .22 * seg(t, T.cyc + .2, T.cyc + .8) * (1 - seg(t, T.tail - .6, T.tail - .2));
  const ys = 2.0 + .45 * (col - .06);
  P.swLow.position.y = ys; P.swUp.position.y = ys + .07;
  P.swLow.rotation.z = cyc * .7; P.swUp.rotation.z = cyc * .7;
  obj.updateMatrixWorld(true);
  // servolar: dişli kutusu üstünden alt plakaya
  servos.forEach(([b, r], i) => {
    const a = i * 2.094; const top = P.swLow.localToWorld(V(Math.cos(a) * .36, 0, Math.sin(a) * .36)); obj.worldToLocal(top);
    const base = V(MX + Math.cos(a) * .36, 1.58, Math.sin(a) * .36), mid = base.clone().lerp(top, .55);
    b.set(base, mid); r.set(mid, top);
  });
  // hatve çubukları + kanat açısı
  P.hub.userData.blades.forEach((grip, k) => {
    const az = ar + k * Math.PI / 2;                       // kanat azimutu (dünya)
    const pl = P.swUp.localToWorld(V(Math.cos(-k * Math.PI / 2) * .33, .02, Math.sin(-k * Math.PI / 2) * .33)); obj.worldToLocal(pl);
    const hornW = grip.localToWorld(V(.1, -.06, .1)); obj.worldToLocal(hornW);
    links[k].set(pl, hornW);
    const pitch = col + cyc * Math.cos(az);
    grip.rotation.x = pitch * 1.6;
  });
  // rotor bulanıklığı + hava akışı
  P.blur.children[0].material.opacity = .22 * (1 - seg(t, T.slow - .2, T.slow + .4) + seg(t, T.fast - .3, T.fast + .2));
  P.blur.visible = P.blur.children[0].material.opacity > .01;
  const lift = (t < T.slow + .3 || t > T.fast) ? 1 : (t > T.coll && t < T.cyc ? .6 + 1.4 * (col - .06) : .25 * (1 - hOpen));
  flow(t, (i, u) => { const r = .5 + 2.6 * ((i * .37) % 1), a = i * 2.399; return V(MX + Math.cos(a) * r + (t > T.cyc && t < T.tail ? -1.2 * u * cyc * 4 : 0), HUBY + .3 - u * 3.6, Math.sin(a) * r); }, .7, Math.round(70 * Math.min(1, lift)));
  // tork okları
  const tq = seg(t, T.tail + .9, T.tail + 1.3) * (1 - seg(t, T.back - .3, T.back));
  torq.visible = tq > .01; torq.scale.setScalar(.01 + tq); torq.rotation.y = -t * .4;
  const th = seg(t, T.tail + 1.4, T.tail + 1.8) * (1 - seg(t, T.back - .3, T.back)); thrust.visible = th > .01; thrust.scale.set(1, .01 + th, 1);
  // havada süzülme, sonda yükselme
  obj.position.y = .06 * Math.sin(t * 1.7) + (t > T.fast ? 1.2 * sm((t - T.fast - .4) / 2.4) : 0);
  setOpacity(pad, Math.min(1, Math.max(0, 1 - seg(t, T.explode - .2, T.explode + .4) + seg(t, T.back + .8, T.back + 1.3))));
  const bc = P.frame.getObjectByName('beacon'); bc.material.emissiveIntensity = Math.sin(t * 6) > .6 ? 3 : .2;
}

window.DURATION = T.end;
window.renderAt = t => frame(t, update, camAt, LAB, O, -150 * seg(t, T.fast, T.fast + .8));
window.READY = true;
