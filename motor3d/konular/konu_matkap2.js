// KONU: Şarjlı matkap (detaylı, seslendirmeli sürüm). T değerleri ElevenLabs kelime zamanlarından.
import {
  THREE, V, sm, seg, M, mats, xAxis, cyl, rbox, gearGeo, twisted, fadeable, setOpacity, tube, woodTexture, textTexture, decal, spring, screw,
  P, part, placeParts, explodeAmt, angleFrom, makeCam, DIR0, makeChips, frame, rig, obj, drawMeter,
} from './engine3d.js';

rig.rotation.z = -0.78;

// ---------- 1) ZAMAN (seslendirme kelimeleri)
const T = {
  badge: 2.9, slow: 4.5, explode: 5.95, batt: 6.95, rails: 9.66, contacts: 11.5, trig: 13.46, board: 15.03, dir: 17.66,
  motor: 20.35, coil: 21.24, magnet: 21.8, spin: 22.78, gear: 27.04, planet: 29.49, torque: 31.16,
  clutch: 32.12, slip: 34.62, chuck: 35.9, jaws: 36.6, back: 38.7, fast: 40.0, end: 43.4,
};
const VO = 'vo.wav';

// ---------- 2) PARÇALAR
const plastic = M(0x56627a, { roughness: .55 }), plasticD = M(0x3b4456, { roughness: .6 }), rubber = M(0x1a1d22, { roughness: .95 });
const accent = M(0xe39a35, { roughness: .45 }), pcb = M(0x1f6b45, { roughness: .5 }), chipM = M(0x121417, { roughness: .4 });
const brass = M(0xd8b45a, { metalness: .8, roughness: .28 }), copperE = M(0xd0813f, { metalness: .8, roughness: .3, emissive: 0xff7a20, emissiveIntensity: 0 });

function handleShape() {
  const s = new THREE.Shape();
  s.moveTo(-0.22, -0.3);
  s.splineThru([V(-0.17, -0.62), V(-0.25, -0.98), V(-0.21, -1.32), V(-0.28, -1.68), V(-0.2, -2.02)].map(v => new THREE.Vector2(v.x, v.y)));
  s.lineTo(-0.92, -2.05);
  s.splineThru([V(-0.98, -1.8), V(-0.91, -1.4), V(-1.0, -1.0), V(-1.12, -0.6), V(-1.16, -0.3)].map(v => new THREE.Vector2(v.x, v.y)));
  s.lineTo(-0.22, -0.3); return s;
}
function gripShape() {
  const s = new THREE.Shape(); s.moveTo(-0.66, -0.72);
  s.lineTo(-1.08, -0.66); s.splineThru([V(-1.0, -1.0), V(-0.93, -1.4), V(-0.98, -1.76)].map(v => new THREE.Vector2(v.x, v.y)));
  s.lineTo(-0.64, -1.76); s.lineTo(-0.66, -0.72); return s;
}
function housingHalf(side) {
  const g = new THREE.Group(), ph0 = side > 0 ? -Math.PI / 2 : Math.PI / 2;
  // gövde: torna profili (arka kubbe, havalandırma bölgesi, bel, ön burun)
  const prof = [[0, -1.66], [.28, -1.64], [.48, -1.56], [.6, -1.42], [.645, -1.2], [.645, -.75], [.665, -.7], [.665, -.6], [.64, -.55], [.62, -.1], [.6, .25], [.63, .4], [.63, .5], [.58, .62], [.54, .78], [.5, .8]];
  const lg = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 64, ph0, Math.PI); xAxis(lg);
  g.add(new THREE.Mesh(lg, plastic));
  // kauçuk bel bandı + turuncu şerit
  const band = new THREE.Mesh(xAxis(new THREE.CylinderGeometry(.672, .672, .14, 64, 1, true, ph0, Math.PI)), rubber); band.position.x = -.65; g.add(band);
  const stripe = new THREE.Mesh(xAxis(new THREE.CylinderGeometry(.635, .635, .05, 64, 1, true, ph0, Math.PI)), accent); stripe.position.x = .45; g.add(stripe);
  // havalandırma yarıkları
  for (let i = 0; i < 7; i++) {
    const a = (-.75 + i * .25) * (side > 0 ? 1 : -1) + (side > 0 ? 0 : Math.PI);
    const v = new THREE.Mesh(new THREE.BoxGeometry(.3, .045, .05), M(0x0c0e11, { roughness: .9 }));
    v.position.set(-1.15, Math.sin(a) * .63 * 0 + Math.cos(i * 0) * 0 + (-.36 + i * .12), side * Math.sqrt(Math.max(0, .645 * .645 - Math.pow(-.36 + i * .12, 2))));
    v.lookAt(V(-1.15, 0, 0)); v.rotateY(Math.PI / 2); g.add(v);
  }
  // sap (eğrili profil) + kauçuk tutma yeri + kaymaz çizgiler
  const hg = new THREE.ExtrudeGeometry(handleShape(), { depth: .32, bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 3, curveSegments: 24 });
  if (side < 0) hg.translate(0, 0, -.32);
  g.add(new THREE.Mesh(hg, plastic));
  const gg = new THREE.ExtrudeGeometry(gripShape(), { depth: .03, bevelEnabled: true, bevelThickness: .015, bevelSize: .02, bevelSegments: 2 });
  const gm = new THREE.Mesh(gg, rubber); gm.position.z = side > 0 ? .345 : -.375; g.add(gm);
  for (let i = 0; i < 9; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(.36, .025, .02), M(0x0d0f12)); r.position.set(-.84 + i * .005, -.82 - i * .11, side * .385); r.rotation.z = .05; g.add(r); }
  // ayak + LED ışık
  const f = rbox(1.6, .34, .58, .1, plasticD); f.position.set(-.55, -2.2, side * .29); g.add(f);
  const fa = rbox(1.1, .06, .02, .02, accent); fa.position.set(-.5, -2.12, side * .585); g.add(fa);
  if (side > 0) {
    const led = cyl(.06, .06, .05, M(0xfff4c8, { emissive: 0xfff4c8, emissiveIntensity: 0 }), 20); led.position.set(.26, -2.2, .0); led.name = 'worklight'; g.add(led);
    const tx = textTexture(256, 64, null, [['18V', 52, '#e39a35', 10, 50]]);
    const d = decal(.36, .09, tx); d.position.set(-.95, -2.2, .585); g.add(d);
    for (const [x, y, z] of [[-1.0, -.45, .37], [-.32, -1.05, .37], [-.85, -1.9, .37], [-.95, .35, .53], [.1, .38, .5]]) { const s = screw(.035); s.position.set(x, y, z); g.add(s); }
    // üstte hız seçici (1-2)
    const sw = rbox(.32, .08, .14, .03, plasticD); sw.position.set(-.05, .64, 0); g.add(sw);
    const kn = rbox(.1, .07, .1, .02, accent); kn.position.set(-.12, .68, 0); g.add(kn);
  }
  fadeable(g); g.traverse(o => { if (o.isMesh) o.material.side = THREE.DoubleSide; });
  return g;
}
part('hL', housingHalf(-1), V(0, 0, 0)); part('hR', housingHalf(1), V(0, 0, 0));

