// KONU: Şarjlı matkap nasıl çalışır? (örnek konu dosyası; yeni konu için bunu kopyala)
import {
  THREE, RoundedBoxGeometry, V, sm, seg, M, mats, xAxis, cyl, rbox, gearGeo, twisted, fadeable, setOpacity, tube, woodTexture,
  P, part, placeParts, explodeAmt, angleFrom, makeCam, DIR0, makeChips, frame, rig, obj,
} from './engine3d.js';

rig.rotation.z = -0.78;               // çapraz kompozisyon: uç sağ alta bakar

// ---------- 1) ZAMAN ÇİZELGESİ (seslendirme varsa bu değerleri ses zamanlarından ver)
const T = { slow: 2.3, explode: 2.7, batt: 4.0, trig: 5.0, motor: 6.2, gear: 8.6, chuck: 10.9, back: 12.8, fast: 14.2, end: 16.5 };

// ---------- 2) PARÇALAR
function housingHalf(side) {
  const g = new THREE.Group(), th0 = side > 0 ? -Math.PI / 2 : Math.PI / 2;
  const b = new THREE.Mesh(xAxis(new THREE.CylinderGeometry(.64, .64, 2.35, 48, 1, false, th0, Math.PI)), mats.body); b.position.set(-.38, 0, 0); g.add(b);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.64, 32, 16, side > 0 ? 0 : Math.PI, Math.PI, 0, Math.PI), mats.body); cap.scale.set(.45, 1, 1); cap.position.set(-1.55, 0, 0); g.add(cap);
  const nose = new THREE.Mesh(xAxis(new THREE.CylinderGeometry(.52, .6, .25, 48, 1, false, th0, Math.PI)), mats.bodyD); nose.position.set(.88, 0, 0); g.add(nose);
  const h = rbox(.62, 1.9, .36, .08, mats.body); h.position.set(-.6, -1.2, side * .18); h.rotation.z = .13; g.add(h);
  const gr = rbox(.3, 1.5, .38, .08, mats.grip); gr.position.set(-.82, -1.2, side * .19); gr.rotation.z = .13; g.add(gr);
  const f = rbox(1.5, .32, .55, .1, mats.bodyD); f.position.set(-.55, -2.2, side * .275); g.add(f);
  const st = rbox(1.2, .12, .02, .01, mats.orange); st.position.set(-.3, .35, side * .64); g.add(st);
  fadeable(g); g.traverse(o => { if (o.isMesh) o.material.side = THREE.DoubleSide; });
  return g;
}
part('hL', housingHalf(-1), V(0, 0, 0)); part('hR', housingHalf(1), V(0, 0, 0));
{ // batarya
  const g = new THREE.Group(); g.add(rbox(1.55, .62, 1.1, .1, mats.dark));
  const st = rbox(1.57, .1, 1.12, .04, mats.orange); st.position.y = .18; g.add(st);
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.09, .05, .04), mats.led); l.position.set(-.3 + i * .14, -.05, .56); g.add(l); }
  for (let i = 0; i < 5; i++) { const c = cyl(.09, .09, .5, mats.blue, 24); c.rotation.y = Math.PI / 2; c.position.set(-.48 + i * .24, -.05, 0); g.add(c); }
  part('batt', g, V(-.55, -2.7, 0));
}
part('trig', rbox(.16, .36, .26, .05, mats.orange), V(-.2, -.68, 0));
{ // motor
  const can = new THREE.Group();
  const c = cyl(.43, .43, .95, mats.steelD.clone(), 48, true); c.material.side = THREE.DoubleSide; can.add(c);
  const back = cyl(.43, .43, .04, mats.steelD); back.position.x = -.5; can.add(back);
  const mg = new THREE.CylinderGeometry(.4, .4, .7, 32, 1, true, 0, Math.PI * .7);
  const m1 = new THREE.Mesh(xAxis(mg.clone()), M(0xb5443c, { side: THREE.DoubleSide })); m1.rotation.x = .25 * Math.PI; can.add(m1);
  const m2 = new THREE.Mesh(xAxis(mg.clone()), M(0x3f5ea8, { side: THREE.DoubleSide })); m2.rotation.x = 1.25 * Math.PI; can.add(m2);
  part('can', can, V(-.85, 0, 0));
  const arm = new THREE.Group();
  const shaft = cyl(.045, .045, 1.5, mats.steel, 24); shaft.position.x = .05; arm.add(shaft);
  const star = new THREE.Shape(), N = 5;
  for (let i = 0; i <= N * 4; i++) { const a = i / (N * 4) * Math.PI * 2, r = (i % 4 === 1 || i % 4 === 2) ? .3 : .14; i ? star.lineTo(Math.cos(a) * r, Math.sin(a) * r) : star.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const sg = new THREE.ExtrudeGeometry(star, { depth: .5, bevelEnabled: false }); sg.translate(0, 0, -.25); sg.rotateY(Math.PI / 2);
  arm.add(new THREE.Mesh(sg, mats.steelD));
  for (let i = 0; i < N; i++) {
    const a = (i + .375) / N * Math.PI * 2, w = new THREE.Mesh(new THREE.TorusGeometry(.09, .045, 8, 16), mats.copper);
    w.scale.set(3.2, 1, 1); w.position.set(0, Math.cos(a) * .2, Math.sin(a) * .2); w.rotation.set(a, 0, 0); w.rotateX(Math.PI / 2); arm.add(w);
  }
  const com = cyl(.1, .1, .14, mats.copper, 16); com.position.x = -.38; arm.add(com);
  for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.04, .28, .08), mats.steelD); b.position.set(.38, Math.cos(i / 8 * 6.283) * .14, Math.sin(i / 8 * 6.283) * .14); b.rotation.x = -i / 8 * 6.283; arm.add(b); }
  part('arm', arm, V(-.85, 0, 0));
  const br = new THREE.Group();
  for (const s of [1, -1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.08, .12, .08), M(0x30343a)); b.position.set(-.38, s * .17, 0); br.add(b); }
  part('brush', br, V(-.85, 0, 0));
}
{ // planet dişli: güneş Z12, planet Z12 x3, çember Z36 (oran 1:4)
  const m = .02;
  part('sun', new THREE.Mesh(gearGeo(12, m, .2), mats.steel), V(.28, 0, 0));
  for (let i = 0; i < 3; i++) part('pl' + i, new THREE.Mesh(gearGeo(12, m, .2), mats.brass), V(.28, 0, 0));
  const carrier = new THREE.Group();
  const d = cyl(.33, .33, .05, mats.steelD); d.position.x = .14; carrier.add(d);
  for (let i = 0; i < 3; i++) { const p = cyl(.03, .03, .28, mats.steel, 12); p.position.set(.02, Math.cos(i * 2.094) * .24, Math.sin(i * 2.094) * .24); carrier.add(p); }
  const os = cyl(.06, .06, .5, mats.steel, 16); os.position.x = .4; carrier.add(os);
  part('carrier', carrier, V(.28, 0, 0));
  part('ring', new THREE.Mesh(gearGeo(36, m, .24, true, .47), M(0x7d8594, { metalness: .8, roughness: .35, side: THREE.DoubleSide })), V(.28, 0, 0));
}
{ // kavrama (tork ayarı)
  const g = new THREE.Group(); g.add(cyl(.5, .5, .17, mats.orange));
  for (let i = 0; i < 28; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(.15, .03, .03), M(0xb87a26)), a = i / 28 * 6.283; r.position.set(0, Math.cos(a) * .505, Math.sin(a) * .505); r.rotation.x = -a; g.add(r); }
  part('clutch', g, V(.94, 0, 0));
}
{ // mandren (kol saydamlaşır, çeneler görünür)
  const g = new THREE.Group();
  const sl = cyl(.34, .25, .6, M(0x2b2f36, { roughness: .7, transparent: true }), 48); g.add(sl);
  const knurl = new THREE.Group();
  for (let i = 0; i < 18; i++) { const k = new THREE.Mesh(new THREE.BoxGeometry(.4, .025, .025), mats.rubber), a = i / 18 * 6.283; k.position.set(-.06, Math.cos(a) * .315, Math.sin(a) * .315); k.rotation.x = -a; knurl.add(k); }
  fadeable(knurl); g.add(knurl);
  const nose = cyl(.22, .19, .12, mats.steel); nose.position.x = .35; g.add(nose);
  const jaws = []; for (let i = 0; i < 3; i++) { const j = new THREE.Mesh(new THREE.BoxGeometry(.5, .07, .07), mats.steel); g.add(j); jaws.push(j); }
  g.userData = { sleeve: sl, knurl, jaws };
  part('chuck', g, V(1.32, 0, 0));
}
{ // uç
  const g = new THREE.Group();
  const sh = cyl(.065, .065, .5, mats.steel, 24); sh.position.x = -.5; g.add(sh);
  const f1 = twisted(1.05, .15, .05, 1, mats.steel); f1.position.x = .27; g.add(f1);
  const f2 = twisted(1.05, .15, .05, 1, mats.steel); f2.position.x = .27; f2.rotation.x = Math.PI / 2; g.add(f2);
  const core = cyl(.045, .045, 1.05, mats.steelD, 12); core.position.x = .27; g.add(core);
  const tip = new THREE.Mesh(xAxis(new THREE.ConeGeometry(.075, .14, 16)), mats.steel); tip.position.x = .86; g.add(tip);
  part('bit', g, V(2.12, 0, 0));
}
// çevre: tahta, talaş, kablolar
const wood = new THREE.Group(); rig.add(wood);
{
  const b = new THREE.Mesh(new THREE.BoxGeometry(.5, 3.4, 3.0), M(0xffffff, { map: woodTexture(), roughness: .85 })); b.position.set(3.25, 0, 0); wood.add(b);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(.09, 24), M(0x3a2814)); hole.rotation.y = -Math.PI / 2; hole.position.set(2.995, 0, 0); wood.add(hole);
  fadeable(wood);
}
const chips = makeChips(140);
const wireR = new THREE.Mesh(new THREE.BufferGeometry(), mats.wireR); obj.add(wireR);
const wireB = new THREE.Mesh(new THREE.BufferGeometry(), mats.wireB); obj.add(wireB);
const sparks = []; for (let i = 0; i < 16; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8), mats.spark); obj.add(s); sparks.push(s); }

