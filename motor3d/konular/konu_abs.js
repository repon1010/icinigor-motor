// KONU: ABS fren nasıl çalışır? (oto video, seslendirmeli) — gerçekçilik çıtası
// Referans: ABS hidrolik modülatörü (her teker için normalde açık giriş valfi + normalde kapalı çıkış valfi, düşük basınç akümülatörü, geri dönüş pompası),
// dişli halka (tone ring) + tekerlek hız sensörü, kayan kaliper + havalandırmalı disk, vakum servo + ana merkez + depo.
import {
  THREE, V, sm, seg, M, rbox, fadeable, setOpacity, textTexture, decal, spring,
  P, part, makeCam, DIR0, frame, rig, obj, drawMeter, makeFlow, brushedTexture, noiseTexture, sectionShell, angleFrom,
  drawChecklist, drawQuestion, drawSection, FONT, gearGeo, energyCable, clashCheck, studioLights, enableShadows, fluidPipe, drawGraph,
} from './engine3d.js';

// ---------- 1) ZAMAN (vo_align.py)
const T = {
  badge: .4, slow: 3.59, pedal: 5.10, flow: 6.6, caliper: 8.94, lock: 10.35, steer: 12.51, sensor: 15.18, sens2: 17.38, signal: 19.12, ecu: 21.81,
  decel: 24.69, interv: 28.20, unit: 29.27, cut: 29.0, hold: 32.16, release: 35.11, acc: 37.03, drop: 38.54, pump: 40.90, build: 43.01, cycle: 45.85, vib: 48.56,
  fix: 50.48, f1: 51.32, f2: 53.05, f3: 54.31, lamp: 56.66, f4: 61.26, back: 64.3, ask: 65.33, fast: 65.7, next: 69.27, title: 70.4, end: 73.2,
};
const inW = (t, a, b) => seg(t, a, a + .4) * (1 - seg(t, b - .3, b));
const slowMo = t => t > T.slow && t < T.fast;
studioLights({ box: 10, env: .9, center: [-.5, 2, 0] });

// ---------- 2) MALZEMELER
const steel = M(0xc9ced6, { metalness: .9, roughness: .22 }), steelD = M(0x8c939e, { metalness: .85, roughness: .3 });
const alu = M(0xbac0c8, { metalness: .7, roughness: .45, bumpMap: noiseTexture(256, 3), bumpScale: 1.0 });
const cutM = M(0xffffff, { map: brushedTexture('#bfc6ce'), metalness: .6, roughness: .35, side: THREE.DoubleSide });
const iron = M(0x45494f, { metalness: .6, roughness: .55, bumpMap: noiseTexture(256, 4), bumpScale: 1.6 });
const black = M(0x16181b, { roughness: .5, metalness: .2 }), rubber = M(0x101113, { roughness: .92 });
const discM = M(0x9aa0a8, { metalness: .85, roughness: .38, bumpMap: noiseTexture(256, 14), bumpScale: .6, emissive: 0xff3a10, emissiveIntensity: 0 });
const caliperM = M(0xc4271c, { metalness: .35, roughness: .35 });
const padM = M(0x3a3430, { roughness: .9, bumpMap: noiseTexture(128, 10), bumpScale: 2 });
const toneM = M(0xb8bec6, { metalness: .9, roughness: .25, emissive: 0x62d6a0, emissiveIntensity: 0 });
const portM = M(0x0b0d10, { roughness: 1 });
const copperW = M(0xc46a32, { metalness: .85, roughness: .32, bumpMap: noiseTexture(128, 10), bumpScale: 1.5 });
const fluidM = M(0xe0a030, { emissive: 0xe0a030, emissiveIntensity: .6, roughness: .2 });

