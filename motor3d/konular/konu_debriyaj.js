// KONU: Debriyaj neden kaçırır? (oto video, seslendirmeli) — gerçekçilik çıtası
// Referans: itmeli diyafram yaylı kuru tek diskli debriyaj (volan + marş dişlisi, perçinli balatalı disk + burulma yayları + kanallı göbek,
// baskı plakası + diyafram yay parmakları + kapak), merkezi hidrolik rulman (CSC), debriyaj merkezi + pedal, şanzıman giriş mili ve dişlileri.
import {
  THREE, V, sm, seg, M, rbox, fadeable, setOpacity, textTexture, decal, spring,
  P, part, makeCam, DIR0, frame, rig, obj, drawMeter, makeFlow, brushedTexture, noiseTexture, sectionShell, angleFrom,
  drawChecklist, drawQuestion, drawSection, FONT, gearGeo, helicalGear, meshPhase, clashCheck, studioLights, enableShadows, fluidPipe,
} from './engine3d.js';

// ---------- 1) ZAMAN (vo_align.py)
const T = {
  badge: .4, slow: 3.56, explode: 4.83, parts: 5.75, diaph: 8.80, regroup: 10.0, cut: 10.5, clamp: 10.79, power: 13.15, pedal: 16.17, release: 19.19,
  why: 21.83, c1: 23.04, wear: 24.58, rivet: 26.69, c2: 30.81, oil: 32.13, c3: 36.90, half: 38.30, resin: 42.16, spr: 43.78, c4: 45.19, stuck: 46.60,
  fix: 50.19, f1: 51.07, f2: 53.62, f3: 54.76, f4: 56.35, f5: 60.87, back: 63.0, ask: 65.33, fast: 65.8, next: 68.28, title: 69.6, end: 72.3,
};
const inW = (t, a, b) => seg(t, a, a + .4) * (1 - seg(t, b - .3, b));
const slowMo = t => t > T.slow && t < T.fast;
rig.rotation.z = -.42;
studioLights({ box: 8, env: .9 });