// soket (ayağın altı): raylar + dişi kontak bloğu
{
  const g = new THREE.Group();
  for (const z of [-.27, .27]) { const r = rbox(1.25, .06, .07, .02, plasticD); r.position.set(0, -.02, z); g.add(r); const l = rbox(1.25, .03, .06, .01, plasticD); l.position.set(0, -.06, z * .82); g.add(l); }
  const blk = rbox(.42, .12, .32, .03, M(0x23272e)); blk.position.set(.05, -.04, 0); g.add(blk);
  const clips = [];
  for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.2, .08, .025), M(0xc9823f, { metalness: .9, roughness: .25, emissive: 0xffb050, emissiveIntensity: 0 })); c.position.set(.08, -.08, -.09 + i * .09); g.add(c); clips.push(c); }
  g.userData = { clips };
  part('socket', g, V(-.55, -2.4, 0));
}
// batarya: kabuk (saydamlaşır), hücreler, dil + bıçak kontaklar, gösterge, yazılar
{
  const g = new THREE.Group();
  const shell = new THREE.Group();
  shell.add(rbox(1.6, .64, 1.14, .1, M(0x262a31, { roughness: .6 })));
  const band = rbox(1.62, .1, 1.16, .04, accent); band.position.y = .2; shell.add(band);
  for (let i = 0; i < 6; i++) { const r = rbox(.06, .05, 1.0, .02, M(0x15181c)); r.position.set(-.6 + i * .24, -.33, 0); shell.add(r); }
  const tx = textTexture(512, 192, null, [['18V', 110, '#e8f2ee', 14, 104], ['Li-ION  4.0Ah', 34, '#e39a35', 18, 160]]);
  const d = decal(.62, .23, tx); d.position.set(-.3, -.05, .572); shell.add(d);
  const gauge = new THREE.Group();
  const gb = rbox(.36, .1, .03, .02, M(0x111316)); gauge.add(gb);
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.05, .035, .02), mats.led); l.position.set(-.12 + i * .065, 0, .02); gauge.add(l); }
  const bt = cyl(.025, .025, .03, accent, 12); bt.rotation.y = Math.PI / 2; bt.position.set(.15, 0, .015); gauge.add(bt);
  gauge.position.set(.38, -.12, .575); shell.add(gauge);
  const rel = rbox(.08, .14, .5, .03, accent); rel.position.set(.79, .22, 0); shell.add(rel);
  fadeable(shell); g.add(shell);
  // hücreler + nikel şeritler
  const cells = new THREE.Group();
  for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { const c = cyl(.1, .1, .44, M(0x2f6fbf, { roughness: .4 }), 24); c.rotation.y = Math.PI / 2; c.position.set(-.56 + i * .28, -.05, -.24 + r * .48); cells.add(c); }
  for (let i = 0; i < 5; i++) { const n = new THREE.Mesh(new THREE.BoxGeometry(.18, .02, 1.0), M(0xbfc4cc, { metalness: .9, roughness: .3 })); n.position.set(-.56 + i * .28, .07, 0); cells.add(n); }
  g.add(cells);
  // üst dil + bıçaklar
  const tongue = rbox(1.0, .14, .5, .04, M(0x30353d)); tongue.position.set(0, .38, 0); g.add(tongue);
  for (const z of [-.2, .2]) { const gr = rbox(1.0, .04, .05, .01, M(0x14161a)); gr.position.set(0, .36, z * 1.15); g.add(gr); }
  const blades = [];
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.18, .1, .02), M(0xd8b45a, { metalness: .9, roughness: .2, emissive: 0xffc060, emissiveIntensity: 0 })); b.position.set(.13, .48, -.09 + i * .09); g.add(b); blades.push(b); }
  g.userData = { shell, blades };
  part('batt', g, V(-.55, -2.83, 0));
}
// tetik + anahtar gövdesi
{
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(.13, .02);
  s.splineThru([new THREE.Vector2(.1, -.12), new THREE.Vector2(.13, -.27), new THREE.Vector2(.16, -.38)]); s.lineTo(.04, -.42); s.lineTo(-.02, -.2); s.lineTo(0, 0);
  const tg = new THREE.ExtrudeGeometry(s, { depth: .2, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2 }); tg.translate(0, 0, -.1);
  const g = new THREE.Group(); g.add(new THREE.Mesh(tg, accent));
  part('trig', g, V(-.3, -.5, 0));
  const sw = new THREE.Group(); const b = rbox(.26, .34, .24, .03, M(0x202329)); sw.add(b);
  const rod = cyl(.025, .025, .16, mats.steel, 10); rod.position.set(.17, -.1, 0); sw.add(rod);
  part('switch', sw, V(-.44, -.68, 0));
}
// kontrol kartı
{
  const g = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(.34, .52, .025), pcb); g.add(board);
  const parts = [[-.07, .15, .09, .07, chipM], [.08, .14, .07, .05, chipM], [-.05, -.02, .12, .06, chipM]];
  for (const [x, y, w, h, m] of parts) { const c = new THREE.Mesh(new THREE.BoxGeometry(w, h, .025), m); c.position.set(x, y, .025); g.add(c); }
  for (const [x, y] of [[.09, .02], [.09, -.1]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .08, 14), M(0x1e3a8a, { roughness: .4 })); c.rotation.x = Math.PI / 2; c.position.set(x, y, .05); g.add(c); }
  const fet = new THREE.Mesh(new THREE.BoxGeometry(.1, .12, .04), chipM); fet.position.set(-.06, -.17, .03); g.add(fet);
  const hs = new THREE.Group(); for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(.012, .14, .08), M(0xb8bfc8, { metalness: .8, roughness: .35 })); f.position.set(-.1 + i * .022, -.17, .08); hs.add(f); } g.add(hs);
  for (let i = 0; i < 10; i++) { const tr = new THREE.Mesh(new THREE.BoxGeometry(.006, .12 + (i % 3) * .05, .003), M(0xc9a24a, { metalness: .8 })); tr.position.set(-.15 + i * .033, -.05, .014); g.add(tr); }
  const led = new THREE.Mesh(new THREE.BoxGeometry(.03, .03, .03), M(0x46e08a, { emissive: 0x46e08a, emissiveIntensity: 0 })); led.position.set(.12, .22, .03); g.add(led);
  g.userData = { led };
  part('board', g, V(-.66, -1.12, 0));
}
// yön düğmesi (sapın üstünde, z ekseninde kayar)
{
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(.065, .065, .86, 20), M(0x24282e)); c.rotation.x = Math.PI / 2; g.add(c);
  for (const z of [-.43, .43]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(.068, .068, .05, 20), accent); e.rotation.x = Math.PI / 2; e.position.z = z; g.add(e); }
  const ar = textTexture(128, 128, null, [['▶', 100, '#e8f2ee', 64, 100, 'center']]);
  const d = decal(.1, .1, ar); d.position.z = .46; g.add(d);
  part('dir', g, V(-.36, -.38, 0));
}
// motor: kutu + mıknatıs + arka kapak (fırça yuvası, yay), armatür (kolektör dilimleri)
{
  const can = new THREE.Group();
  const c = cyl(.43, .43, .95, mats.steelD.clone(), 48, true); c.material.side = THREE.DoubleSide; can.add(c);
  for (let i = 0; i < 4; i++) { const sl = new THREE.Mesh(new THREE.BoxGeometry(.2, .04, .05), M(0x0c0e11)); const a = i * 1.571 + .4; sl.position.set(.3, Math.cos(a) * .43, Math.sin(a) * .43); sl.rotation.x = -a; can.add(sl); }
  const mg = new THREE.CylinderGeometry(.4, .4, .7, 32, 1, true, 0, Math.PI * .7);
  const m1 = new THREE.Mesh(xAxis(mg.clone()), M(0xb5443c, { side: THREE.DoubleSide })); m1.rotation.x = .25 * Math.PI; can.add(m1);
  const m2 = new THREE.Mesh(xAxis(mg.clone()), M(0x3f5ea8, { side: THREE.DoubleSide })); m2.rotation.x = 1.25 * Math.PI; can.add(m2);
  part('can', can, V(-.85, 0, 0));
  const bell = new THREE.Group();
  const bd = cyl(.44, .44, .08, M(0x2d3138, { roughness: .6 })); bell.add(bd);
  const holders = [];
  for (const s of [1, -1]) {
    const h = new THREE.Mesh(new THREE.BoxGeometry(.1, .14, .12), brass); h.position.set(.1, s * .22, 0); bell.add(h);
    const b = new THREE.Mesh(new THREE.BoxGeometry(.08, .1, .08), M(0x2b2b2e, { roughness: .9 })); b.position.set(.1, s * .14, 0); bell.add(b);
    const sp = spring(.025, .12, 5, .006, mats.steel); sp.rotation.z = Math.PI / 2; sp.position.set(.1, s * .3, 0); bell.add(sp);
    holders.push(b);
  }
  bell.userData = { holders };
  part('bell', bell, V(-1.36, 0, 0));
  const arm = new THREE.Group();
  const shaft = cyl(.045, .045, 1.5, mats.steel, 24); shaft.position.x = .05; arm.add(shaft);
  const star = new THREE.Shape(), N = 5;
  for (let i = 0; i <= N * 4; i++) { const a = i / (N * 4) * Math.PI * 2, r = (i % 4 === 1 || i % 4 === 2) ? .3 : .14; i ? star.lineTo(Math.cos(a) * r, Math.sin(a) * r) : star.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const sg = new THREE.ExtrudeGeometry(star, { depth: .5, bevelEnabled: false }); sg.translate(0, 0, -.25); sg.rotateY(Math.PI / 2);
  arm.add(new THREE.Mesh(sg, mats.steelD));
  for (let i = 0; i < N; i++) {
    const a = (i + .375) / N * Math.PI * 2, w = new THREE.Mesh(new THREE.TorusGeometry(.09, .045, 8, 16), copperE);
    w.scale.set(3.2, 1, 1); w.position.set(0, Math.cos(a) * .2, Math.sin(a) * .2); w.rotation.set(a, 0, 0); w.rotateX(Math.PI / 2); arm.add(w);
  }
  const core = cyl(.07, .07, .16, M(0x1b1d21), 16); core.position.x = -.4; arm.add(core);
  for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(.15, .03, .045), mats.copper); const a = i / 8 * 6.283; s.position.set(-.4, Math.cos(a) * .085, Math.sin(a) * .085); s.rotation.x = -a; arm.add(s); }
  for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.04, .28, .08), mats.steelD); b.position.set(.38, Math.cos(i / 8 * 6.283) * .14, Math.sin(i / 8 * 6.283) * .14); b.rotation.x = -i / 8 * 6.283; arm.add(b); }
  part('arm', arm, V(-.85, 0, 0));
}
// dişli kutusu kapağı + planet dişli + kavrama bilyeleri
{
  const shell = new THREE.Group();
  const sh = cyl(.52, .52, .62, M(0x2d3138, { roughness: .6, side: THREE.DoubleSide }), 48, true); shell.add(sh);
  for (let i = 0; i < 12; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(.6, .03, .03), M(0x202328)); const a = i / 12 * 6.283; r.position.set(0, Math.cos(a) * .525, Math.sin(a) * .525); r.rotation.x = -a; shell.add(r); }
  fadeable(shell); part('gbox', shell, V(.3, 0, 0));
  const m = .02;
  part('sun', new THREE.Mesh(gearGeo(12, m, .2), mats.steel), V(.28, 0, 0));
  for (let i = 0; i < 3; i++) part('pl' + i, new THREE.Mesh(gearGeo(12, m, .2), brass), V(.28, 0, 0));
  const carrier = new THREE.Group();
  const d = cyl(.33, .33, .05, mats.steelD); d.position.x = .14; carrier.add(d);
  for (let i = 0; i < 3; i++) { const p = cyl(.03, .03, .28, mats.steel, 12); p.position.set(.02, Math.cos(i * 2.094) * .24, Math.sin(i * 2.094) * .24); carrier.add(p); }
  const os = cyl(.06, .06, .5, mats.steel, 16); os.position.x = .4; carrier.add(os);
  part('carrier', carrier, V(.28, 0, 0));
  const ring = new THREE.Group();
  ring.add(new THREE.Mesh(gearGeo(36, m, .24, true, .47), M(0x7d8594, { metalness: .8, roughness: .35, side: THREE.DoubleSide })));
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.03, .06, .06), mats.steelD); const a = i / 6 * 6.283; b.position.set(.13, Math.cos(a) * .41, Math.sin(a) * .41); ring.add(b); }
  part('ring', ring, V(.28, 0, 0));
  const balls = new THREE.Group(); const bl = [];
  for (let i = 0; i < 6; i++) {
    const a = (i + .5) / 6 * 6.283; const b = new THREE.Mesh(new THREE.SphereGeometry(.04, 16, 12), mats.steel); b.position.set(0, Math.cos(a) * .41, Math.sin(a) * .41); balls.add(b); bl.push(b);
    const sp = spring(.03, .16, 6, .007, mats.steel); sp.position.set(.11, Math.cos(a) * .41, Math.sin(a) * .41); balls.add(sp);
  }
  balls.userData = { bl };
  part('balls', balls, V(.46, 0, 0));
}
// tork halkası (rakamlı)
{
  const tx = textTexture(1024, 96, '#e39a35', Array.from({ length: 20 }, (_, i) => [String(i + 1), 44, '#2a1a08', 25 + i * 51, 64]));
  tx.wrapS = THREE.RepeatWrapping;
  const g = new THREE.Group();
  const geo = xAxis(new THREE.CylinderGeometry(.5, .5, .17, 64, 1, false));
  const c = new THREE.Mesh(geo, [M(0xffffff, { map: tx, roughness: .45 }), M(0xe39a35), M(0xe39a35)]); g.add(c);
  for (let i = 0; i < 40; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(.04, .025, .025), M(0xb87a26)); const a = i / 40 * 6.283; r.position.set(-.075, Math.cos(a) * .505, Math.sin(a) * .505); r.rotation.x = -a; g.add(r); }
  part('clutch', g, V(.94, 0, 0));
}
// mandren
{
  const g = new THREE.Group();
  const sl = cyl(.34, .25, .6, M(0x2b2f36, { roughness: .7, transparent: true }), 48); g.add(sl);
  const knurl = new THREE.Group();
  for (let i = 0; i < 24; i++) { const k = new THREE.Mesh(new THREE.BoxGeometry(.4, .03, .03), mats.rubber); const a = i / 24 * 6.283; k.position.set(-.06, Math.cos(a) * .315, Math.sin(a) * .315); k.rotation.x = -a; knurl.add(k); }
  const ring2 = cyl(.3, .3, .05, accent, 32); ring2.position.x = .23; knurl.add(ring2);
  fadeable(knurl); g.add(knurl);
  const nose = cyl(.22, .19, .12, mats.steel); nose.position.x = .35; g.add(nose);
  const jaws = []; for (let i = 0; i < 3; i++) { const j = new THREE.Mesh(new THREE.BoxGeometry(.5, .07, .07), mats.steel); g.add(j); jaws.push(j); }
  g.userData = { sleeve: sl, knurl, jaws };
  part('chuck', g, V(1.32, 0, 0));
}
// uç
{
  const g = new THREE.Group();
  const sh = cyl(.065, .065, .5, mats.steel, 24); sh.position.x = -.5; g.add(sh);
  const f1 = twisted(1.05, .15, .05, 1, mats.steel); f1.position.x = .27; g.add(f1);
  const f2 = twisted(1.05, .15, .05, 1, mats.steel); f2.position.x = .27; f2.rotation.x = Math.PI / 2; g.add(f2);
  const core = cyl(.045, .045, 1.05, mats.steelD, 12); core.position.x = .27; g.add(core);
  const tip = new THREE.Mesh(xAxis(new THREE.ConeGeometry(.075, .14, 16)), mats.steel); tip.position.x = .86; g.add(tip);
  part('bit', g, V(2.12, 0, 0));
}
// tahta, talaş, kablolar
const wood = new THREE.Group(); rig.add(wood);
{
  const b = new THREE.Mesh(new THREE.BoxGeometry(.5, 3.4, 3.0), M(0xffffff, { map: woodTexture(), roughness: .85 })); b.position.set(3.25, 0, 0); wood.add(b);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(.09, 24), M(0x3a2814)); hole.rotation.y = -Math.PI / 2; hole.position.set(2.995, 0, 0); wood.add(hole);
  fadeable(wood);
}
const chips = makeChips(140);
const wires = [0, 1, 2, 3].map(i => { const w = new THREE.Mesh(new THREE.BufferGeometry(), i % 2 ? mats.wireB : mats.wireR); obj.add(w); return w; });
const sparks = []; for (let i = 0; i < 28; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 8), mats.spark); obj.add(s); sparks.push(s); }
const arcs = []; for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 6), M(0x9fdcff, { emissive: 0x9fdcff, emissiveIntensity: 3 })); obj.add(s); arcs.push(s); }