// ---------- 3) PARÇALAR
const W = V(1.0, -.4, 0), A = V(-1.9, 2.7, 0), MC = V(-2.0, 5.7, 0);
const ROAD_Y = W.y - 1.5;
// --- yol: asfalt + buz bölgesi (kayar doku)
const roadTex = (() => {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#2a2d31'; c.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 9000; i++) { const g = 30 + Math.random() * 45; c.fillStyle = `rgb(${g},${g + 2},${g + 5})`; c.fillRect(Math.random() * 1024, Math.random() * 256, 2, 2); }
  const gr = c.createLinearGradient(0, 0, 1024, 0); gr.addColorStop(0, 'rgba(190,225,255,0)'); gr.addColorStop(.3, 'rgba(190,225,255,.55)'); gr.addColorStop(.7, 'rgba(190,225,255,.55)'); gr.addColorStop(1, 'rgba(190,225,255,0)');
  c.fillStyle = gr; c.fillRect(0, 40, 1024, 176);
  c.fillStyle = '#e8e4d8'; for (let x = 0; x < 1024; x += 256) c.fillRect(x, 6, 140, 10);
  const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
})();
{
  const g = new THREE.Group();
  const road = new THREE.Mesh(new THREE.PlaneGeometry(14, 4), M(0xffffff, { map: roadTex, roughness: .35, metalness: .1 })); road.rotation.x = -Math.PI / 2; road.position.set(W.x, ROAD_Y, -.6); g.add(road);
  roadTex.repeat.set(2, 1); g.userData.road = road; part('road', g, V(0, 0, 0));
}
// --- tekerlek (eksen z; iç taraf kameraya bakar): lastik + diş blokları + yanak yazısı, alaşım jant
{
  const g = new THREE.Group();
  const prof = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI; prof.push(new THREE.Vector2(1.08 + .4 * Math.sin(a), -.42 * Math.cos(a))); }
  const tire = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), M(0x1b1c1f, { roughness: .88, bumpMap: noiseTexture(128, 20), bumpScale: .5 })); tire.rotation.x = Math.PI / 2; g.add(tire);
  for (let i = 0; i < 64; i++) { const a = i / 64 * 6.283; for (const zz of [-.18, .18]) { const tb = rbox(.12, .07, .28, .02, M(0x1b1c1f, { roughness: .95 })); tb.position.set(Math.cos(a) * 1.49, Math.sin(a) * 1.49, zz + (i % 2 ? .04 : -.04)); tb.rotation.z = a; g.add(tb); } }
  const tx = textTexture(1024, 128, null, [['205/55 R16 · M+S', 70, '#55585e', 512, 90, 'center']]); const sw = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.38, 64, 1, .5, 1.4), M(0xffffff, { map: tx, transparent: true, roughness: .9 })); sw.position.z = .43; g.add(sw);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, .62, 72, 1, true), M(0xb0b6be, { metalness: .9, roughness: .25, side: THREE.DoubleSide })); rim.rotation.x = Math.PI / 2; rim.position.z = -.08; g.add(rim);
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; const sp = rbox(.16, .9, .12, .05, M(0xc2c8cf, { metalness: .9, roughness: .2 })); sp.position.set(Math.cos(a) * .6, Math.sin(a) * .6, -.32); sp.rotation.z = a - Math.PI / 2; g.add(sp); }
  g.position.copy(W); part('wheel', g, V(0, 0, 0));
}
// --- disk (havalandırmalı: iki plaka + kanatçıklar), göbek, dişli halka (48 diş)
{
  const g = new THREE.Group();
  for (const z of [.02, .15]) { const pl = new THREE.Mesh(new THREE.RingGeometry(.38, .96, 72), discM); pl.position.z = z; pl.material.side = THREE.DoubleSide; g.add(pl); }
  const ed = new THREE.Mesh(new THREE.CylinderGeometry(.96, .96, .13, 72, 1, true), discM); ed.rotation.x = Math.PI / 2; ed.position.z = .085; g.add(ed);
  for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283; const v = rbox(.5, .03, .11, .01, iron); v.position.set(Math.cos(a) * .68, Math.sin(a) * .68, .085); v.rotation.z = a; g.add(v); }
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .2, 48), discM); hat.rotation.x = Math.PI / 2; hat.position.z = -.05; g.add(hat);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .2, 48), steelD); hub.rotation.x = Math.PI / 2; hub.position.z = .24; g.add(hub);
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + .3; const st = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .3, 12), steel); st.rotation.x = Math.PI / 2; st.position.set(Math.cos(a) * .2, Math.sin(a) * .2, .2); g.add(st); }
  const tone = new THREE.Mesh(gearGeo(48, .025, .1), toneM); tone.rotation.y = -Math.PI / 2; tone.position.z = .38; g.add(tone);
  const cv = new THREE.Mesh(new THREE.CylinderGeometry(.22, .3, .25, 32), steelD); cv.rotation.x = Math.PI / 2; cv.position.z = .55; g.add(cv);
  const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push(new THREE.Vector2(.12 + .1 * (1 - u) + .045 * Math.max(0, Math.sin(u * Math.PI * 6)), u * .7)); }
  const boot = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), rubber); boot.rotation.x = Math.PI / 2; boot.position.z = .68; g.add(boot);
  const ax = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 1.6, 16), steelD); ax.rotation.x = Math.PI / 2; ax.position.z = 1.9; g.add(ax);
  g.position.copy(W); g.userData.tone = tone; part('disc', g, V(0, 0, 0));
}
// --- kaliper (kayan tip): gövde ön yarısı kesitte saydamlaşır; piston + iki balata; banjo cıvatası; kızaklar
const CAL_A = Math.PI * .72, CAL = V(W.x + Math.cos(CAL_A) * .74, W.y + Math.sin(CAL_A) * .74, .085);
{
  const g = new THREE.Group(), fr = new THREE.Group();
  const bodyB = rbox(.78, .46, .3, .07, caliperM); bodyB.position.set(0, 0, -.2); g.add(bodyB);
  const bodyF = rbox(.78, .46, .34, .07, caliperM.clone()); bodyF.position.set(0, 0, .27); fr.add(bodyF);
  const bridge = rbox(.78, .1, .74, .04, caliperM); bridge.position.set(0, .23, .03); g.add(bridge);
  const pis = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .16, 32), steel); pis.rotation.x = Math.PI / 2; pis.position.z = .2; g.add(pis);
  const padI = rbox(.62, .32, .07, .03, padM); padI.position.z = .125; g.add(padI); const bpI = rbox(.64, .34, .02, .01, steelD); bpI.position.z = .165; g.add(bpI);
  const padO = rbox(.62, .32, .07, .03, padM); padO.position.z = -.125; g.add(padO);
  const banjo = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .14, 6), steel); banjo.position.set(.1, .2, .4); banjo.rotation.x = Math.PI / 2; g.add(banjo);
  for (const sx of [-1, 1]) { const pin = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .7, 12), steelD); pin.rotation.x = Math.PI / 2; pin.position.set(sx * .42, -.12, .03); g.add(pin); }
  const tx = textTexture(256, 64, null, [['FREN', 40, '#f2f2f0', 128, 46, 'center']]); const d = decal(.36, .09, tx); d.position.set(0, 0, .445); fr.add(d);
  fadeable(fr); g.add(fr); g.rotation.z = CAL_A - Math.PI / 2; g.position.copy(CAL);
  g.userData = { front: fr, pis, padI, padO }; part('caliper', g, V(0, 0, 0));
}
// --- aks taşıyıcı (porya) + amortisör (yay + gövde) + salıncak; hız sensörü porya üstünde
const SEN_A = Math.PI * .28, SEN = V(W.x + Math.cos(SEN_A) * .64, W.y + Math.sin(SEN_A) * .64, .38);
{
  const g = new THREE.Group();
  const ringK = new THREE.Mesh(new THREE.TorusGeometry(.84, .09, 12, 48), iron); ringK.position.set(W.x, W.y, .78); g.add(ringK);
  const brk = rbox(.12, .3, .3, .03, iron); brk.position.set(W.x + Math.cos(SEN_A) * .82, W.y + Math.sin(SEN_A) * .82, .6); brk.rotation.z = SEN_A - Math.PI / 2; g.add(brk);
  const up = rbox(.26, 1.1, .2, .06, iron); up.position.set(W.x + .25, W.y + 1.25, .8); up.rotation.z = -.2; g.add(up);
  const lo = rbox(.26, .7, .2, .06, iron); lo.position.set(W.x - .1, W.y - 1.05, .8); lo.rotation.z = .1; g.add(lo);
  const arm = rbox(2.2, .14, .26, .06, iron); arm.position.set(W.x - 1.2, W.y - 1.15, .75); arm.rotation.z = .08; g.add(arm);
  const bj = new THREE.Mesh(new THREE.SphereGeometry(.11, 16, 12), steelD); bj.position.set(W.x - .12, W.y - 1.18, .62); g.add(bj);
  const shock = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, 1.4, 24), black); shock.position.set(W.x + .45, W.y + 2.25, .62); shock.rotation.z = -.12; g.add(shock);
  const rodS = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .7, 12), steel); rodS.position.set(W.x + .6, W.y + 3.25, .62); rodS.rotation.z = -.12; g.add(rodS);
  const sp = spring(.24, 1.2, 7, .035, M(0xd8c23a, { metalness: .4, roughness: .4 })); sp.rotation.z = Math.PI / 2 - .12; sp.position.set(W.x + .55, W.y + 2.55, .62); g.add(sp);
  for (const y of [1.95, 3.15]) { const seat = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .04, 32), steelD); seat.position.set(W.x + .42 + (y - 1.95) * .12 * 1, W.y + y, .62); seat.rotation.z = -.12; g.add(seat); }
  // sensör: gövde + flanş + cıvata
  const sen = new THREE.Group(); const sb = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .34, 16), black); sb.position.y = .17; sen.add(sb);
  const fl = rbox(.2, .05, .14, .02, black); fl.position.y = .26; sen.add(fl); const bl = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .06, 6), steel); bl.position.set(.07, .3, 0); sen.add(bl);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .03, 16), M(0x2a6a4a, { emissive: 0x62d6a0, emissiveIntensity: 0 })); tip.position.y = .0; sen.add(tip);
  sen.position.set(W.x + Math.cos(SEN_A) * .645, W.y + Math.sin(SEN_A) * .645, .38); sen.rotation.z = SEN_A - Math.PI / 2; g.add(sen);
  const fadeL = [ringK, up, lo, arm, bj, brk]; fadeL.forEach(o => { o.material = o.material.clone(); o.material.transparent = true; });
  g.userData = { tip, fadeL }; part('knuckle', g, V(0, 0, 0));
}
// --- ABS ünitesi: alüminyum blok (ön yarı kesitte saydamlaşır), ECU, pompa motoru, valfler, akümülatör, pompa pistonu, delinmiş kanallar
const K = 1.25;
const bp = (x, y) => V(A.x + x * K, A.y + y * K, .006);
const CH = {
  c1: [[-.45, .55], [-.45, .42], [-.35, .38]], c2: [[-.35, -.04], [-.1, -.04], [-.1, .3], [.12, .55]], c3: [[-.1, .14], [.2, .14], [.2, .34]],
  c4: [[.2, -.04], [.5, -.04], [.5, -.1]], c5: [[.5, -.42], [.1, -.42]], c6: [[-.3, -.42], [-.62, -.42], [-.62, .4], [-.45, .5]],
};
const chC = {}; for (const k in CH) chC[k] = new THREE.CatmullRomCurve3(CH[k].map(([x, y]) => bp(x, y)), false, 'catmullrom', .05);
{
  const g = new THREE.Group(), fr = new THREE.Group();
  const bB = rbox(1.5 * K, 1.15 * K, .5 * K, .06, alu); bB.position.set(A.x, A.y, -.25 * K); g.add(bB);
  const bF = rbox(1.5 * K, 1.15 * K, .5 * K, .06, alu.clone()); bF.position.set(A.x, A.y, .25 * K); fr.add(bF);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.42 * K, 1.07 * K), cutM); face.position.set(A.x, A.y, .002); g.add(face);
  for (const k in chC) { const m = new THREE.Mesh(new THREE.TubeGeometry(chC[k], 48, .045 * K, 10, false), portM); m.scale.z = .02; m.position.z = .004; g.add(m); }
  for (const [x, y, r] of [[-.35, .15, .1], [.2, .15, .1], [.5, -.27, .11], [-.1, -.42, .085]]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(r * 2 * K, (x === -.1 ? .5 : .46) * K), portM); if (x === -.1) b.rotation.z = Math.PI / 2; b.position.copy(bp(x, y)); b.position.z = .004; g.add(b); }
  // üst yüz: 2 giriş + 4 çıkış ağzı (somunlu)
  const ports = [[-.45, 0], [-.6, .25], [.12, 0], [.32, 0], [.48, -.15], [.48, .15]];
  ports.forEach(([x, z]) => { const nut = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .08, 6), steel); nut.position.set(A.x + x * K, A.y + .6 * K, z * K); g.add(nut); });
  // ECU (sol) + konnektör
  const ecu = rbox(.62 * K, 1.1 * K, 1.0 * K, .06, black); ecu.position.set(A.x - 1.08 * K, A.y, 0); g.add(ecu);
  const conn = rbox(.2, .5 * K, .5 * K, .04, M(0x2a2f36, { roughness: .5 })); conn.position.set(A.x - 1.45 * K, A.y + .1, .2); g.add(conn);
  const lid = rbox(.5 * K, .9 * K, .04, .02, M(0x22262b, { roughness: .45 })); lid.position.set(A.x - 1.08 * K, A.y, .51 * K); g.add(lid);
  const tx = textTexture(256, 512, null, [['ABS', 80, '#e39a35', 128, 160, 'center'], ['ECU', 52, '#e8f2ee', 128, 240, 'center']]); const d = decal(.36 * K, .72 * K, tx); d.position.set(A.x - 1.08 * K, A.y, .535 * K); g.add(d);
  // pompa motoru (alt)
  const mot = new THREE.Mesh(new THREE.CylinderGeometry(.3 * K, .3 * K, .55 * K, 32), black); mot.position.set(A.x - .1 * K, A.y - .9 * K, 0); g.add(mot);
  for (let i = 0; i < 6; i++) { const rb = new THREE.Mesh(new THREE.TorusGeometry(.3 * K, .012, 6, 32), steelD); rb.rotation.x = Math.PI / 2; rb.position.set(A.x - .1 * K, A.y - (.7 + i * .07) * K, 0); g.add(rb); }
  // valfler (giriş: normalde açık, çıkış: normalde kapalı): gövde + bobin + armatür + yay + bilye
  const mkValve = (x, y) => {
    const v = new THREE.Group();
    const coil = new THREE.Mesh(new THREE.TorusGeometry(.12 * K, .045 * K, 10, 28), copperW); coil.rotation.x = Math.PI / 2; coil.position.y = .24 * K; v.add(coil);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(.06 * K, .06 * K, .3 * K, 20), steel); arm.position.y = .14 * K; v.add(arm);
    const sp = spring(.05 * K, .16 * K, 5, .01, steel); sp.rotation.z = Math.PI / 2; sp.position.y = .38 * K; v.add(sp);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(.04 * K, 16, 12), steel); ball.position.y = -.03 * K; v.add(ball);
    const seat = new THREE.Mesh(new THREE.TorusGeometry(.045 * K, .015 * K, 8, 24), steelD); seat.rotation.x = Math.PI / 2; seat.position.y = -.08 * K; v.add(seat);
    v.position.copy(bp(x, y)); v.position.z = .02; g.add(v); v.userData = { arm, ball, coil }; return v;
  };
  g.userData.iv = mkValve(-.35, .1); g.userData.ov = mkValve(.2, .1);
  // akümülatör: piston + yay
  const acP = new THREE.Mesh(new THREE.CylinderGeometry(.095 * K, .095 * K, .08 * K, 24), steel); acP.position.copy(bp(.5, -.12)); acP.position.z = .02; g.add(acP);
  const acS = spring(.07 * K, .26 * K, 5, .012, steel); acS.rotation.z = Math.PI / 2; acS.position.copy(bp(.5, -.32)); acS.position.z = .02; g.add(acS);
  // pompa pistonu + eksantrik
  const pp = new THREE.Mesh(new THREE.CylinderGeometry(.07 * K, .07 * K, .3 * K, 20), steel); pp.rotation.z = Math.PI / 2; pp.position.copy(bp(-.1, -.42)); pp.position.z = .02; g.add(pp);
  const ecc = new THREE.Mesh(new THREE.CylinderGeometry(.09 * K, .09 * K, .1 * K, 24), steelD); ecc.rotation.x = Math.PI / 2; ecc.position.copy(bp(.12, -.56)); ecc.position.z = .02; g.add(ecc);
  fadeable(fr); g.add(fr); g.userData.front = fr; g.userData.acP = acP; g.userData.acS = acS; g.userData.pp = pp; g.userData.ecc = ecc;
  part('abs', g, V(0, 0, 0));
}
// --- servo (vakum) + ana merkez + depo + pedal
{
  const g = new THREE.Group();
  const bo = new THREE.Mesh(new THREE.CylinderGeometry(.78, .78, .5, 64), black); bo.rotation.z = Math.PI / 2; bo.position.set(MC.x - .3, MC.y, 0); g.add(bo);
  for (const x of [-.52, -.08]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(.78, .03, 8, 64), steelD); rim.rotation.y = Math.PI / 2; rim.position.set(MC.x + x, MC.y, 0); g.add(rim); }
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(MC.x - .2, MC.y + .55, .45), V(MC.x - .1, MC.y + 1.0, .6), V(MC.x + .5, MC.y + 1.2, .5)]), 24, .05, 8, false), rubber); g.add(hose);
  const mcb = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, 1.05, 32), alu); mcb.rotation.z = Math.PI / 2; mcb.position.set(MC.x + .6, MC.y, 0); g.add(mcb);
  const flange = rbox(.08, .5, .5, .03, alu); flange.position.set(MC.x + .08, MC.y, 0); g.add(flange);
  const res = rbox(.8, .32, .42, .06, M(0xf2f2ea, { transparent: true, opacity: .55, roughness: .3 })); res.position.set(MC.x + .6, MC.y + .4, 0); g.add(res);
  const resF = new THREE.Mesh(new THREE.BoxGeometry(.72, .2, .36), M(0xe0a030, { transparent: true, opacity: .75, emissive: 0x8a5a00, emissiveIntensity: .3 })); resF.position.set(MC.x + .6, MC.y + .36, 0); g.add(resF);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .1, 24), M(0xe0c020, { roughness: .4 })); cap.position.set(MC.x + .45, MC.y + .6, 0); g.add(cap);
  const tx = textTexture(256, 64, null, [['MAX ─', 30, '#3a4048', 128, 30, 'center'], ['MIN ─', 30, '#3a4048', 128, 60, 'center']]); const d = decal(.3, .08, tx); d.position.set(MC.x + .85, MC.y + .4, .215); g.add(d);
  for (const x of [.35, .75]) { const pt = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .12, 6), steel); pt.position.set(MC.x + x, MC.y - .24, 0); g.add(pt); }
  const pr = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .7, 12), steel); pr.rotation.z = Math.PI / 2; pr.position.set(MC.x - .9, MC.y, 0); g.add(pr);
  part('mc', g, V(0, 0, 0));
  const pd = new THREE.Group(); const armP = rbox(.08, 1.7, .08, .03, steelD); armP.position.y = -.85; pd.add(armP);
  const pad = rbox(.42, .12, .3, .04, rubber); pad.position.set(-.05, -1.72, 0); pd.add(pad);
  for (let i = 0; i < 4; i++) { const gr = rbox(.4, .015, .3, .005, M(0x2a2c30)); gr.position.set(-.05, -1.66 + i * .0, 0); }
  const piv = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .3, 16), steel); piv.rotation.x = Math.PI / 2; pd.add(piv);
  pd.position.set(MC.x - 1.3, MC.y + .6, 0); part('pedal', pd, V(0, 0, 0));
}
// --- borular: ana merkez → ABS (2), ABS → kaliper (çelik + esnek hortum), ABS → diğer 3 teker; sensör kablosu → ECU
const yTop = A.y + .6 * K + .04;
const lMC1 = new THREE.CatmullRomCurve3([V(MC.x + .35, MC.y - .3, 0), V(MC.x + .35, MC.y - .9, 0), V(A.x - .45 * K + .2, A.y + 1.6, 0), V(A.x - .45 * K, yTop + .35, 0), V(A.x - .45 * K, yTop, 0)]);
const lMC2 = new THREE.CatmullRomCurve3([V(MC.x + .75, MC.y - .3, 0), V(MC.x + .75, MC.y - 1.1, .1), V(A.x - .6 * K + .5, A.y + 1.5, .3), V(A.x - .6 * K, yTop + .3, .25 * K), V(A.x - .6 * K, yTop, .25 * K)]);
const lW = new THREE.CatmullRomCurve3([V(A.x + .12 * K, yTop, 0), V(A.x + .12 * K, yTop + .3, 0), V(A.x + 1.2, A.y + 1.0, .2), V(W.x - .3, W.y + 1.95, .65), V(W.x - .5, W.y + 1.45, .7)]);
const lH = new THREE.CatmullRomCurve3([V(W.x - .5, W.y + 1.45, .7), V(W.x - .62, W.y + 1.15, .62), V(CAL.x + .05, CAL.y + .38, .5), V(CAL.x + .02, CAL.y + .2, .49)]);
const others = [[.32, 0], [.48, -.15], [.48, .15]].map(([x, z], i) => { const h = yTop + .2 + i * .24, x2 = A.x + x * K + .02; return new THREE.CatmullRomCurve3([V(A.x + x * K, yTop, z * K), V(A.x + x * K, h - .05, z * K), V(A.x + x * K + .08, h, z * K - .1), V(x2, h, z * K - .6), V(x2, h, -2.8)], false, 'catmullrom', .1); });
const sCab = new THREE.CatmullRomCurve3([V(SEN.x + Math.cos(SEN_A) * .32, SEN.y + Math.sin(SEN_A) * .32, .38), V(W.x + .7, W.y + .9, .55), V(W.x + .3, W.y + 1.6, .85), V(W.x - .4, W.y + 2.3, .95), V(A.x + .2, A.y - .9, .9), V(A.x - 1.45 * K, A.y + .1, .45)]);
const pMC = fluidPipe(lMC1, .05), pW = fluidPipe(lW, .05), pH = fluidPipe(lH, .07, { wall: 0x2a2c30 });
{ const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.TubeGeometry(lMC2, 64, .04, 10, false), steel)); for (const c of others) g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 48, .04, 10, false), steel)); part('lines', g, V(0, 0, 0)); }
const cSen = energyCable(sCab, .035, { color: 0x1a1c1f, glow: '#7af0c0' });
clashCheck([['mc1', lMC1, .05], ['mc2', lMC2, .04], ['wheelLine', lW, .05], ['hose', lH, .07], ['sensorCable', sCab, .035], ...others.map((c, i) => ['other' + i, c, .04])]);
// kanal içi sıvı akışları (ABS ünitesi kesitinde)
const chF = {}; for (const k in chC) chF[k] = makeFlow(16, fluidM, .028, obj);
const smoke = makeFlow(24, M(0xd8dce0, { transparent: true, opacity: .35, roughness: 1, depthWrite: false }), .12, obj);
const sparks = makeFlow(14, M(0xffe08a, { emissive: 0xffc040, emissiveIntensity: 2 }), .015, obj);
enableShadows(rig);