// ---------- 2) MALZEMELER
const steel = M(0xc9ced6, { metalness: .9, roughness: .22 }), steelD = M(0x8c939e, { metalness: .85, roughness: .3 });
const iron = M(0x4a4e55, { metalness: .6, roughness: .55, bumpMap: noiseTexture(256, 4), bumpScale: 1.6 });
const faceM = M(0xffffff, { map: brushedTexture('#c3c9d1'), metalness: .85, roughness: .25, emissive: 0xff4a10, emissiveIntensity: 0 });
const alu = M(0x9ea5ae, { metalness: .7, roughness: .5, bumpMap: noiseTexture(256, 3), bumpScale: 1.0 });
const cutM = M(0xffffff, { map: brushedTexture('#b9c0c8'), metalness: .6, roughness: .35, side: THREE.DoubleSide });
const black = M(0x16181b, { roughness: .5, metalness: .2 }), rubber = M(0x101113, { roughness: .92 });
const liningTex = (() => {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const c = cv.getContext('2d');
  c.fillStyle = '#6a5a48'; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14000; i++) { const g = 70 + Math.random() * 60; c.fillStyle = `rgb(${g + 20},${g + 8},${g - 8})`; c.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }
  c.strokeStyle = '#2a2018'; c.lineWidth = 6; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; c.beginPath(); c.moveTo(256 + Math.cos(a) * 120, 256 + Math.sin(a) * 120); c.lineTo(256 + Math.cos(a + .3) * 256, 256 + Math.sin(a + .3) * 256); c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const liningM = M(0xffffff, { map: liningTex, roughness: .92, metalness: .05, bumpMap: noiseTexture(128, 16), bumpScale: 1.5, emissive: 0xff5a10, emissiveIntensity: 0, side: THREE.DoubleSide });
const rivetM = M(0xb87a4a, { metalness: .9, roughness: .3, emissive: 0xffb060, emissiveIntensity: 0 });
const diaM = M(0x9aa2ac, { metalness: .85, roughness: .3, emissive: 0x3060ff, emissiveIntensity: 0 });
const plateM = M(0x5a5e66, { metalness: .6, roughness: .5, bumpMap: noiseTexture(256, 5), bumpScale: 1.2, emissive: 0xff4a10, emissiveIntensity: 0 });
const oilM = M(0x9a6410, { transparent: true, opacity: .9, roughness: .05, metalness: .2, emissive: 0x6a3a00, emissiveIntensity: .6 });

// ---------- 3) PARÇALAR (eksen +x)
const xRot = (m, x) => { m.rotation.z = Math.PI / 2; m.position.x = x; return m; };
const ringX = (r0, r1, x, mat, seg = 72) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, seg), mat); m.rotation.y = Math.PI / 2; m.position.x = x; return m; };
const cylX = (r, len, x, mat, open = false, seg = 64) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg, 1, open), mat); return xRot(m, x); };
const annX = (r0, r1, x0, x1, mat) => { const g = new THREE.Group(); g.add(cylX(r1, x1 - x0, (x0 + x1) / 2, mat, true), cylX(r0, x1 - x0, (x0 + x1) / 2, mat, true), ringX(r0, r1, x0, mat), ringX(r0, r1, x1, mat)); g.children.forEach(m => m.material.side = THREE.DoubleSide); return g; };
// --- motor arkası (blok, karter, krank flanşı, arka krank keçesi)
{
  const g = new THREE.Group();
  const blk = rbox(2.1, 1.9, 1.6, .08, iron); blk.position.set(-2.7, .1, 0); g.add(blk);
  for (let i = 0; i < 5; i++) { const rb = rbox(.07, 1.7, 1.66, .02, iron); rb.position.set(-3.6 + i * .42, .1, 0); g.add(rb); }
  const pan = rbox(2.0, .45, 1.4, .1, iron); pan.position.set(-2.7, -1.05, 0); g.add(pan);
  const plate = rbox(.05, 2.8, 2.8, .1, steelD); plate.position.set(-1.62, 0, 0); g.add(plate);
  g.add(cylX(.36, .1, -1.55, steel));
  const seal = new THREE.Mesh(new THREE.TorusGeometry(.44, .045, 10, 40), rubber); seal.rotation.y = Math.PI / 2; seal.position.x = -1.59; g.add(seal); g.userData.seal = seal;
  const tx = textTexture(512, 128, null, [['MOTOR', 64, '#e8f2ee', 256, 86, 'center']]); const d = decal(1.0, .25, tx); d.position.set(-2.7, .2, .845); g.add(d);
  part('engine', g, V(0, 0, 0));
}
// --- volan: gövde + işlenmiş sürtünme yüzü + marş dişlisi (120 diş) + cıvatalar + pimler
{
  const g = new THREE.Group();
  g.add(cylX(1.27, .2, -1.32, iron));
  g.add(ringX(.56, 1.06, -1.219, faceM));
  const ring = new THREE.Mesh(gearGeo(120, .022, .13), steel); ring.position.x = -1.36; g.add(ring);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; const b = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .06, 6), steel); xRot(b, -1.2); b.position.y = Math.cos(a) * .25; b.position.z = Math.sin(a) * .25; g.add(b); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .26; const b = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .05, 12), steelD); xRot(b, -1.2); b.position.y = Math.cos(a) * 1.15; b.position.z = Math.sin(a) * 1.15; g.add(b); }
  g.add(cylX(.13, .1, -1.2, M(0x2a2c30, { roughness: .4 })));       // pilot rulman
  part('flywheel', g, V(0, 0, 0));
}
// --- debriyaj diski: iki balata (perçinli, kanallı) + yastık sac + göbek flanşı + 6 burulma yayı + kanallı göbek
const XD = -1.125, LT = .035;
{
  const g = new THREE.Group();
  const linA = annX(.58, 1.0, XD - .05 - LT, XD - .05, liningM), linB = annX(.58, 1.0, XD + .05, XD + .05 + LT, liningM);
  g.add(linA, linB); g.userData.lin = [linA, linB];
  g.add(annX(.5, .99, XD - .05, XD + .05, steelD));
  const rivets = new THREE.Group();
  for (const r of [.64, .93]) for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + (r > .8 ? .17 : 0); for (const sx of [-1, 1]) { const rv = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .03, 12), rivetM); xRot(rv, XD + sx * (.05 + LT - .022)); rv.position.y = Math.cos(a) * r; rv.position.z = Math.sin(a) * r; rivets.add(rv); } }
  g.add(rivets); g.userData.rivets = rivets;
  g.add(annX(.2, .52, XD - .04, XD - .01, steelD), annX(.2, .52, XD + .01, XD + .04, steelD));
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .5; const s = spring(.045, .2, 5, .012, M(0xd8c23a, { metalness: .4, roughness: .4 })); const p = new THREE.Group(); s.position.set(-.1, 0, 0); p.add(s); p.position.set(XD, Math.cos(a) * .36, Math.sin(a) * .36); p.rotation.x = -a; p.rotateY(Math.PI / 2); g.add(p); }
  const hub = new THREE.Mesh(gearGeo(22, .02, .3, true, .26), steelD); hub.position.x = XD; g.add(hub);
  g.add(annX(.24, .28, XD - .15, XD + .15, steelD));
  part('disc', g, V(0, 0, 0));
}
// --- baskı plakası (dökme, arkası kanatçıklı) + diyafram yay (18 parmak, mesnet) + kapak (pencereli, cıvatalı)
const XP = -.985, XDIA = -.80;
{
  const g = new THREE.Group(); g.add(annX(.58, 1.02, XP - .065, XP + .065, plateM));
  g.add(ringX(.58, 1.02, XP - .066, faceM));
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; const f = rbox(.06, .16, .03, .01, plateM); f.position.set(XP + .09, Math.cos(a) * .7, Math.sin(a) * .7); f.rotation.x = a; g.add(f); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .3; const lug = rbox(.1, .14, .2, .03, plateM); lug.position.set(XP + .02, Math.cos(a) * 1.08, Math.sin(a) * 1.08); lug.rotation.x = a; g.add(lug); }
  part('pplate', g, V(0, 0, 0));
}
const FINGERS = [];
{
  const g = new THREE.Group();
  const rimProf = [new THREE.Vector2(.82, .075), new THREE.Vector2(1.0, 0), new THREE.Vector2(1.0, .022), new THREE.Vector2(.82, .097)];
  const rim = new THREE.Mesh(new THREE.LatheGeometry(rimProf, 72), diaM); rim.material.side = THREE.DoubleSide; rim.rotation.z = -Math.PI / 2; rim.position.x = XDIA - .1; g.add(rim); g.userData.rim = rim;
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * 6.283; const piv = new THREE.Group(); piv.position.set(XDIA, Math.cos(a) * .84, Math.sin(a) * .84); piv.rotation.x = a;
    const fg = new THREE.Mesh(new THREE.BoxGeometry(.025, .62, .1), diaM); fg.position.y = -.31;
    const tip = new THREE.Mesh(new THREE.BoxGeometry(.03, .06, .06), steel); tip.position.y = -.6; const inner = new THREE.Group(); inner.add(fg, tip); inner.rotation.z = .48; piv.add(inner);
    g.add(piv); FINGERS.push(inner);
  }
  for (const dx of [-.04, .04]) { const wr = new THREE.Mesh(new THREE.TorusGeometry(.84, .012, 6, 72), steelD); wr.rotation.y = Math.PI / 2; wr.position.x = XDIA + dx; g.add(wr); }
  part('diaph', g, V(0, 0, 0));
}
{
  const g = new THREE.Group();
  g.add(ringX(1.04, 1.28, -1.215, steel));
  g.add(cylX(1.06, .42, -1.0, M(0x2e333a, { metalness: .7, roughness: .4, side: THREE.DoubleSide }), true));
  const top = new THREE.Mesh(new THREE.RingGeometry(.9, 1.06, 72), M(0x2e333a, { metalness: .7, roughness: .4, side: THREE.DoubleSide })); top.rotation.y = Math.PI / 2; top.position.x = -.79; g.add(top);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; const b = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .07, 6), steel); xRot(b, -1.19); b.position.y = Math.cos(a) * 1.18; b.position.z = Math.sin(a) * 1.18; g.add(b); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .9; const st = rbox(.03, .4, .1, .01, steelD); st.position.set(-1.1, Math.cos(a) * 1.07, Math.sin(a) * 1.07); st.rotation.x = a; g.add(st); }
  const tx = textTexture(512, 96, null, [['BASKI · DİYAFRAM YAYLI', 44, '#e8f2ee', 256, 64, 'center']]); const d = decal(.9, .17, tx); d.position.set(-1.0, 0, 1.065); g.add(d);
  fadeable(g); part('cover', g, V(0, 0, 0));
}
// --- merkezi hidrolik rulman (CSC): gövde + piston + bilyeli rulman + kılavuz boru
const XB = -.5;
{
  const g = new THREE.Group();
  g.add(annX(.26, .34, XB - .02, XB + .06, steel));
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; const b = new THREE.Mesh(new THREE.SphereGeometry(.025, 10, 8), steel); b.position.set(XB + .02, Math.cos(a) * .3, Math.sin(a) * .3); g.add(b); }
  g.add(annX(.2, .3, XB + .06, XB + .3, M(0x2a2e33, { roughness: .4, metalness: .3 })));
  part('bearing', g, V(0, 0, 0));
  const b = new THREE.Group(); b.add(annX(.2, .48, XB + .28, XB + .62, M(0x1f2226, { roughness: .45, metalness: .2 })));
  const port = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .3, 12), alu); port.position.set(XB + .45, .6, 0); b.add(port);
  part('csc', b, V(0, 0, 0));
}
// --- şanzıman giriş mili (kanallı) + şanzıman: çan gövde (kesit) + kutu + giriş keçesi + 3 dişli çifti (helisel, kavrama fazlı)
const GEAR = [[22, 40, .5], [30, 32, 1.05], [36, 26, 1.6]].map(([Za, Zb, x]) => ({ Za, Zb, x, m: .028 }));
GEAR.forEach(G => { G.ra = G.m * G.Za / 2; G.rb = G.m * G.Zb / 2; });
const CSY = -(GEAR[0].ra + GEAR[0].rb);
{
  const g = new THREE.Group();
  g.add(cylX(.1, 3.6, .55, steel));
  const spl = new THREE.Mesh(gearGeo(20, .011, .4), steel); spl.position.x = XD; g.add(spl);
  GEAR.forEach(G => { const ga = new THREE.Mesh(helicalGear(G.Za, G.m, .22, .4), M(0xd4d8de, { metalness: .9, roughness: .2 })); ga.position.x = G.x; g.add(ga); G.mA = ga; });
  part('input', g, V(0, 0, 0));
}
{
  const g = new THREE.Group(); g.add(cylX(.1, 2.0, 1.1, steelD));
  GEAR.forEach(G => { G.rb2 = G.m * G.Zb / 2; const gb = new THREE.Mesh(helicalGear(G.Zb, G.m, .22, -.4 * G.ra / G.rb), M(0xaab0b8, { metalness: .9, roughness: .25 })); gb.position.x = G.x; g.add(gb); G.mB = gb; });
  part('counter', g, V(0, CSY, 0));
}
{
  const g = new THREE.Group();
  const sh0 = sectionShell([[-.9, .9, 1.55, 1.47, alu]], cutM); for (const h of [sh0.back, sh0.front]) { h.rotation.z = -Math.PI / 2; h.position.x = -.6; }
  const sh1 = sectionShell([[-.9, .9, 1.25, 1.18, alu]], cutM); for (const h of [sh1.back, sh1.front]) { h.rotation.z = -Math.PI / 2; h.position.x = 1.2; h.position.y = -.35; h.scale.set(1, 1, 1); }
  const bk = new THREE.Group(), fr = new THREE.Group(); bk.add(sh0.back, sh1.back); fr.add(sh0.front, sh1.front);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; const b = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .1, 6), steel); xRot(b, -1.52); b.position.y = Math.cos(a) * 1.5; b.position.z = Math.sin(a) * 1.5; (Math.sin(a) < 0 ? bk : fr).add(b); }
  for (let i = 0; i < 6; i++) { const rb = rbox(1.6, .06, .08, .02, alu); rb.position.set(1.2, -.35 + Math.cos(i / 6 * Math.PI - Math.PI / 2) * 1.26, Math.sin(i / 6 * Math.PI - Math.PI / 2) * 1.26); fr.add(rb); }
  const seal = new THREE.Mesh(new THREE.TorusGeometry(.15, .04, 10, 32), rubber); seal.rotation.y = Math.PI / 2; seal.position.x = .25; bk.add(seal); g.userData.seal = seal;
  const wall = new THREE.Mesh(new THREE.RingGeometry(.12, 1.18, 64, 1, -Math.PI / 2, Math.PI), alu.clone()); wall.material.side = THREE.DoubleSide; wall.rotation.y = Math.PI / 2; wall.position.set(.3, -.0, 0); bk.add(wall);
  const conn = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .2, 12), alu); conn.position.set(XB + .45, 1.58, 0); bk.add(conn);
  const tx = textTexture(512, 96, null, [['ŞANZIMAN', 60, '#1c2026', 256, 68, 'center']]); const d = decal(1.0, .19, tx); d.position.set(1.3, -.35, 1.255); fr.add(d);
  g.add(bk, fr); fadeable(g); g.userData = { front: fr, back: bk, seal };
  part('gbox', g, V(0, 0, 0));
}
// --- debriyaj pedalı + merkezi (üstte) + hidrolik hat (saydam, içinde hidrolik akar)
const PM = V(XB + .2, 3.7, 0);
const DOUT = V(-.6, .55, 2.5);   // aşınma/yağ bölümünde disk dışarı çıkıp kameraya döner
{
  const g = new THREE.Group();
  const mcb = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .8, 24), alu); mcb.rotation.z = Math.PI / 2; mcb.position.set(PM.x + .3, PM.y, 0); g.add(mcb);
  const res = rbox(.3, .32, .3, .05, M(0xf2f2ea, { transparent: true, opacity: .55 })); res.position.set(PM.x + .45, PM.y + .32, 0); g.add(res);
  const fl = new THREE.Mesh(new THREE.BoxGeometry(.25, .18, .25), M(0xe0a030, { transparent: true, opacity: .7, emissive: 0x8a5a00, emissiveIntensity: .3 })); fl.position.set(PM.x + .45, PM.y + .28, 0); g.add(fl);
  const mnt = rbox(.08, .5, .5, .03, steelD); mnt.position.set(PM.x - .12, PM.y, 0); g.add(mnt);
  part('cmc', g, V(0, 0, 0));
  const pd = new THREE.Group(); const arm = rbox(.07, 1.5, .07, .03, steelD); arm.position.y = -.75; pd.add(arm);
  const pad = rbox(.36, .1, .28, .04, rubber); pad.position.set(-.05, -1.52, 0); pd.add(pad);
  const pr = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .55, 10), steel); pr.rotation.z = Math.PI / 2; pr.position.set(.28, -.2, 0); pd.add(pr);
  pd.position.set(PM.x - .65, PM.y + .2, 0); part('pedal', pd, V(0, 0, 0));
}
const hyd = new THREE.CatmullRomCurve3([V(PM.x + .7, PM.y - .05, 0), V(PM.x + 1.0, PM.y - .3, .1), V(PM.x + .5, 2.3, .25), V(XB + .45, 1.85, .12), V(XB + .45, 1.68, 0)]);
const hydIn = new THREE.CatmullRomCurve3([V(XB + .45, 1.48, 0), V(XB + .45, 1.1, .05), V(XB + .45, .78, 0)]);
const pHyd = fluidPipe(hyd, .045), pHydIn = fluidPipe(hydIn, .04);
clashCheck([['hydraulic', hyd, .045], ['hydIn', hydIn, .04]]);
// yağ damlaları, duman, kıvılcım
const oilF = makeFlow(18, oilM, .03, obj), oilF2 = makeFlow(12, oilM, .028, obj);
const smoke = makeFlow(26, M(0xd8dce0, { transparent: true, opacity: .3, roughness: 1, depthWrite: false }), .11, obj);
const sparks = makeFlow(16, M(0xffe08a, { emissive: 0xffc040, emissiveIntensity: 2 }), .012, obj);
enableShadows(rig);