// ---------- 3) HAREKET, KAMERA, ETİKET
const EXP = {
  hL: V(0, 0, -1.9), hR: V(0, 0, 2.4), can: V(-.55, 0, 0), arm: V(-.55, 0, 0), bell: V(-.75, 0, 0), gbox: V(0, 1.25, 0),
  carrier: V(.12, 0, 0), balls: V(.25, 0, 0), clutch: V(.6, 0, 0), chuck: V(1.1, 0, 0), bit: V(1.7, 0, 0),
};
const ORDER = ['hR', 'hL', 'gbox', 'bell', 'can', 'arm', 'carrier', 'balls', 'clutch', 'chuck', 'bit'];
// tetik basma miktarı (tetik bölümünde değişken)
const press = t => t < T.explode ? 1 : (t < T.trig + .3 ? 0 : t < T.motor ? Math.min(1, seg(t, T.trig + .3, T.trig + .9) - .6 * seg(t, T.trig + 1.4, T.trig + 1.9) + .6 * seg(t, T.board + .6, T.board + 1.2)) : t < T.back ? .6 : seg(t, T.fast - .7, T.fast - .3));
const slipW = t => seg(t, T.slip, T.slip + .25) * (1 - seg(t, T.chuck - .2, T.chuck + .1));
const wMotor = t => { const base = t < T.slow ? 88 : t < T.slow + .6 ? 88 - 84 * sm((t - T.slow) / .6) : t < T.fast - .5 ? 4 : t < T.fast ? 4 + 84 * sm((t - T.fast + .5) / .5) : 88; return base * (t > T.trig && t < T.motor ? .25 + .75 * press(t) : 1); };
const wCarrier = t => wMotor(t) / 4 * (1 - slipW(t));
const aM = angleFrom(wMotor), aC = angleFrom(wCarrier);
const DG = [.62, .5, .9], DB = [.38, -.3, 1];
const camAt = makeCam([
  [0, [.8, -1.0, 0], 13.0, DIR0], [T.slow - .2, [1.3, -.7, 0], 10.8, DIR0], [T.explode + 1.0, [.2, -1.2, 0], 15.5, DIR0],
  [T.batt + .3, [-.05, -3.3, 0], 6.4, DB], [T.rails + .3, [-.2, -2.85, 0], 5.4, DB], [T.contacts + .2, [-.45, -2.35, 0], 3.1, DB], [T.trig - .2, [-.45, -2.2, 0], 3.4, DB],
  [T.trig + .5, [-.45, -.9, 0], 4.4, DIR0], [T.board + .3, [-.6, -1.05, 0], 3.3, DIR0], [T.dir - .3, [-.6, -1.0, 0], 3.4, DIR0], [T.dir + .4, [-.4, -.55, 0], 3.6, DIR0],
  [T.motor + .6, [-1.55, 0, 0], 4.2, DIR0], [T.spin, [-1.55, 0, 0], 3.7, DIR0], [T.gear - .2, [-1.6, 0, 0], 3.5, DIR0],
  [T.gear + .6, [.28, .15, 0], 3.5, DG, 'L'], [T.clutch - .3, [.28, .15, 0], 3.1, DG, 'L'],
  [T.clutch + .4, [1.15, 0, 0], 4.0, DIR0], [T.chuck - .3, [1.15, 0, 0], 3.6, DIR0],
  [T.chuck + .3, [2.4, 0, 0], 4.8, DIR0], [T.back - .1, [2.5, 0, 0], 4.6, DIR0],
  [T.back + .8, [.2, -1.2, 0], 15.5, DIR0], [T.fast + .5, [1.1, -.9, 0], 13.0, DIR0], [T.end, [1.3, -.8, 0], 11.8, DIR0],
]);
const LAB = [
  ['18V LİTYUM BATARYA', () => P.batt.localToWorld(V(-.3, -.05, .58)), T.batt + .3, T.contacts - .3, -40, 200],
  ['10 HÜCRE', () => P.batt.localToWorld(V(.3, -.05, .2)), T.batt + 1.4, T.contacts - .3, 140, 120],
  ['RAYLAR', () => P.socket.localToWorld(V(.3, -.02, .27)), T.rails + .1, T.contacts + 1.5, 120, -200],
  ['KONTAKLAR', () => P.socket.localToWorld(V(.08, -.08, .09)), T.contacts + .4, T.trig - .2, 110, -260],
  ['TETİK', () => P.trig.localToWorld(V(.12, -.2, .1)), T.trig + .2, T.dir - .2, 120, 100],
  ['KONTROL KARTI', () => P.board.localToWorld(V(0, .1, .03)), T.board + .1, T.dir + 2.0, -380, -260],
  ['YÖN DÜĞMESİ', () => P.dir.localToWorld(V(0, 0, .45)), T.dir + .1, T.motor - .2, 80, -280],
  ['BAKIR BOBİN', () => P.arm.localToWorld(V(0, .25, .12)), T.coil, T.gear - .3, 120, -300],
  ['MIKNATIS', () => P.can.localToWorld(V(-.1, -.38, .12)), T.magnet + .1, T.gear - .3, 60, 280],
  ['FIRÇA + KOLEKTÖR', () => P.arm.localToWorld(V(-.4, .1, .05)), T.spin + .8, T.gear - .3, -420, 200],
  ['PLANET DİŞLİ', () => P.pl0.localToWorld(V(0, .1, 0)), T.planet, T.clutch - .3, 80, -320],
  ['GÜNEŞ DİŞLİ', () => P.sun.localToWorld(V(0, 0, 0)), T.planet + .5, T.clutch - .3, -360, 260],
  ['HIZ ↓  TORK ↑', () => P.carrier.localToWorld(V(.14, .3, 0)), T.torque, T.clutch - .3, 90, -520],
  ['TORK HALKASI', () => P.clutch.localToWorld(V(.05, .3, .4)), T.clutch + .2, T.chuck - .2, -400, -280],
  ['BİLYELİ KAVRAMA', () => P.balls.localToWorld(V(0, .35, .2)), T.clutch + 1.0, T.chuck - .2, 60, 300],
  ['MANDREN', () => P.chuck.localToWorld(V(0, .3, .1)), T.chuck + .1, T.back - .1, -40, -330],
  ['ÜÇ ÇENE', () => P.chuck.localToWorld(V(-.05, .12, 0)), T.jaws, T.back - .1, -380, 240],
];
const O = {
  badge: ['ÇOK HIZLI. ZAMANI YAVAŞLATIYORUZ...', T.badge, T.explode + .6],
  slow: [T.slow + .4, T.fast - .3, 'YAVAŞ ÇEKİM ×20'], fast: '1500 DEVİR/DK',
  title: ['ŞARJLI MATKAP', 'NASIL ÇALIŞIR?', T.fast + .5],
  extra: (c, t) => {
    if (t > T.trig + .3 && t < T.motor - .1) drawMeter(c, 640, 200, 'GÜÇ', press(t) * 100, 100, '%', '#62d6a0', Math.min(1, seg(t, T.trig + .3, T.trig + .6) * (1 - seg(t, T.motor - .4, T.motor - .1)) * 1));
    if (t > T.clutch + .3 && t < T.chuck - .1) drawMeter(c, 640, 200, 'TORK AYARI', 4 + 8 * seg(t, T.clutch + .4, T.clutch + 1.4), 20, '', '#e39a35', 1 - seg(t, T.chuck - .4, T.chuck - .1));
    if (t > T.gear + .5 && t < T.clutch - .2) {
      const a = 1 - seg(t, T.clutch - .5, T.clutch - .2);
      drawMeter(c, 640, 200, 'MOTOR', 20000, 20000, '', '#62d6a0', a * seg(t, T.planet, T.planet + .3));
      drawMeter(c, 640, 310, 'UÇ', 5000, 20000, '', '#e39a35', a * seg(t, T.torque - .4, T.torque - .1));
    }
  },
};