// ---------- 4) DİNAMİK: araç hızı, teker hızı, basınç, valfler
const carV = t => t < T.slow ? 1 : t < T.fast ? .5 : 1;                       // görsel ölçek
function phase(t) {      // 'build' | 'hold' | 'release' | 'pump' | 'none' | 'lock'
  if (t > T.pedal && t < T.lock) return 'build';
  if (t > T.lock && t < T.sensor) return 'lock';
  if (t > T.decel && t < T.hold) return 'build';
  if (t > T.hold && t < T.release) return 'hold';
  if (t > T.release && t < T.pump) return 'release';
  if (t > T.pump && t < T.build) return 'pump';
  if (t > T.build && t < T.cycle) return 'build';
  if (t > T.cycle && t < T.fix) { const p = ((t - T.cycle) * 1.6) % 1; return p < .3 ? 'build' : p < .45 ? 'hold' : p < .75 ? 'release' : 'pump'; }
  if (t < T.slow) { const p = (t * 3) % 1; return p < .3 ? 'build' : p < .45 ? 'hold' : p < .75 ? 'release' : 'pump'; }
  return 'none';
}
function pressure(t) {
  if (t > T.pedal && t < T.lock) return .65 * seg(t, T.pedal + .4, T.caliper + .5);
  if (t > T.lock && t < T.sensor) return 1;
  if (t > T.decel && t < T.hold) return .5 + .45 * seg(t, T.decel, T.unit + 1.5);
  if (t > T.hold && t < T.release) return .95;
  if (t > T.release && t < T.pump) return .95 - .6 * seg(t, T.release + .3, T.drop + .3);
  if (t > T.pump && t < T.build) return .35;
  if (t > T.build && t < T.cycle) return .35 + .55 * seg(t, T.build + .2, T.cycle - .3);
  if ((t > T.cycle && t < T.fix) || t < T.slow) { const f = t < T.slow ? 3 : 1.6, p = ((t - T.cycle) * f) % 1; return p < .3 ? .45 + .5 * p / .3 : p < .45 ? .95 : p < .75 ? .95 - .5 * (p - .45) / .3 : .45; }
  return 0;
}
const slipAt = t => { const p = pressure(t); return phase(t) === 'lock' ? 1 : Math.max(0, (p - .55) * 1.6); };
const wheelW = t => (slowMo(t) ? .9 : 7) * (1 - Math.min(1, slipAt(t))) * (t > T.sensor && t < T.decel ? 1.0 : 1);
const aW = angleFrom(wheelW, 60);
const roadX = angleFrom(t => (slowMo(t) ? .9 : 7) * 1.5 * (t > T.lock && t < T.sensor ? .8 : 1), 60);