// ---------- 4) DİNAMİK
const release = t => {      // 0 = bağlı, 1 = pedal sonuna kadar basılı
  if (t > T.pedal && t < T.why) return seg(t, T.pedal + .3, T.release) * (1 - seg(t, T.why - .6, T.why));
  if (t > T.stuck && t < T.fix) return .3 * seg(t, T.stuck + .3, T.stuck + 1.2);
  return 0;
};
const slipAt = t => t < T.slow ? .45 : (t > T.rivet && t < T.c2) ? .4 : (t > T.oil + .6 && t < T.c3) ? .45 : (t > T.half && t < T.c4) ? .5 * (1 - .3 * seg(t, T.resin, T.spr)) + .1 * seg(t, T.spr, T.c4) : (t > T.stuck + .8 && t < T.fix) ? .3 : 0;
const nE = t => t < T.slow ? 2200 + 2600 * seg(t, 0, 3.2) : (t > T.fast ? 3000 : 2400);
const nG = t => { const r = release(t); if (r > .6) return nE(t) * (1 - seg(r, .6, .95)); return nE(t) * (1 - slipAt(t)); };
const vis = t => slowMo(t) ? 2 * Math.PI / 60 / 55 : 2 * Math.PI / 60 / 14;
const aE = angleFrom(t => nE(t) * vis(t), 60), aG = angleFrom(t => nG(t) * vis(t), 60);
const wearAt = t => seg(t, T.wear, T.rivet + 1.5) * (1 - seg(t, T.f4, T.f4 + 1.0));
const oilAt = t => seg(t, T.oil + .3, T.oil + 3.5) * (1 - seg(t, T.f4, T.f4 + 1.0));
const heatAt = t => Math.max(slipAt(t) * (t < T.slow ? 1 : .18), seg(t, T.half, T.resin) * (1 - seg(t, T.c4, T.c4 + 1.5)));