// ---------- 3) PATLATMA, DÖNÜŞ, KAMERA, ETİKETLER
const EXP = {
  hL: V(0, 0, -1.9), hR: V(0, 0, 2.4), batt: V(0, -.75, 0), can: V(-.55, 0, 0), arm: V(-.55, 0, 0), brush: V(-.55, 0, 0),
  carrier: V(.12, 0, 0), clutch: V(.55, 0, 0), chuck: V(1.05, 0, 0), bit: V(1.65, 0, 0),
};
const ORDER = ['hR', 'hL', 'batt', 'can', 'arm', 'brush', 'carrier', 'clutch', 'chuck', 'bit'];
const wBit = t => t < T.slow ? 22 : t < T.slow + .6 ? 22 - 21 * sm((t - T.slow) / .6) : t < T.fast - .5 ? 1 : t < T.fast ? 1 + 21 * sm((t - T.fast + .5) / .5) : 22;
const angBit = angleFrom(wBit);
const DG = [.62, .5, .9];
const camAt = makeCam([ // zamanlar T'ye bağlı: seslendirmeyle T değişince kamera da kayar
  [0, [.8, -1.0, 0], 13.0, DIR0], [T.slow - .1, [1.3, -.7, 0], 10.5, DIR0], [T.explode + 1.0, [.3, -1.1, 0], 15.0, DIR0],
  [T.batt + .3, [-.55, -3.0, 0], 5.6, DIR0], [T.motor - .3, [-.45, -2.0, 0], 5.8, DIR0],
  [T.motor + .4, [-1.5, 0, 0], 4.0, DIR0], [T.gear - .3, [-1.45, 0, 0], 3.8, DIR0],
  [T.gear + .5, [.28, .15, 0], 3.4, DG, 'L'], [T.chuck - .2, [.28, .15, 0], 3.1, DG, 'L'],
  [T.chuck + .5, [2.5, 0, 0], 5.6, DIR0], [T.back - .2, [2.6, 0, 0], 5.6, DIR0],
  [T.back + .7, [.3, -1.1, 0], 15.0, DIR0], [T.fast + .4, [1.1, -.9, 0], 13.0, DIR0], [T.end, [1.3, -.8, 0], 11.8, DIR0],
]);
const LAB = [
  ['BATARYA · 18V', () => P.batt.localToWorld(V(.5, .1, .55)), T.batt + .2, T.motor - .2, 120, 170],
  ['LİTYUM HÜCRELER', () => P.batt.localToWorld(V(-.2, -.05, .2)), T.batt + .7, T.motor - .2, -330, 210],
  ['TETİK · HIZ AYARI', () => P.trig.localToWorld(V(.08, 0, .13)), T.trig, T.motor - .2, 60, -230],
  ['DC MOTOR', () => P.can.localToWorld(V(-.2, .43, 0)), T.motor + .3, T.gear - .3, -200, -330],
  ['BOBİN', () => P.arm.localToWorld(V(0, .25, .12)), T.motor + .9, T.gear - .3, 120, -260],
  ['MIKNATIS', () => P.can.localToWorld(V(-.1, -.38, .12)), T.motor + 1.4, T.gear - .3, 40, 260],
  ['PLANET DİŞLİ', () => P.pl0.localToWorld(V(0, .1, 0)), T.gear + .5, T.chuck - .3, 80, -320],
  ['GÜNEŞ DİŞLİ', () => P.sun.localToWorld(V(0, 0, 0)), T.gear + 1.0, T.chuck - .3, -360, 260],
  ['HIZ ↓  TORK ↑', () => P.carrier.localToWorld(V(.14, .3, 0)), T.gear + 1.6, T.chuck - .3, 90, -520],
  ['TORK AYARI', () => P.clutch.localToWorld(V(0, .5, .1)), T.chuck + .2, T.back - .1, -380, -260],
  ['MANDREN', () => P.chuck.localToWorld(V(0, .3, .1)), T.chuck + .6, T.back - .1, -40, -330],
  ['UÇ', () => P.bit.localToWorld(V(.3, .08, .05)), T.chuck + 1.1, T.back - .1, -320, -90],
];
const O = {
  badge: ['ÇOK HIZLI. ZAMANI YAVAŞLATIYORUZ...', .35, 4.2],
  slow: [T.slow + .4, T.fast - .3, 'YAVAŞ ÇEKİM ×20'], fast: '1500 DEVİR/DK',
  title: ['ŞARJLI MATKAP', 'NASIL ÇALIŞIR?', T.fast + .3],
};