// ---------- 5) KAMERA, ETİKETLER, KAPLAMA
const at = (k, v) => () => P[k].localToWorld(v.clone().sub(P[k].userData.base));
const Wv = v => () => v.clone().applyMatrix4(obj.matrixWorld);
const SIDE = [.45, .3, 1];
const camAt = makeCam([
  [0, [-.4, 2.1, 0], 16.0, DIR0], [T.slow, [-.5, 2.3, 0], 15.0, DIR0],
  [T.pedal + .5, [MC.x - .5, MC.y - .2, 0], 4.8, DIR0], [T.flow + .4, [-1.0, 3.0, 0], 9.6, DIR0], [T.caliper + .5, [CAL.x, CAL.y, .1], 2.4, [Math.cos(CAL_A) * .8, Math.sin(CAL_A) * .8 + .3, .75]],
  [T.lock + .5, [W.x - .4, W.y - .6, 0], 8.0, DIR0], [T.sensor - .3, [W.x - .4, W.y - .6, 0], 8.2, DIR0],
  [T.sensor + .6, [SEN.x - .1, SEN.y - .1, .38], 2.2, [.25, .35, 1]], [T.signal - .2, [SEN.x - .05, SEN.y - .05, .38], 1.7, [.25, .35, 1]], [T.signal + .7, [W.x - .2, W.y + 1.4, .5], 5.2, DIR0],
  [T.ecu + .5, [A.x - 1.1 * K, A.y, .3], 3.6, DIR0], [T.decel + .4, [A.x - .4, A.y - .5, .3], 6.0, DIR0], [T.unit - .3, [A.x, A.y - .3, 0], 4.8, DIR0],
  [T.unit + .7, [A.x, A.y, 0], 3.3, DIR0], [T.hold + .4, [A.x - .35 * K, A.y + .1, 0], 1.9, DIR0], [T.release + .4, [A.x + .3 * K, A.y, 0], 2.1, DIR0],
  [T.acc + .3, [A.x + .4 * K, A.y - .2, 0], 2.1, DIR0], [T.drop + .4, [W.x, W.y - .3, 0], 6.0, DIR0], [T.pump + .5, [A.x + .1, A.y - .35 * K, 0], 2.4, DIR0],
  [T.build + .4, [A.x, A.y, 0], 3.2, DIR0], [T.cycle + .6, [-.4, 2.0, 0], 12.5, DIR0], [T.vib + .3, [MC.x - 1.3, MC.y - .5, 0], 3.8, DIR0],
  [T.fix + .7, [-.4, -.7, 0], 14.5, DIR0], [T.lamp + .4, [SEN.x - .1, SEN.y - .1, .38], 2.4, [.25, .35, 1]], [T.f4 + .4, [W.x - .1, W.y + 1.2, .5], 5.8, DIR0],
  [T.back + .6, [-.4, 2.1, 0], 15.5, DIR0], [T.ask + .5, [-.4, 4.4, 0], 18.5, DIR0], [T.title - .3, [-.4, 4.2, 0], 18.0, DIR0], [T.end, [-.4, 2.2, 0], 16.0, DIR0],
]);
const LAB = [
  ['FREN PEDALI', at('pedal', V(MC.x - 1.35, MC.y - 1.1, .15)), T.pedal + .3, T.flow - .1, -300, 160],
  ['VAKUM SERVO', at('mc', V(MC.x - .3, MC.y + .6, .4)), T.pedal + .7, T.flow - .1, -360, -220],
  ['ANA MERKEZ + DEPO', at('mc', V(MC.x + .8, MC.y + .45, .2)), T.pedal + 1.1, T.flow - .1, 120, -220],
  ['FREN HİDROLİĞİ', Wv(lMC1.getPointAt(.45)), T.flow + .4, T.caliper - .1, 140, 60],
  ['KALİPER PİSTONU', at('caliper', V(CAL.x, CAL.y, .3)), T.caliper + .6, T.lock - .1, 140, -200],
  ['BALATA + DİSK', at('caliper', V(CAL.x + .1, CAL.y - .25, .1)), T.caliper + 1.0, T.lock - .1, 120, 180],
  ['KİLİTLİ TEKER', at('wheel', V(W.x + .9, W.y + 1.2, .45)), T.lock + .6, T.sensor - .2, 100, -240],
  ['DİŞLİ HALKA', at('disc', V(W.x + .3, W.y + .37, .4)), T.sensor + .7, T.signal - .1, -380, 200],
  ['HIZ SENSÖRÜ', at('knuckle', V(SEN.x + .1, SEN.y + .15, .4)), T.sens2 + .2, T.signal - .1, 100, -200],
  ['SİNYAL KABLOSU', Wv(sCab.getPointAt(.45)), T.signal + .6, T.ecu - .1, 120, -120],
  ['ABS BEYNİ (ECU)', at('abs', V(A.x - 1.08 * K, A.y + .3, .55 * K)), T.ecu + .5, T.decel - .1, -60, -260],
  ['GİRİŞ VALFİ', at('abs', bp(-.35, .34)), T.unit + .8, T.release - .1, -360, -200],
  ['ÇIKIŞ VALFİ', at('abs', bp(.2, .34)), T.unit + 1.4, T.release - .1, 120, -230],
  ['AKÜMÜLATÖR', at('abs', bp(.5, -.15)), T.acc + .2, T.pump - .1, 120, 160],
  ['POMPA', at('abs', bp(-.1, -.42)), T.pump + .5, T.build - .1, -320, 180],
  ['SENSÖR + KABLO + PAS', at('knuckle', V(SEN.x + .1, SEN.y + .15, .4)), T.lamp + .9, T.f4 - .1, 100, -220],
];
const SUBS = [
  [T.pedal, T.caliper, 'PEDAL → ANA MERKEZ → HİDROLİK'], [T.caliper, T.lock, 'BALATALAR DİSKİ SIKAR'], [T.lock, T.steer, 'SERT FREN → TEKER KİLİTLENİR'], [T.steer, T.sensor, 'KAYAN LASTİK YOLU TUTMAZ'],
  [T.signal, T.ecu, 'HER DİŞ = BİR SİNYAL'], [T.decel, T.unit, 'BİR TEKER ANİDEN YAVAŞLIYOR!'],
  [T.hold, T.release, 'GİRİŞ VALFİ KAPANIR → BASINÇ SABİT'], [T.release, T.drop, 'ÇIKIŞ VALFİ AÇILIR → AKÜMÜLATÖRE'], [T.drop, T.pump, 'BASINÇ DÜŞER → TEKER DÖNER'],
  [T.pump, T.build, 'POMPA HİDROLİĞİ GERİ BASAR'], [T.build, T.cycle, 'GİRİŞ VALFİ AÇILIR → BASINÇ ARTAR'], [T.cycle, T.vib, 'SANİYEDE 15 KEZE KADAR'], [T.vib, T.fix, 'PEDALDAKİ TİTREŞİM = ABS'],
];
function drawSkid(c, t, a) {      // kuşbakışı: kilitli teker düz kayar
  if (a < .01) return; c.globalAlpha = a;
  const x0 = 620, y0 = 180, w = 400, h = 330; c.fillStyle = 'rgba(8,16,14,.92)'; c.fillRect(x0, y0, w, h); c.strokeStyle = '#e8f2ee'; c.lineWidth = 3; c.strokeRect(x0, y0, w, h);
  c.font = `bold 22px ${FONT}`; c.fillStyle = '#9fb3ad'; c.fillText('KUŞBAKIŞI', x0 + 14, y0 + 30);
  c.fillStyle = 'rgba(190,225,255,.25)'; c.fillRect(x0 + 20, y0 + 50, w - 40, h - 90);
  const k = seg(t, T.steer, T.steer + 2.2);
  c.fillStyle = '#e39a35'; c.beginPath(); c.moveTo(x0 + 300, y0 + 120); c.lineTo(x0 + 325, y0 + 170); c.lineTo(x0 + 275, y0 + 170); c.fill();      // engel
  c.setLineDash([10, 8]); c.strokeStyle = '#62d6a0'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 + 60, y0 + 160); c.quadraticCurveTo(x0 + 220, y0 + 160, x0 + 300, y0 + 240); c.stroke(); c.setLineDash([]);
  const cx = x0 + 60 + 230 * k, cy = y0 + 145; c.save(); c.translate(cx, cy); c.rotate(.0); c.fillStyle = '#e8f2ee'; c.fillRect(-30, -14, 60, 28); c.restore();
  c.strokeStyle = '#ff6a5a'; c.lineWidth = 4; c.beginPath(); c.moveTo(x0 + 60, y0 + 145); c.lineTo(cx - 30, cy); c.stroke();
  c.font = `bold 22px ${FONT}`; c.fillStyle = '#ff6a5a'; c.fillText('KİLİTLİ: DÜZ KAYAR', x0 + 20, y0 + h - 16); c.fillStyle = '#62d6a0'; c.fillText('DİREKSİYON', x0 + 250, y0 + h - 44);
  c.globalAlpha = 1;
}
function drawWheels(c, t, a) {      // dört tekerin hızı
  if (a < .01) return; c.globalAlpha = a;
  const x0 = 620, y0 = 180, w = 400, h = 300; c.fillStyle = 'rgba(8,16,14,.92)'; c.fillRect(x0, y0, w, h); c.strokeStyle = '#e8f2ee'; c.lineWidth = 3; c.strokeRect(x0, y0, w, h);
  c.font = `bold 22px ${FONT}`; c.fillStyle = '#9fb3ad'; c.fillText('TEKER HIZLARI', x0 + 14, y0 + 30);
  const d = seg(t, T.decel, T.interv), names = ['ÖN SOL', 'ÖN SAĞ', 'ARKA SOL', 'ARKA SAĞ'];
  names.forEach((n, i) => { const v = i === 1 ? 1 - .75 * d : 1 - .05 * d, y = y0 + 60 + i * 56; c.fillStyle = '#e8f2ee'; c.font = `bold 22px ${FONT}`; c.fillText(n, x0 + 16, y + 26);
    c.fillStyle = 'rgba(232,242,238,.15)'; c.fillRect(x0 + 150, y + 6, 230, 26); c.fillStyle = i === 1 && d > .3 ? '#ff6a5a' : '#62d6a0'; c.fillRect(x0 + 150, y + 6, 230 * v, 26); });
  c.globalAlpha = 1;
}
function drawPhase(c, t, a) {
  if (a < .01) return; c.globalAlpha = a; const ph = phase(t), L = [['build', 'ARTAR'], ['hold', 'SABİT'], ['release', 'DÜŞER'], ['pump', 'POMPA']];
  c.font = `bold 24px ${FONT}`; c.fillStyle = 'rgba(8,16,14,.92)'; c.fillRect(56, 236, 520, 92); c.strokeStyle = '#e8f2ee'; c.lineWidth = 3; c.strokeRect(56, 236, 520, 92);
  c.fillStyle = '#9fb3ad'; c.fillText('BASINÇ', 72, 266);
  L.forEach(([k, n], i) => { const on = ph === k; c.fillStyle = on ? (k === 'release' ? '#7cc4ff' : k === 'hold' ? '#e39a35' : k === 'pump' ? '#b28cff' : '#ff6a5a') : 'rgba(232,242,238,.15)'; c.fillRect(72 + i * 124, 280, 112, 36); c.fillStyle = on ? '#07120e' : '#e8f2ee'; c.fillText(n, 82 + i * 124, 306); });
  c.globalAlpha = 1;
}
function drawLamp(c, t, a) {
  if (a < .01) return; c.globalAlpha = a; const x = 820, y = 330, on = Math.sin(t * 8) > -.3;
  c.fillStyle = 'rgba(8,16,14,.92)'; c.fillRect(x - 160, y - 140, 320, 280); c.strokeStyle = '#e8f2ee'; c.lineWidth = 3; c.strokeRect(x - 160, y - 140, 320, 280);
  c.strokeStyle = on ? '#ffb020' : '#5a4a20'; c.lineWidth = 10; c.beginPath(); c.arc(x, y - 10, 70, 0, 6.283); c.stroke();
  c.beginPath(); c.arc(x, y - 10, 92, -2.4, -.74); c.stroke(); c.beginPath(); c.arc(x, y - 10, 92, .74, 2.4); c.stroke();
  c.font = `bold 52px ${FONT}`; c.fillStyle = on ? '#ffb020' : '#5a4a20'; const w = c.measureText('ABS').width; c.fillText('ABS', x - w / 2, y + 8);
  c.font = `bold 22px ${FONT}`; c.fillStyle = '#e8f2ee'; const s = 'FREN VAR, ABS YOK', w2 = c.measureText(s).width; c.fillText(s, x - w2 / 2, y + 122); c.globalAlpha = 1;
}
const O = {
  badge: ['ÇOK HIZLI. ZAMANI YAVAŞLATIYORUZ...', T.badge, T.pedal],
  slow: [T.slow + .4, T.fast - .3, 'YAVAŞ ÇEKİM ×30'], fast: 'TAM FREN · BUZ',
  title: ['ABS FREN', 'NASIL ÇALIŞIR?', T.title],
  extra: (c, t) => {
    const m = (a, b) => seg(t, a, a + .3) * (1 - seg(t, b - .3, b));
    if (t < T.pedal) {
      c.globalAlpha = 1 - seg(t, T.slow + .8, T.pedal);
      c.font = `bold 56px ${FONT}`; const s1 = 'BUZDA TAM FREN!', w1 = c.measureText(s1).width;
      c.fillStyle = 'rgba(8,16,14,.92)'; c.fillRect(540 - w1 / 2 - 30, 150, w1 + 60, 150); c.strokeStyle = '#e8f2ee'; c.lineWidth = 3; c.strokeRect(540 - w1 / 2 - 30, 150, w1 + 60, 150);
      c.fillStyle = '#e8f2ee'; c.fillText(s1, 540 - w1 / 2, 220);
      c.font = `bold 34px ${FONT}`; const s2 = 'DİREKSİYON NEDEN HÂLÂ DÖNÜYOR?'; const w2 = c.measureText(s2).width; c.fillStyle = '#7cc4ff'; c.fillText(s2, 540 - w2 / 2, 272); c.globalAlpha = 1;
      if (Math.sin(t * 18) > 0) { c.font = `bold 40px ${FONT}`; c.fillStyle = '#ffb020'; c.fillText('ABS', 900, 360); }
    }
    drawSection(c, t, 1, 'NORMAL FREN', T.pedal, T.lock - .1); drawSection(c, t, 2, 'KİLİTLENME', T.lock, T.sensor - .1); drawSection(c, t, 3, 'SENSÖR', T.sensor, T.unit - .1); drawSection(c, t, 4, 'ABS ÜNİTESİ', T.unit, T.fix - .1);
    if (t > T.pedal && t < T.lock) drawMeter(c, 640, 200, 'KALİPER BASINCI', pressure(t) * 100, 100, '%', '#e39a35', m(T.pedal + .5, T.lock));
    drawSkid(c, t, m(T.steer, T.sensor));
    if (t > T.signal && t < T.ecu + .3) drawGraph(c, t, 600, 180, 420, 260, T.signal, 2.6, [['SENSÖR SİNYALİ', '#62d6a0', tt => Math.sin((tt - T.signal) * 2 * Math.PI * 4) > 0 ? .85 : .15]], 'SİNYAL (DİŞ GEÇTİKÇE)', m(T.signal, T.ecu + .3));
    drawWheels(c, t, m(T.ecu + .3, T.unit));
    if (t > T.unit && t < T.fix) { drawPhase(c, t, m(T.unit, T.fix));
      drawGraph(c, t, 60, 1190, 960, 330, T.unit, T.fix - T.unit, [['ARAÇ', '#e8f2ee', tt => .9 - .5 * (tt - T.unit) / (T.fix - T.unit)], ['TEKER', '#62d6a0', tt => (.9 - .5 * (tt - T.unit) / (T.fix - T.unit)) * (1 - .55 * slipAt(tt))], ['BASINÇ', '#e39a35', tt => pressure(tt)]], 'HIZ VE BASINÇ', m(T.unit, T.fix)); }
    drawChecklist(c, t, 'NE YAPMALI?', [['✗ PEDALI POMPALAMA', T.f1], ['SONUNA KADAR BAS, BIRAKMA', T.f2], ['DİREKSİYONLA KAÇ', T.f3], ['IŞIK: SENSÖR + KABLO + PAS', T.f4]], 1080, T.back + .4);
    drawLamp(c, t, m(T.lamp, T.f4 + .8));
    drawQuestion(c, t, T.ask, ["ABS'NİN PEDALDA", 'TİTREDİĞİNİ HİSSETTİN Mİ?'], ['A) EVET, BUZDA/KARDA', 'B) EVET, ANİ FRENDE', 'C) HİÇ HİSSETMEDİM'], ['DEBRİYAJ NEDEN KAÇIRIR?', T.next], T.title - .3);
    const s = SUBS.find(([a, b]) => t > a && t < b);
    if (s) { const a = m(s[0], s[1]); c.globalAlpha = a; c.font = `bold 32px ${FONT}`; const w = c.measureText(s[2]).width; c.fillStyle = 'rgba(8,16,14,.9)'; c.fillRect(540 - w / 2 - 22, 1560, w + 44, 60); c.strokeStyle = '#62d6a0'; c.lineWidth = 3; c.strokeRect(540 - w / 2 - 22, 1560, w + 44, 60); c.fillStyle = '#e8f2ee'; c.fillText(s[2], 540 - w / 2, 1601); c.globalAlpha = 1; }
  },
};