// ---------- 5) PATLATMA, KAMERA, ETİKET, KAPLAMA
const EXPX = { engine: -2.0, flywheel: -1.3, disc: -.5, pplate: .25, diaph: .6, cover: .6, bearing: 1.1, csc: 1.1, input: 1.7, counter: 1.7, gbox: 1.7, cmc: 1.1, pedal: 1.1 };
const exA = t => seg(t, T.explode, T.explode + .8) * (1 - seg(t, T.regroup, T.regroup + .7));
const L = 'L', FACE = [.75, .38, 1], FACEB = [-.7, .38, 1], DOF = [.35, .3, 1];
const camAt = makeCam([
  [0, [-.4, .6, 0], 14.0, DIR0], [T.slow, [-.4, .6, 0], 13.0, DIR0],
  [T.explode + .9, [-.6, .3, 0], 14.0, FACE, L], [T.parts + 1.2, [-.7, .2, 0], 13.0, FACE, L], [T.diaph, [-.5, .1, 0], 4.2, FACE, L], [T.regroup - .2, [-.5, .1, 0], 4.6, FACE, L],
  [T.clamp + .5, [-1.0, .2, 0], 4.2, DIR0], [T.power + .4, [-.4, .1, 0], 6.2, DIR0], [T.pedal + .4, [-.2, 2.0, 0], 6.2, DIR0], [T.release - .3, [-.85, .55, 0], 2.6, DIR0],
  [T.why - .2, [-.9, .5, 0], 2.8, DIR0],
  [T.c1 + .8, [-.6, .45, 2.5], 6.0, DOF, L], [T.rivet - .2, [-.55, .95, 2.6], 3.6, DOF, L], [T.rivet + 1.8, [-.55, 1.0, 2.6], 3.2, DOF, L],
  [T.c2 + .7, [-1.3, -.2, 0], 5.4, DIR0], [T.oil + 1.6, [-1.3, -.3, 0], 5.0, DIR0], [T.oil + 2.8, [-.55, .8, 2.6], 3.6, DOF, L], [T.c3 - .3, [-.55, .85, 2.6], 3.3, DOF, L],
  [T.c3 + .6, [-1.0, .3, 0], 3.2, DIR0], [T.resin, [-1.1, .75, 0], 1.9, FACE], [T.spr, [-.8, .55, 0], 2.2, FACE],
  [T.c4 + .6, [-.55, .4, 0], 2.6, DIR0], [T.stuck + 1.4, [-.4, .8, 0], 4.0, DIR0],
  [T.fix + .8, [-.4, -2.0, 0], 13.5, DIR0], [T.f4 + .5, [-.9, -1.4, 0], 9.0, FACE, L], [T.f5 + .4, [-1.5, -.6, 0], 5.5, DIR0],
  [T.back + .6, [-.4, .6, 0], 13.5, DIR0], [T.ask + .5, [-.4, 2.8, 0], 16.5, DIR0], [T.title - .3, [-.4, 2.6, 0], 16.0, DIR0], [T.end, [-.4, .7, 0], 14.0, DIR0],
]);
const at = (k, v) => () => P[k].localToWorld(v.clone().sub(P[k].userData.base));
const LAB = [
  ['MOTOR', at('engine', V(-2.7, -.6, .8)), T.parts - .2, T.diaph - .2, -80, 260],
  ['VOLAN', at('flywheel', V(-1.36, 1.2, .3)), T.parts + .3, T.diaph - .2, -260, -300],
  ['DEBRİYAJ DİSKİ', at('disc', V(XD, .9, .3)), T.parts + .9, T.diaph - .2, 40, -380],
  ['ŞANZIMAN', at('gbox', V(1.3, -1.2, .6)), T.parts + 1.5, T.diaph - .2, 60, -40],
  ['DİYAFRAM YAY', at('diaph', V(XDIA, .55, .3)), T.diaph + .3, T.regroup - .1, 140, -220],
  ['BASKI PLAKASI', at('pplate', V(XP, .95, .3)), T.diaph + .8, T.regroup - .1, -380, -200],
  ['RULMAN', at('bearing', V(XB, .32, .1)), T.pedal + 1.5, T.why - .2, 160, -220],
  ['BALATA', at('disc', V(XD + .09, .8, 0)), T.c1 + 1.0, T.rivet - .1, -320, -260],
  ['PERÇİNLER', at('disc', V(XD + .08, .93, 0)), T.rivet + .4, T.c2 - .5, 120, 240],
  ['KRANK KEÇESİ', at('engine', V(-1.59, .44, .1)), T.oil - .2, T.oil + 1.9, -300, 300],
  ['ŞANZIMAN KEÇESİ', at('gbox', V(.25, .15, .05)), T.oil + .4, T.oil + 1.9, -220, 150],
  ['ISINAN YAY', at('diaph', V(XDIA, .6, .3)), T.spr + .3, T.c4 - .1, 140, -220],
  ['SIKIŞAN RULMAN', at('bearing', V(XB, .32, .1)), T.stuck + .6, T.fix - .1, 140, -220],
];
const SUBS = [
  [T.clamp, T.power, 'YAY DİSKİ VOLANA BASTIRIR'], [T.power, T.pedal, 'SÜRTÜNME → GÜÇ ŞANZIMANA'], [T.pedal, T.release, 'RULMAN PARMAKLARI İTER'], [T.release, T.why, 'BASKI ÇEKİLİR → DİSK SERBEST'],
  [T.wear, T.rivet, 'HER KALKIŞTA BALATA İNCELİR'], [T.rivet, T.c2, 'YAY YETERİNCE SIKIŞTIRAMAZ → KAÇIRIR'], [T.oil, T.c3, 'YAĞ BALATAYI KAYGANLAŞTIRIR'],
  [T.half, T.resin, 'YARIM DEBRİYAJ = SÜRTÜNME + ISI'], [T.resin, T.spr, 'BALATADAKİ REÇİNE BOZULUR'], [T.spr, T.c4, 'YAY GÜCÜNÜ KAYBEDER'], [T.stuck, T.fix, 'SIKIŞAN RULMAN YAYI GERİ TUTAR'],
];
const O = {
  badge: ['ÇOK HIZLI. ZAMANI YAVAŞLATIYORUZ...', T.badge, T.explode + .4],
  slow: [T.slow + .4, T.fast - .3, 'YAVAŞ ÇEKİM ×55'], fast: '4. VİTES · YOKUŞ',
  title: ['DEBRİYAJ', 'NEDEN KAÇIRIR?', T.title],
  extra: (c, t) => {
    const m = (a, b) => seg(t, a, a + .3) * (1 - seg(t, b - .3, b));
    if (t < T.explode + .5) {
      c.globalAlpha = 1 - seg(t, T.explode, T.explode + .5);
      c.font = `bold 56px ${FONT}`; const s1 = 'DEVİR VAR, HIZ YOK!', w1 = c.measureText(s1).width;
      c.fillStyle = 'rgba(8,16,14,.92)'; c.fillRect(540 - w1 / 2 - 30, 150, w1 + 60, 150); c.strokeStyle = '#e8f2ee'; c.lineWidth = 3; c.strokeRect(540 - w1 / 2 - 30, 150, w1 + 60, 150);
      c.fillStyle = '#e8f2ee'; c.fillText(s1, 540 - w1 / 2, 220);
      c.font = `bold 34px ${FONT}`; const s2 = 'GAZA BASTIN, ARABA HIZLANMIYOR'; const w2 = c.measureText(s2).width; c.fillStyle = '#ff6a5a'; c.fillText(s2, 540 - w2 / 2, 272);
      drawMeter(c, 640, 330, 'MOTOR', nE(t), 6000, ' d/d', '#ff6a5a', 1); drawMeter(c, 640, 440, 'HIZ', 62 + 3 * Math.sin(t * 2), 160, ' km/s', '#62d6a0', 1); c.globalAlpha = 1;
    }
    const showRpm = (t > T.clamp && t < T.why) || (t > T.c1 && t < T.fix);
    if (showRpm) { const a = m(T.clamp, T.fix); drawMeter(c, 640, 200, 'MOTOR', nE(t), 5000, ' d/d', '#e8f2ee', a); const sl = nG(t) < nE(t) * .97; drawMeter(c, 640, 310, 'ŞANZIMAN', nG(t), 5000, ' d/d', sl ? '#ff6a5a' : '#62d6a0', a); }
    drawSection(c, t, 1, 'AŞINMA', T.c1, T.c2 - .1); drawSection(c, t, 2, 'YAĞ', T.c2, T.c3 - .1); drawSection(c, t, 3, 'ISI', T.c3, T.c4 - .1); drawSection(c, t, 4, 'BOŞLUK', T.c4, T.fix - .1);
    if (t > T.c1 && t < T.c2) drawMeter(c, 56, 236, 'BALATA', 100 - 70 * wearAt(t), 100, '%', '#e39a35', m(T.c1, T.c2));
    if (t > T.c2 && t < T.c3) drawMeter(c, 56, 236, 'SÜRTÜNME', 100 - 55 * oilAt(t), 100, '%', '#e39a35', m(T.c2, T.c3));
    if (t > T.c3 && t < T.c4) drawMeter(c, 56, 236, 'ISI', 25 + 70 * heatAt(t), 100, '%', '#ff6a5a', m(T.c3, T.c4));
    if (t > T.c4 && t < T.fix) drawMeter(c, 56, 236, 'BASKI KUVVETİ', 100 - 45 * seg(t, T.stuck + .3, T.stuck + 1.2), 100, '%', '#ff6a5a', m(T.c4, T.fix));
    drawChecklist(c, t, 'NE YAPMALI?', [['✗ YARIM DEBRİYAJLA BEKLEME', T.f1], ['YOKUŞTA EL FRENİ', T.f2], ['KALKIŞ 1. VİTESLE', T.f3], ['DİSK + BASKI + RULMAN BİRLİKTE', T.f4], ['ÖNCE YAĞ SIZINTISINI GİDER', T.f5]], 1060, T.back + .4);
    drawQuestion(c, t, T.ask, ['DEBRİYAJIN HİÇ', 'KAÇIRDI MI?'], ['A) EVET, DEĞİŞTİRDİM', 'B) ŞU AN KAÇIRIYOR', 'C) HİÇ KAÇIRMADI'], ['MOTOR NEDEN HARARET YAPAR?', T.next], T.title - .3);
    const s = SUBS.find(([a, b]) => t > a && t < b);
    if (s) { const a = m(s[0], s[1]); c.globalAlpha = a; c.font = `bold 32px ${FONT}`; const w = c.measureText(s[2]).width; c.fillStyle = 'rgba(8,16,14,.9)'; c.fillRect(540 - w / 2 - 22, 1560, w + 44, 60); c.strokeStyle = '#62d6a0'; c.lineWidth = 3; c.strokeRect(540 - w / 2 - 22, 1560, w + 44, 60); c.fillStyle = '#e8f2ee'; c.fillText(s[2], 540 - w / 2, 1601); c.globalAlpha = 1; }
  },
};