// ---------- 4) KARE
function update(t) {
  placeParts(t, T, EXP, ORDER);
  // batarya: patlamada aşağı + öne çıkar; "raylara kayarak" sokete geri kayar, "oturur"da tık
  const out = explodeAmt('hR', t, T, ORDER) * (1 - seg(t, T.rails, T.rails + .5));
  const up = seg(t, T.rails, T.rails + .5), slide = seg(t, T.rails + .5, T.rails + 1.2);
  const drop = (t < T.rails ? explodeAmt('hR', t, T, ORDER) : 1 - up);
  P.batt.position.y -= .9 * drop + .06 * (1 - slide) * (t > T.rails ? 1 : 0);
  P.batt.position.x += (t < T.rails ? .6 * explodeAmt('hR', t, T, ORDER) : .6 * (1 - slide));
  setOpacity(P.batt.userData.shell, 1 - .7 * seg(t, T.batt + 1.2, T.batt + 1.7) * (1 - seg(t, T.rails - .3, T.rails)));
  P.batt.userData.shell.visible = true;
  const cont = seg(t, T.contacts, T.contacts + .3) * (1 - seg(t, T.trig, T.trig + .3));
  P.batt.userData.blades.forEach(b => b.material.emissiveIntensity = 1.5 * cont * (.6 + .4 * Math.sin(t * 20)));
  P.socket.userData.clips.forEach(b => b.material.emissiveIntensity = 1.5 * cont * (.6 + .4 * Math.sin(t * 20 + 1)));
  mats.led.emissiveIntensity = t > T.batt + .5 ? 1.5 + .5 * Math.sin(t * 8) : 0;
  // gövde
  const hOpen = Math.max(explodeAmt('hR', t, T, ORDER), explodeAmt('hL', t, T, ORDER));
  setOpacity(P.hR, 1 - hOpen); setOpacity(P.hL, 1 - .82 * hOpen);
  setOpacity(P.gbox, 1 - .9 * explodeAmt('gbox', t, T, ORDER));
  const wl = P.hR.getObjectByName('worklight'); if (wl) wl.material.emissiveIntensity = press(t) > .2 ? 2 : 0;
  // tetik, yön düğmesi, kart
  P.trig.position.x -= .08 * press(t); P.switch.position.x -= 0;
  const dz = seg(t, T.dir + .3, T.dir + .6) - seg(t, T.dir + 1.2, T.dir + 1.5) * 0 - seg(t, T.motor - .6, T.motor - .3);
  P.dir.position.z += .18 * dz;
  P.board.userData.led.material.emissiveIntensity = 2.5 * press(t) * (t > T.trig ? 1 : 0);
  // motor
  P.can.position.x -= 1.15 * seg(t, T.motor, T.motor + .8) * (1 - seg(t, T.gear - .4, T.gear + .2));
  P.bell.position.x -= .25 * seg(t, T.motor, T.motor + .8) * (1 - seg(t, T.gear - .4, T.gear + .2));
  const am = aM(t), ac = aC(t);
  P.arm.rotation.x = am; P.sun.rotation.x = am;
  copperE.emissiveIntensity = t > T.spin && t < T.gear ? .35 + .3 * Math.abs(Math.sin(am * 2.5)) : 0;
  arcs.forEach((s, i) => { s.visible = t > T.spin && t < T.gear && Math.sin(t * 37 + i * 2) > .3; if (s.visible) { const p = P.arm.position; s.position.set(p.x - .4 + Math.sin(i) * .03, (i % 2 ? 1 : -1) * .1, Math.cos(i * 3) * .04); } });
  // planet + kavrama kayması
  const ringOff = seg(t, T.gear, T.gear + .7) * (1 - seg(t, T.clutch - .3, T.clutch + .2));
  P.ring.position.y += .95 * ringOff; P.ring.position.z += .25 * ringOff; P.carrier.position.x += .45 * ringOff;
  const aR = (ac * 48 - am * 12) / 36;
  P.ring.rotation.x = aR; P.carrier.rotation.x = ac; P.chuck.rotation.x = ac; P.bit.rotation.x = ac;
  for (let i = 0; i < 3; i++) { const pl = P['pl' + i], phi = ac + i * 2.094; pl.position.y += Math.cos(phi) * .24; pl.position.z += Math.sin(phi) * .24; pl.rotation.x = 2 * ac - am + .26; }
  P.balls.userData.bl.forEach((b, i) => { b.position.x = -.02 + .035 * slipW(t) * Math.abs(Math.sin(aR * 3 + i)); });
  P.clutch.rotation.x = -.6 * seg(t, T.clutch + .4, T.clutch + 1.4) + .6 * seg(t, T.back, T.back + .6);
  // mandren
  const cT = seg(t, T.chuck + .2, T.chuck + .6) * (1 - seg(t, T.back - .3, T.back));
  const ch = P.chuck.userData; ch.sleeve.material.opacity = 1 - .75 * cT; setOpacity(ch.knurl, 1 - .75 * cT);
  const jr = .075 + (cT > 0 ? .09 * (1 - seg(t, T.jaws, T.jaws + .5)) : 0);
  ch.jaws.forEach((j, i) => { const a = i * 2.094; j.position.set(-.05, Math.cos(a) * (jr + .035), Math.sin(a) * (jr + .035)); j.rotation.x = -a; });
  // delme
  obj.position.x = (t < T.explode ? .25 * sm(t / 4) * (1 - seg(t, T.explode - .3, T.explode + .2)) : 0) + (t > T.fast ? .28 * sm((t - T.fast) / 2.5) : 0);
  const sh = (t < T.slow || t > T.fast) ? .006 : 0; obj.position.y = sh * Math.sin(t * 90); obj.position.z = sh * Math.cos(t * 77);
  setOpacity(wood, Math.min(1, Math.max(0, 1 - seg(t, T.explode - .2, T.explode + .4) + seg(t, T.back + 1.0, T.back + 1.5))));
  chips(t, [[0, T.explode - .2], [T.fast, 60]], 3.0);
  // kablolar ve akım: soket -> kart -> fırçalar
  const show = hOpen > .3 && t < T.gear;
  wires.forEach(w => w.visible = show);
  sparks.forEach(s => s.visible = false);
  if (show) {
    const so = P.socket.position, bo = P.board.position, br = P.bell.position;
    const p1 = o => [V(so.x + .08, so.y + .05, o), V(-.62, -1.95, o), V(-.72, -1.6, o), V(bo.x, bo.y - .28, o)];
    const p2 = (o, s) => [V(bo.x + .05, bo.y + .28, o), V(-.8, -.6, o), V(-1.15, -.42, o * 2), V(br.x + .1, br.y + s * .34, o * 2)];
    [[p1(.07), .02], [p1(-.07), .02], [p2(.06, 1), .02], [p2(-.06, -1), .02]].forEach(([pts, r], i) => { wires[i].geometry.dispose(); wires[i].geometry = tube(pts, r); });
    const c1 = new THREE.CatmullRomCurve3(p1(.07)), c2 = new THREE.CatmullRomCurve3(p2(.06, 1));
    const pr = press(t);
    sparks.forEach((s, i) => {
      if (i < 14) { s.visible = t > T.contacts + .2 && t < T.gear; if (s.visible) s.position.copy(c1.getPointAt((t * .45 + i / 14) % 1)); }
      else { s.visible = t > T.trig + .4 && t < T.gear && (i - 14) / 14 < pr + .05; if (s.visible) s.position.copy(c2.getPointAt((t * (.2 + .5 * pr) + (i - 14) / 14) % 1)); }
    });
  }
}

window.DURATION = T.end;
window.T = T;
window.renderAt = t => frame(t, update, camAt, LAB, O, -170 * seg(t, T.fast, T.fast + .8));
window.READY = true;