// ---------- 6) KARE
function update(t) {
  for (const k in P) P[k].position.copy(P[k].userData.base);
  const cut = seg(t, T.cut, T.cut + .6) * (1 - seg(t, T.back, T.back + .6));
  setOpacity(P.abs.userData.front, 1 - cut);
  setOpacity(P.caliper.userData.front, 1 - inW(t, T.caliper - .2, T.lock + .2));
  // teker + disk dönüşü, yol kayması
  const aw = aW(t); P.wheel.children[0].rotation.z = -aw; P.disc.children[0].rotation.z = -aw;
  roadTex.offset.x = roadX(t) * .05;
  const p = pressure(t), ph = phase(t);
  // kaliper sıkma
  const cd = P.caliper.children[0].userData; cd.pis.position.z = .2 - .03 * p; cd.padI.position.z = .125 - .02 * p; cd.padO.position.z = -.125 + .02 * p;
  discM.emissiveIntensity = .5 * inW(t, T.lock, T.sensor);
  // pedal: basılı + titreşim
  const press = (t > T.pedal && t < T.sensor) || (t > T.decel && t < T.fix) || t < T.slow ? 1 : 0;
  const vib = (t > T.cycle && t < T.fix) || t < T.slow ? .03 * Math.sin(t * 60) : 0;
  P.pedal.rotation.z = -.35 * seg(t, T.pedal, T.pedal + .5) * press - (t < T.slow ? .35 : 0) + vib;
  // ABS ünitesi: valfler, akümülatör, pompa
  const ud = P.abs.children[0].userData;
  const ivClosed = ph === 'hold' || ph === 'release' || ph === 'pump', ovOpen = ph === 'release';
  ud.iv.userData.arm.position.y = (ivClosed ? .08 : .14) * K; ud.iv.userData.ball.position.y = (ivClosed ? -.06 : -.01) * K;
  ud.ov.userData.arm.position.y = (ovOpen ? .2 : .14) * K; ud.ov.userData.ball.position.y = (ovOpen ? .0 : -.06) * K;
  ud.iv.userData.coil.material.emissive && (ud.iv.userData.coil.material.emissiveIntensity = 0);
  const accFill = ph === 'release' ? seg(t % 100, 0, 0) : 0;
  const accY = t > T.release && t < T.build ? -.12 - .14 * seg(t, T.release + .3, T.drop) * (1 - seg(t, T.pump + .2, T.build - .2)) : (ph === 'release' ? -.2 : -.12);
  ud.acP.position.y = A.y + accY * K; ud.acS.scale.y = 1 - (-.12 - accY) * 2.5;
  const pumpOn = ph === 'pump' || (t > T.pump && t < T.build);
  ud.pp.position.x = A.x + (-.1 + (pumpOn ? .05 * Math.sin(t * 14) : 0)) * K; ud.ecc.rotation.z = pumpOn ? t * 14 : 0;
  // akışlar
  const flowMain = ph === 'build' ? 1 : 0;
  pMC.userData.set(t, .35, flowMain || ph === 'pump' ? (ph === 'pump' ? -1 : 1) : 0, p);
  pW.userData.set(t, .35, ph === 'build' ? 1 : ph === 'release' ? -1 : 0, p);
  pH.userData.set(t, .35, ph === 'build' ? 1 : ph === 'release' ? -1 : 0, p);
  const showCh = cut > .3;
  chF.c1(t, (i, u) => chC.c1.getPointAt(u), .5, showCh && ph === 'build' ? 16 : 0);
  chF.c2(t, (i, u) => chC.c2.getPointAt(u), .5, showCh && ph === 'build' ? 16 : 0);
  chF.c3(t, (i, u) => chC.c3.getPointAt(u), .5, showCh && ph === 'release' ? 16 : 0);
  chF.c4(t, (i, u) => chC.c4.getPointAt(u), .5, showCh && ph === 'release' ? 16 : 0);
  chF.c5(t, (i, u) => chC.c5.getPointAt(u), .5, showCh && ph === 'pump' ? 16 : 0);
  chF.c6(t, (i, u) => chC.c6.getPointAt(u), .5, showCh && ph === 'pump' ? 16 : 0);
  // sensör sinyali + dişli halka parlaması
  const sigOn = (t > T.sens2 && t < T.decel) || (t > T.lamp && t < T.f4 + .5);
  cSen.userData.set(t, sigOn ? 1 : (t > T.unit && t < T.fix ? 1 : 0), .9, 1);
  toneM.emissiveIntensity = .35 * inW(t, T.sensor, T.signal + .5);
  const kf = 1 - .8 * Math.max(inW(t, T.sensor, T.signal + .3), inW(t, T.lamp, T.f4)); P.knuckle.children[0].userData.fadeL.forEach(o => { o.material.opacity = kf; o.material.depthWrite = kf > .9; });
  P.knuckle.children[0].userData.tip.material.emissiveIntensity = Math.sin(aw * 48) > .6 && sigOn ? 1.8 : 0;
  toneM.color.setHex(t > T.lamp + .8 && t < T.f4 + .6 ? 0x9a5a30 : 0xb8bec6);
  // kayma dumanı (kilitli teker)
  smoke(t, (i, u) => V(W.x - .3 - u * 1.8, ROAD_Y + .1 + u * .5, .1 + Math.sin(i) * .3), .6, t > T.lock + .3 && t < T.sensor ? 24 : 0);
  sparks(t, (i, u) => V(CAL.x + Math.cos(i) * .1 * u, CAL.y - .3 - u * .4, .3), 1.2, t > T.lock && t < T.steer ? 14 : 0);
}

window.DURATION = T.end;
window.spriteHide = () => { obj.children.forEach(c => { if (c.isMesh) c.visible = false; }); P.road.visible = false; };
window.renderAt = t => frame(t, update, camAt, LAB, O, -150 * seg(t, T.title - .2, T.title + .6));
window.READY = true;