// ---------- 6) KARE
const ENG_SIDE = ['flywheel', 'cover', 'pplate', 'diaph'], GBX_SIDE = ['disc', 'input'];
function update(t) {
  const ex = exA(t);
  for (const k in P) { P[k].position.copy(P[k].userData.base); const e = EXPX[k]; if (e) P[k].position.x += e * ex; }
  const cut = seg(t, T.cut, T.cut + .6) * (1 - seg(t, T.back, T.back + .6));
  setOpacity(P.gbox.userData.front, (1 - cut) * (1 - ex));
  P.gbox.children[0].userData.back.traverse(o => { if (o.isMesh) o.material.opacity = 1 - .85 * ex; });
  const cv = 1 - .82 * cut; setOpacity(P.cover, cv); P.cover.traverse(o => { if (o.isMesh && o.geometry.type === 'PlaneGeometry') o.visible = cv > .6; });
  pHyd.position.x = pHydIn.position.x = 1.1 * ex;
  // aşınma + yağ: disk dışarı çıkar, yüzünü kameraya çevirir
  const dk = Math.max(seg(t, T.c1 + .1, T.c1 + .9) * (1 - seg(t, T.c2 - .4, T.c2 + .3)), seg(t, T.oil + 1.8, T.oil + 2.6) * (1 - seg(t, T.c3, T.c3 + .8))), th = -1.25 * dk;
  const es = seg(t, T.c2, T.c2 + .6) * (1 - seg(t, T.oil + 1.8, T.oil + 2.4)); P.engine.position.x -= .7 * es;
  P.disc.rotation.y = th; P.disc.position.add(V(XD - XD * Math.cos(th), 0, XD * Math.sin(th)).add(DOUT.clone().sub(V(XD, 0, 0)).multiplyScalar(dk)));
  // ayırma (pedal): rulman ileri (-x), parmak uçları içeri, baskı plakası geri (+x)
  const r = release(t);
  P.bearing.position.x += -.12 * r; P.csc.position.x += 0;
  FINGERS.forEach(f => f.rotation.z = .48 - .21 * r);
  P.pplate.position.x += .045 * r; P.diaph.children[0].userData.rim.position.x = XDIA - .1 + .045 * r;
  P.pedal.rotation.z = -.4 * r;
  // aşınma: balata incelir (perçinler açığa çıkar)
  const w = wearAt(t), lin = P.disc.children[0].userData.lin;
  lin[0].scale.x = 1 - .55 * w; lin[0].position.x = (XD - .05) * (.55 * w); lin[1].scale.x = 1 - .55 * w; lin[1].position.x = (XD + .05) * (.55 * w);
  rivetM.emissiveIntensity = .6 * seg(t, T.rivet, T.rivet + 1) * (1 - seg(t, T.f4, T.f4 + 1));
  // yağ: balata koyulaşır ve parlar
  const o = oilAt(t); liningM.color.setRGB(1 - .55 * o, 1 - .6 * o, 1 - .65 * o); liningM.roughness = .92 - .7 * o;
  // ısı: balata/plaka kızarır, yay mavileşir
  const h = heatAt(t); liningM.emissiveIntensity = 1.2 * h * (.8 + .2 * Math.sin(t * 9)); plateM.emissiveIntensity = .8 * h; faceM.emissiveIntensity = .5 * h;
  diaM.emissiveIntensity = .7 * seg(t, T.spr, T.spr + 1.2) * (1 - seg(t, T.f4, T.f4 + 1)); diaM.color.setHex(t > T.spr && t < T.f4 + .5 ? 0x7a86a8 : 0x9aa2ac);
  // dönüş
  const ae = aE(t), ag = aG(t);
  ENG_SIDE.forEach(k => P[k].children[0].rotation.x = ae);
  GBX_SIDE.forEach(k => P[k].children[0].rotation.x = ag);
  P.engine.children[0].userData.seal.rotation.x = 0;
  GEAR.forEach(G => { G.mA.rotation.x = Math.PI / 2; const cb = -ag * G.Za / G.Zb; G.mB.rotation.x = meshPhase.pair(Math.PI, G.Za, G.Zb, 0) + Math.PI / 2 + cb; });
  P.counter.children[0].rotation.x = 0;
  // hidrolik akış
  const dr = r > .02 && (t > T.pedal && t < T.release + .4) ? 1 : (t > T.why - .6 && t < T.why + .2 ? -1 : 0);
  pHyd.userData.set(t, .4, dr, .2 + .6 * r); pHydIn.userData.set(t, .4, dr, .2 + .6 * r);
  // yağ sızıntısı: krank keçesinden volana, şanzıman keçesinden diske
  oilF(t, (i, u) => V(-1.58 - .7 * es + u * .2, -.44 - u * .5 - u * u * .2, .04 * Math.sin(i * 2)), .5, o > .05 ? 18 : 0);
  oilF2(t, (i, u) => V(DOUT.x + .2 + .12 * Math.sin(i * 2.3), DOUT.y + 2.0 - u * 1.05, DOUT.z + .25 + .08 * Math.cos(i * 1.3)), .45, t > T.oil + 2.2 && t < T.c3 ? 12 : 0);
  smoke(t, (i, u) => V(XD + Math.sin(i) * .3, 1.0 + u * 1.4, .3 + Math.cos(i * 1.7) * .3), .5, h > .35 ? 26 : 0);
  sparks(t, (i, u) => { const a = i / 16 * 6.283 + t; return V(XD + (i % 2 ? .1 : -.1), Math.cos(a) * (1.0 + u * .4), Math.sin(a) * (1.0 + u * .4)); }, 1.4, t > T.rivet + .3 && t < T.c2 ? 16 : 0);
}

window.DURATION = T.end;
window.spriteHide = () => { obj.children.forEach(c => { c.visible = c === P.disc; }); P.disc.position.z -= DOUT.z; };
window.renderAt = t => frame(t, update, camAt, LAB, O, -150 * seg(t, T.title - .2, T.title + .6));
window.READY = true;