// ---------- 4) KAREYE ÖZEL HAREKETLER
function update(t) {
  placeParts(t, T, EXP, ORDER);
  P.batt.position.y -= .5 * seg(t, T.batt, T.batt + .5) * (1 - seg(t, T.batt + .9, T.batt + 1.3));
  P.can.position.x -= 1.15 * seg(t, T.motor, T.motor + .8) * (1 - seg(t, T.gear - .4, T.gear + .2));
  const ringOff = seg(t, T.gear, T.gear + .7) * (1 - seg(t, T.chuck - .3, T.chuck + .2));
  P.ring.position.y += .95 * ringOff; P.ring.position.z += .25 * ringOff; P.carrier.position.x += .45 * ringOff;
  const press = seg(t, T.trig, T.trig + .3) * (1 - seg(t, T.back, T.back + .4)) + (t < T.explode ? 1 : 0) + seg(t, T.fast - .6, T.fast - .3);
  P.trig.position.x -= .07 * Math.min(1, press);
  const hOpen = Math.max(explodeAmt('hR', t, T, ORDER), explodeAmt('hL', t, T, ORDER));
  setOpacity(P.hR, 1 - hOpen); setOpacity(P.hL, 1 - .8 * hOpen);
  // dönüş: uç/mandren/taşıyıcı = aB, motor/güneş = 4×aB
  const aB = angBit(t), aS = aB * 4;
  P.bit.rotation.x = aB; P.chuck.rotation.x = aB; P.carrier.rotation.x = aB; P.arm.rotation.x = aS; P.sun.rotation.x = aS;
  for (let i = 0; i < 3; i++) { const pl = P['pl' + i], phi = aB + i * 2.094; pl.position.y += Math.cos(phi) * .24; pl.position.z += Math.sin(phi) * .24; pl.rotation.x = -(aS - aB) + aB + .26; }
  // mandren
  const cT = seg(t, T.chuck + .3, T.chuck + .7) * (1 - seg(t, T.back - .3, T.back));
  const ch = P.chuck.userData; ch.sleeve.material.opacity = 1 - .75 * cT; setOpacity(ch.knurl, 1 - .75 * cT);
  const jr = .075 + (cT > 0 ? .09 * (1 - seg(t, T.chuck + 1.0, T.chuck + 1.5)) : 0);
  ch.jaws.forEach((j, i) => { const a = i * 2.094; j.position.set(-.05, Math.cos(a) * (jr + .035), Math.sin(a) * (jr + .035)); j.rotation.x = -a; });
  mats.led.emissiveIntensity = t > T.batt + .3 ? 1.5 + .5 * Math.sin(t * 8) : 0;
  // delme itişi + titreşim
  obj.position.x = (t < T.explode ? .25 * sm(t / 2.2) * (1 - seg(t, T.explode - .3, T.explode + .2)) : 0) + (t > T.fast ? .28 * sm((t - T.fast) / 2.2) : 0);
  const sh = (t < T.slow || t > T.fast) ? .006 : 0; obj.position.y = sh * Math.sin(t * 90); obj.position.z = sh * Math.cos(t * 77);
  setOpacity(wood, Math.min(1, Math.max(0, 1 - seg(t, T.explode - .2, T.explode + .4) + seg(t, T.back + 1.0, T.back + 1.5))));
  chips(t, [[0, T.explode - .2], [T.fast, 30]], 3.0);
  // kablolar + akım
  const show = hOpen > .3 && t < T.motor + .4; wireR.visible = wireB.visible = show;
  if (show) {
    const bt = P.batt.position, tr = P.trig.position, mo = P.brush.position;
    const pts = o => [V(bt.x + .25, bt.y + .32, o), V(-.62, -1.6, o), V(tr.x - .12, tr.y - .05, o), V(-.75, -.45, o), V(mo.x - .4, mo.y - .15, o)];
    wireR.geometry.dispose(); wireB.geometry.dispose(); wireR.geometry = tube(pts(.06), .022); wireB.geometry = tube(pts(-.06), .022);
    const curve = new THREE.CatmullRomCurve3(pts(.06));
    sparks.forEach((s, i) => { s.visible = t > T.batt + .5; if (s.visible) s.position.copy(curve.getPointAt((t * .5 + i / sparks.length) % 1)); });
  } else sparks.forEach(s => s.visible = false);
}

window.DURATION = T.end;
window.renderAt = t => frame(t, update, camAt, LAB, O, -170 * seg(t, T.fast, T.fast + .8));
window.READY = true;
