// KONU: Hibrit araba nasıl çalışır? (Toyota tipi güç bölücü, e-CVT) — oto video, seslendirmeli
// Referans: Toyota THS II eğitim dokümanları + Prius şanzıman diş sayıları (güneş 30, çember 78; MG2 redüksiyon 22/18/58; ara dişli 54/55; son dişli 24/77).
// Görsel kavrama için planet 24 diş (30+2·24=78; (30+78)/4 tam sayı → dört planet dişlere girmeden oturur).
import {
  THREE, V, sm, seg, M, rbox, fadeable, setOpacity, textTexture, decal, spring,
  P, part, makeCam, DIR0, frame, rig, obj, drawMeter, makeFlow, brushedTexture, noiseTexture, sectionShell, angleFrom,
  drawChecklist, drawQuestion, drawSection, FONT, gearGeo, helicalGear, meshPhase, energyCable, clashCheck, studioLights, enableShadows,
} from './engine3d.js';

// ---------- 1) ZAMAN (vo_align.py)
const T = {
  badge: .4, slow: 3.17, explode: 4.55, psd: 5.6, sun: 7.84, carrier: 11.71, eng: 14.54, ring: 16.03, regroup: 18.6, cut: 19.3,
  ev: 20.33, batt: 22.12, mg2: 24.60, start: 28.40, split: 31.25, wheel: 33.58, gen: 35.59, elec: 38.64, secret: 41.44, ecvt: 42.50, ratio: 45.75, eff: 50.68,
  brake: 52.57, accel: 57.53, sum: 60.73, sum2: 61.64, back: 63.4, ask: 64.57, fast: 65.0, next: 67.69, title: 68.9, end: 71.9,
};
const inW = (t, a, b) => seg(t, a, a + .4) * (1 - seg(t, b - .3, b));
const slowMo = t => t > T.slow && t < T.fast;
rig.rotation.z = -.5;
const KEY = studioLights({ box: 9, env: .9 });

// ---------- 2) MALZEMELER
const steel = M(0xc9ced6, { metalness: .9, roughness: .22 }), steelD = M(0x8c939e, { metalness: .85, roughness: .3 });
const gearM = M(0xd4d8de, { metalness: .92, roughness: .18 }), gearD = M(0xaab0b8, { metalness: .9, roughness: .25 });
const alu = M(0xb8bec6, { metalness: .7, roughness: .5, bumpMap: noiseTexture(256, 3), bumpScale: 1.0 });
const aluD = M(0x7e858f, { metalness: .65, roughness: .55, bumpMap: noiseTexture(256, 3), bumpScale: 1.0 });
const cutM = M(0xffffff, { map: brushedTexture('#b9c0c8'), metalness: .6, roughness: .35, side: THREE.DoubleSide });
const iron = M(0x3b3f45, { metalness: .55, roughness: .6, bumpMap: noiseTexture(256, 4), bumpScale: 1.4 });
const black = M(0x16181b, { roughness: .5, metalness: .2 }), rubber = M(0x101113, { roughness: .92 });
const copperW = M(0xc46a32, { metalness: .85, roughness: .32, bumpMap: noiseTexture(128, 10), bumpScale: 1.5 });
const lamM = M(0x5d646d, { metalness: .8, roughness: .35, bumpMap: noiseTexture(128, 12), bumpScale: .8 });
const magM = M(0x24282e, { metalness: .6, roughness: .4 });
const orangeP = M(0xff6a10, { roughness: .45, metalness: .1 });
const glowS = M(0x9aa2ac, { metalness: .85, roughness: .25, emissive: 0x4ac8ff, emissiveIntensity: 0 });   // güneş+MG1 rotoru (elektrik)
const glowC = M(0xc9ced6, { metalness: .85, roughness: .25, emissive: 0xff8a20, emissiveIntensity: 0 });   // taşıyıcı (motor gücü)
const glowR = M(0xd4d8de, { metalness: .9, roughness: .2, emissive: 0x62d6a0, emissiveIntensity: 0 });    // çember (tekere giden)

// ---------- 3) PARÇALAR (ana eksen +x; y=0, z=0)
const ZS = 30, ZP = 24, ZR = 78, MOD = .0205, RS = MOD * ZS / 2, RP = MOD * ZP / 2, RC = RS + RP, RR = MOD * ZR / 2;   // güç bölücü
const ZS2 = 22, ZP2 = 18, ZR2 = 58, MOD2 = .0276, RS2 = MOD2 * ZS2 / 2, RP2 = MOD2 * ZP2 / 2, RC2 = RS2 + RP2;     // MG2 redüksiyon
const ZCD = 54, ZCN = 55, MOD3 = .034, RCD = MOD3 * ZCD / 2, RCN = MOD3 * ZCN / 2, CY = -(RCD + RCN);               // ara dişli
const ZFP = 24, ZFR = 77, MOD4 = .035, RFP = MOD4 * ZFP / 2, RFR = MOD4 * ZFR / 2, DY = CY - (RFP + RFR);           // son dişli + diferansiyel
const XPSD = -1.35, XCD = -.85, XRED = -.42, XFIN = -1.75;
const PLANETS = [0, 1, 2, 3].map(k => k * Math.PI / 2 + Math.PI / 4);
const PLANETS2 = [0, 1, 2, 3].map(k => k * Math.PI / 2);
const psiP = PLANETS.map(b => meshPhase.planet(b, ZS, ZP, 0)), psiR = meshPhase.ring(PLANETS[0], ZP, ZR, psiP[0]);
const psiP2 = PLANETS2.map(b => meshPhase.planet(b, ZS2, ZP2, 0)), psiR2 = meshPhase.ring(PLANETS2[0], ZP2, ZR2, psiP2[0]);
const HX = .5, psiCN = meshPhase.pair(Math.PI, ZCD, ZCN, -Math.PI / 2), psiFR = meshPhase.pair(Math.PI, ZFP, ZFR, 0);
const xRing = (m, x, y = 0, z = 0) => { m.position.set(x, y, z); return m; };
const shaft = (x0, x1, r, mat, y = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, x1 - x0, 24), mat); m.rotation.z = Math.PI / 2; m.position.set((x0 + x1) / 2, y, 0); return m; };
const torusX = (r, tube, mat, x, y = 0) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 12, 48), mat); m.rotation.y = Math.PI / 2; m.position.set(x, y, 0); return m; };
const bearing = (r, x, y = 0) => { const g = new THREE.Group(); g.add(torusX(r, .03, steel, x, y), torusX(r + .07, .025, steelD, x, y)); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, b = new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 8), steel); b.position.set(x, y + Math.cos(a) * (r + .035), Math.sin(a) * (r + .035)); g.add(b); } return g; };

// --- benzinli motor (sol): blok, kafa, külbütör kapağı, 4 bobin, emme manifoldu, egzoz manifoldu, karter, krank kasnağı
{
  const g = new THREE.Group();
  const blk = rbox(2.3, 1.6, 1.4, .06, iron); blk.position.set(-4.3, -.15, 0); g.add(blk);
  for (let i = 0; i < 5; i++) { const rb = rbox(.06, 1.4, 1.46, .02, iron); rb.position.set(-5.35 + i * .52, -.15, 0); g.add(rb); }
  const hd = rbox(2.3, .5, 1.3, .06, alu); hd.position.set(-4.3, .9, 0); g.add(hd);
  const vc = rbox(2.2, .3, 1.0, .08, black); vc.position.set(-4.3, 1.3, 0); g.add(vc);
  for (let i = 0; i < 6; i++) { const rib = rbox(2.0, .04, .06, .015, black); rib.position.set(-4.3, 1.46, -.4 + i * .16); g.add(rib); }
  for (let i = 0; i < 4; i++) {
    const x = -5.05 + i * .5; const coil = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .32, 20), black); coil.position.set(x, 1.6, 0); g.add(coil);
    const con = rbox(.16, .12, .14, .03, M(0x2c3540, { roughness: .5, emissive: 0xff8a20, emissiveIntensity: 0 })); con.position.set(x + .08, 1.72, .12); g.add(con); g.userData['c' + i] = con;
  }
  for (let i = 0; i < 4; i++) {     // emme kolları (ön)
    const x = -5.05 + i * .5; const c = new THREE.CatmullRomCurve3([V(x, .95, .62), V(x, 1.05, 1.0), V(x + .05, .6, 1.25), V(x + .1, .05, 1.2)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 24, .09, 12, false), alu));
  }
  const plen = rbox(2.1, .35, .4, .1, alu); plen.position.set(-4.2, -.05, 1.15); g.add(plen);
  const thr = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .25, 32), alu); thr.rotation.z = Math.PI / 2; thr.position.set(-3.05, -.05, 1.15); g.add(thr);
  for (let i = 0; i < 4; i++) { const x = -5.05 + i * .5; const c = new THREE.CatmullRomCurve3([V(x, .85, -.62), V(x, .7, -.95), V(x + .2, .2, -1.0), V(-4.0, -.3, -1.0)]); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 24, .08, 10, false), M(0x6a5a50, { metalness: .6, roughness: .55 }))); }
  const pan = rbox(2.1, .42, 1.25, .1, iron); pan.position.set(-4.3, -1.15, 0); g.add(pan);
  const of = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .3, 24), orangeP); of.position.set(-3.6, -.6, .8); of.rotation.x = Math.PI / 2; g.add(of);
  const pul = new THREE.Group(); pul.add(shaft(-5.75, -5.5, .42, steelD)); for (let i = 0; i < 6; i++) pul.add(torusX(.42, .012, steel, -5.73 + i * .04));
  for (let i = 0; i < 5; i++) { const sp = rbox(.06, .6, .08, .02, steelD); sp.position.set(-5.76, 0, 0); sp.rotation.x = i / 5 * Math.PI; pul.add(sp); }
  g.add(pul); g.userData.pul = pul;
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.22, .3, 48, 1, true), aluD); bell.material.side = THREE.DoubleSide; bell.rotation.z = Math.PI / 2; bell.position.set(-3.0, 0, 0); g.add(bell);
  const tx = textTexture(512, 128, null, [['1.8 BENZİNLİ MOTOR', 46, '#e8f2ee', 256, 80, 'center']]); const d = decal(1.4, .35, tx); d.position.set(-4.3, -.25, .705); g.add(d);
  part('engine', g, V(0, 0, 0));
}
// --- sönümleyici (volan tarafı)
{
  const g = new THREE.Group(); g.add(shaft(-2.95, -2.85, .82, steelD), shaft(-2.98, -2.82, .2, steel));
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; const s = spring(.05, .38, 6, .012, steel); s.position.set(-2.9, Math.cos(a) * .55, Math.sin(a) * .55); s.rotation.set(a + Math.PI / 2, 0, 0); s.rotation.order = 'XYZ'; s.rotateY(Math.PI / 2); g.add(s); }
  part('damper', g, V(0, 0, 0));
}
// --- giriş mili (motor → taşıyıcı)
{ const g = new THREE.Group(); g.add(shaft(-3.0, XPSD + .1, .06, glowC)); for (let i = 0; i < 8; i++) { const sp = rbox(.1, .015, .02, .005, steel); sp.position.set(-3.0 + .05, 0, 0); sp.rotation.x = i / 8 * Math.PI; g.add(sp); } part('input', g, V(0, 0, 0)); }
// --- MG1 (stator yarıları + bakır sargı uçları + rotor)
function stator(x0, x1, R, r, wR, wT, name) {
  const g = new THREE.Group(), L = x1 - x0, xc = (x0 + x1) / 2;
  const sh0 = sectionShell([[-L / 2, L / 2, R, r, lamM]], cutM); sh0.back.rotation.z = sh0.front.rotation.z = -Math.PI / 2; sh0.back.position.x = sh0.front.position.x = xc;
  const sh = { back: new THREE.Group(), front: new THREE.Group() }; sh.back.add(sh0.back); sh.front.add(sh0.front); g.add(sh.back, sh.front);
  for (let i = 0; i < 24; i++) { const rib = rbox(L * .96, .03, .05, .01, lamM); const a = i / 24 * 6.283; rib.position.set(xc, Math.cos(a) * (R + .01), Math.sin(a) * (R + .01)); rib.rotation.x = a; (Math.sin(a) < 0 ? sh.back : sh.front).add(rib); }
  for (const xe of [x0 - wT * .6, x1 + wT * .6]) {
    for (const half of [0, 1]) {
      const tr = new THREE.Mesh(new THREE.TorusGeometry(wR, wT, 14, 40, Math.PI), copperW); tr.rotation.y = Math.PI / 2; tr.rotation.x = half ? 0 : Math.PI; tr.position.x = xe;
      (half ? sh.front : sh.back).add(tr);
    }
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + .1; const lp = new THREE.Mesh(new THREE.TorusGeometry(wT * .7, wT * .28, 6, 12), copperW); lp.position.set(xe + (xe > xc ? wT * .4 : -wT * .4), Math.cos(a) * wR, Math.sin(a) * wR); lp.rotation.set(0, Math.PI / 2, 0); (Math.sin(a) < 0 ? sh.back : sh.front).add(lp); }
  }
  fadeable(sh.front); g.userData.front = sh.front; part(name, g, V(0, 0, 0)); return g;
}
function rotor(x0, x1, r, name, mat) {
  const g = new THREE.Group(), L = x1 - x0, xc = (x0 + x1) / 2;
  const core = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 48), lamM); core.rotation.z = Math.PI / 2; core.position.x = xc; g.add(core);
  for (let i = 0; i < 8; i++) { const mg = rbox(L * .94, .03, r * .55, .01, magM); const a = i / 8 * 6.283; mg.position.set(xc, Math.cos(a) * (r + .004), Math.sin(a) * (r + .004)); mg.rotation.x = a; g.add(mg); }
  for (const xe of [x0 - .02, x1 + .02]) { const ep = new THREE.Mesh(new THREE.CylinderGeometry(r * .98, r * .98, .04, 48), mat); ep.rotation.z = Math.PI / 2; ep.position.x = xe; g.add(ep); }
  part(name, g, V(0, 0, 0)); return g;
}
stator(-2.6, -1.95, .74, .47, .6, .09, 'mg1S'); rotor(-2.58, -1.97, .44, 'mg1R', glowS);
// --- güneş dişlisi + mili (MG1 rotoruna)
{ const g = new THREE.Group(); const sg = new THREE.Mesh(gearGeo(ZS, MOD, .24), glowS); sg.position.x = XPSD; g.add(sg); g.add(shaft(-2.6, XPSD, .055, steelD)); g.userData.gear = sg; part('sun', g, V(0, 0, 0)); }
// --- planetler (4) + taşıyıcı (MG2 tarafında plaka, pimler)
for (let k = 0; k < 4; k++) {
  const g = new THREE.Group(); const pg = new THREE.Mesh(gearGeo(ZP, MOD, .24), gearM); g.add(pg);
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .4, 16), steelD); pin.rotation.z = Math.PI / 2; pin.position.x = .08; g.add(pin);
  const ndl = torusX(.05, .012, steel, -.13); g.add(ndl);
  part('pl' + k, g, V(XPSD, 0, 0));
}
{
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(RC + .15, RC + .15, .05, 6), glowC); plate.rotation.z = Math.PI / 2; plate.position.x = XPSD + .2; g.add(plate);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .12, 24), glowC); hub.rotation.z = Math.PI / 2; hub.position.x = XPSD + .26; g.add(hub);
  for (const b of PLANETS) { const lug = rbox(.05, .16, .16, .03, glowC); lug.position.set(XPSD + .2, Math.cos(b) * RC, Math.sin(b) * RC); g.add(lug); }
  part('carrier', g, V(0, 0, 0));
}
// --- bileşik çember dişli: güç bölücü iç dişli (78) + ara tahrik dış dişlisi (54, helisel) + MG2 redüksiyon iç dişli (58)
{
  const g = new THREE.Group();
  const r1 = new THREE.Mesh(gearGeo(ZR, MOD, .26, true, .9), glowR); r1.position.x = XPSD; g.add(r1);
  const r2 = new THREE.Mesh(gearGeo(ZR2, MOD2, .26, true, .9), glowR); r2.position.x = XRED; g.add(r2); g.userData.r2 = r2;
  const cd = new THREE.Mesh(helicalGear(ZCD, MOD3, .32, HX), gearD); cd.position.x = XCD; g.add(cd);
  const web = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, XRED - XPSD - .26, 64, 1, true), glowR); web.material.side = THREE.DoubleSide; web.rotation.z = Math.PI / 2; web.position.x = (XPSD + XRED) / 2; g.add(web);
  part('ring', g, V(0, 0, 0)); g.userData.r1 = r1; g.userData.cd = cd;
}
// --- MG2 redüksiyon: güneş (MG2 milinde) + 4 sabit pinyon + gövdeye cıvatalı taşıyıcı
{ const g = new THREE.Group(); const s2 = new THREE.Mesh(gearGeo(ZS2, MOD2, .24), gearM); s2.position.x = XRED; g.add(s2); g.add(shaft(XRED, .9, .1, steelD)); part('sun2', g, V(0, 0, 0)); }
for (let k = 0; k < 4; k++) { const g = new THREE.Group(); g.add(new THREE.Mesh(gearGeo(ZP2, MOD2, .24), gearM)); const pin = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .36, 16), steelD); pin.rotation.z = Math.PI / 2; pin.position.x = .06; g.add(pin); part('p2' + k, g, V(XRED, Math.cos(PLANETS2[k]) * RC2, Math.sin(PLANETS2[k]) * RC2)); }
{ const g = new THREE.Group(); const cp = new THREE.Mesh(new THREE.RingGeometry(.2, RC2 + .12, 6, 1), aluD); cp.material.side = THREE.DoubleSide; cp.rotation.y = Math.PI / 2; cp.position.x = XRED + .17; g.add(cp); part('car2', g, V(0, 0, 0)); }
// --- MG2 (büyük): stator + rotor
stator(.05, 1.05, 1.06, .66, .86, .12, 'mg2S'); rotor(.07, 1.03, .63, 'mg2R', gearD);
// --- ara mil: ara tahrik edilen dişli (55, helisel ters) + son tahrik pinyonu (24)
{
  const g = new THREE.Group(); g.add(shaft(-2.05, -.45, .08, steelD, 0));
  const cn = new THREE.Mesh(helicalGear(ZCN, MOD3, .32, -HX * RCD / RCN), gearD); cn.position.x = XCD; g.add(cn);
  const fp = new THREE.Mesh(helicalGear(ZFP, MOD4, .3, .45), gearM); fp.position.x = XFIN; g.add(fp);
  g.add(bearing(.09, -1.98, 0), bearing(.09, -.55, 0));
  g.position.y = CY; g.userData = { cn, fp }; part('counter', g, V(0, 0, 0));
}
// --- diferansiyel: çember (77, helisel), kutu, örümcek dişliler, akslar, CV körükleri
{
  const g = new THREE.Group();
  const fr = new THREE.Mesh(helicalGear(ZFR, MOD4, .3, -.45 * RFP / RFR), gearD); fr.position.x = XFIN; g.add(fr);
  const cs = new THREE.Mesh(new THREE.SphereGeometry(.5, 32, 24), aluD); cs.scale.set(.9, 1, 1); cs.position.x = XFIN + .4; g.add(cs);
  for (let i = 0; i < 2; i++) { const bv = new THREE.Mesh(new THREE.ConeGeometry(.16, .14, 16), gearM); bv.position.set(XFIN + .4, (i ? 1 : -1) * .3, .38); bv.rotation.x = i ? 0 : Math.PI; g.add(bv); }
  g.add(shaft(-3.9, XFIN, .07, steelD)); g.add(shaft(XFIN + .4, 3.0, .07, steelD));
  const boot = (x0, x1) => { const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push(new THREE.Vector2(.12 + .1 * u + .05 * Math.max(0, Math.sin(u * Math.PI * 6)), u * (x1 - x0))); } const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), rubber); m.rotation.z = -Math.PI / 2; m.position.x = x0; return m; };
  g.add(boot(1.6, 2.3), boot(-3.6, -3.0));
  g.position.y = DY; part('diff', g, V(0, 0, 0));
}
// --- tekerlek: lastik (diş blokları), alaşım jant (5 kol), havalandırmalı fren diski, kaliper
{
  const g = new THREE.Group(), X = 3.45;
  const prof = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI; prof.push(new THREE.Vector2(1.18 + .32 * Math.sin(a), -.42 * Math.cos(a))); }
  const tire = new THREE.Mesh(new THREE.LatheGeometry(prof, 72), M(0x1a1b1e, { roughness: .9 })); tire.rotation.z = -Math.PI / 2; tire.position.x = X; g.add(tire);
  for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283; const tb = rbox(.24, .06, .16, .02, M(0x1a1b1e, { roughness: .95 })); tb.position.set(X + (i % 2 ? .12 : -.12), Math.cos(a) * 1.5, Math.sin(a) * 1.5); tb.rotation.x = a; g.add(tb); }
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .7, 64, 1, true), M(0xb0b6be, { metalness: .9, roughness: .25, side: THREE.DoubleSide })); rim.rotation.z = Math.PI / 2; rim.position.x = X; g.add(rim);
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; const sp = rbox(.12, .95, .22, .04, M(0xc2c8cf, { metalness: .9, roughness: .2 })); sp.position.set(X + .3, Math.cos(a) * .55, Math.sin(a) * .55); sp.rotation.x = a; g.add(sp); }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, .2, 32), steel); hub.rotation.z = Math.PI / 2; hub.position.x = X + .3; g.add(hub);
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + .6; const nut = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .06, 6), steel); nut.rotation.z = Math.PI / 2; nut.position.set(X + .42, Math.cos(a) * .16, Math.sin(a) * .16); g.add(nut); }
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .08, 64), M(0x7d838b, { metalness: .85, roughness: .4, emissive: 0xff3a10, emissiveIntensity: 0 })); disc.rotation.z = Math.PI / 2; disc.position.x = X - .1; g.add(disc); g.userData.disc = disc;
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; const h = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .1, 8), black); h.rotation.z = Math.PI / 2; h.position.set(X - .1, Math.cos(a) * .62, Math.sin(a) * .62); g.add(h); }
  part('wheel', g, V(0, DY, 0));
  const cal = new THREE.Group(); const cb = rbox(.32, .55, .3, .06, M(0xc02a20, { roughness: .4, metalness: .3 })); cb.position.set(X - .1, .7, .55); cal.add(cb);
  part('caliper', cal, V(0, DY, 0));
}
// --- şanzıman gövdesi (kesit): ana silindir + alt bölüm (ara mil, diferansiyel) + yan kapak + cıvatalar
{
  const g = new THREE.Group();
  const sh0 = sectionShell([[-2.025, 2.025, 1.22, 1.15, alu]], cutM); for (const h of [sh0.back, sh0.front]) { h.rotation.z = -Math.PI / 2; h.position.x = -.725; }
  const sh = { back: new THREE.Group(), front: new THREE.Group() }; sh.back.add(sh0.back); sh.front.add(sh0.front); g.add(sh.back, sh.front);
  const LY0 = -.55, LY1 = DY - RFR - .25, LH = LY0 - LY1, LC = (LY0 + LY1) / 2;
  const lowB = rbox(2.7, LH, 1.55, .14, alu); lowB.position.set(-1.3, LC, -.78); sh.back.add(lowB);
  const lowF = rbox(2.7, LH, 1.55, .14, alu); lowF.position.set(-1.3, LC, .78); sh.front.add(lowF);
  const lowCut = new THREE.Mesh(new THREE.PlaneGeometry(2.5, LH - .2), cutM); lowCut.position.set(-1.3, LC, -.004); sh.back.add(lowCut);
  for (let i = 0; i < 7; i++) { const rb = rbox(.07, LH - .3, .06, .02, alu); rb.position.set(-2.5 + i * .4, LC, 1.56); sh.front.add(rb); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; const b = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .08, 6), steel); b.rotation.z = Math.PI / 2; b.position.set(-2.72, Math.cos(a) * 1.18, Math.sin(a) * 1.18); (Math.sin(a) < 0 ? sh.back : sh.front).add(b); }
  for (const x of [-2.25, .55]) { const con = rbox(.42, .22, .6, .05, black); con.position.set(x, 1.3, 0); g.add(con); }
  const tx = textTexture(512, 128, null, [['HİBRİT ŞANZIMAN', 52, '#1c2026', 256, 70, 'center'], ['MG1 · MG2 · GÜÇ BÖLÜCÜ', 28, '#3a4048', 256, 112, 'center']]);
  const d = decal(1.5, .38, tx); d.position.set(-1.3, LC - .6, 1.59); sh.front.add(d);
  fadeable(g); g.userData.front = sh.front; part('case', g, V(0, 0, 0));
}
// --- inverter (PCU) üstte
const INV = V(-.8, 2.45, 0);
{
  const g = new THREE.Group();
  const box = rbox(2.7, .6, 1.35, .1, alu); g.add(box);
  for (let i = 0; i < 12; i++) { const fin = rbox(2.4, .12, .04, .015, alu); fin.position.set(0, .34, -.55 + i * .1); g.add(fin); }
  const lid = rbox(2.5, .05, 1.2, .03, aluD); lid.position.y = .3; g.add(lid);
  const hvc = rbox(.4, .35, .7, .06, black); hvc.position.set(-1.5, 0, 0); g.add(hvc);
  for (const z of [-.18, .18]) { const pc = rbox(.12, .2, .2, .03, orangeP); pc.position.set(-1.72, 0, z); g.add(pc); }
  const tx = textTexture(512, 128, null, [['İNVERTER (PCU)', 56, '#1c2026', 256, 70, 'center'], ['DC ↔ AC · VOLTAJ YÜKSELTİCİ', 26, '#3a4048', 256, 112, 'center']]);
  const d = decal(1.4, .35, tx); d.position.set(.1, 0, .68); g.add(d);
  g.position.copy(INV); part('inv', g, V(0, 0, 0));
}
// --- HV batarya (28 NiMH modül) + fan
const BAT = V(-1.4, 4.35, 0);
{
  const g = new THREE.Group();
  const tray = rbox(3.6, .25, 1.6, .06, black); tray.position.y = -.45; g.add(tray);
  for (let i = 0; i < 14; i++) {
    const x = -1.55 + i * .22; const md = rbox(.19, .62, 1.3, .03, M(0x8a919b, { metalness: .4, roughness: .5 })); md.position.set(x, -.04, 0); g.add(md);
    for (const z of [-.5, .5]) { const tm = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .06, 10), copperW); tm.position.set(x, .3, z); g.add(tm); }
    if (i < 13) for (const z of [-.5, .5]) { const bb = rbox(.24, .025, .08, .01, copperW); bb.position.set(x + .11, .34, z); g.add(bb); }
  }
  const fan = new THREE.Group(); const fh = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .3, 40, 1, true), M(0x2a2e33, { side: THREE.DoubleSide, roughness: .5 })); fh.rotation.z = Math.PI / 2; fan.add(fh);
  const bl = new THREE.Group(); for (let i = 0; i < 9; i++) { const b = rbox(.22, .3, .03, .01, M(0x3a3f45, { roughness: .5 })); b.position.set(0, .18, 0); const p = new THREE.Group(); p.add(b); p.rotation.x = i / 9 * 6.283; b.rotation.y = .5; bl.add(p); } fan.add(bl);
  fan.position.set(2.1, -.05, 0); g.add(fan); g.userData.blades = bl;
  const ecu = rbox(.5, .3, .5, .04, M(0x2c3a4a, { roughness: .5 })); ecu.position.set(-1.95, -.15, .45); g.add(ecu);
  const tx = textTexture(512, 128, null, [['HV BATARYA', 56, '#e8f2ee', 256, 70, 'center'], ['28 MODÜL · NiMH', 30, '#e39a35', 256, 112, 'center']]); const d = decal(1.3, .32, tx); d.position.set(0, -.45, .81); g.add(d);
  g.position.copy(BAT); part('bat', g, V(0, 0, 0));
}
// --- kablolar: batarya → inverter (2 kalın), inverter → MG1 (3 faz), inverter → MG2 (3 faz). Aralar ölçülerek döşendi.
const batC = [-.22, .22].map(z => new THREE.CatmullRomCurve3([V(BAT.x - 1.8, BAT.y - .1, z), V(BAT.x - 2.35, BAT.y - .25, z * 1.2), V(INV.x - 2.35, INV.y + .6, z * 1.3), V(INV.x - 1.95, INV.y, z * 1.1), V(INV.x - 1.78, INV.y, z)]));
const ph1 = [-.16, 0, .16].map(z => new THREE.CatmullRomCurve3([V(-2.05, INV.y - .3, z), V(-2.1, INV.y - .65, z), V(-2.25, 1.75, z), V(-2.25, 1.42, z)]));
const ph2 = [-.16, 0, .16].map(z => new THREE.CatmullRomCurve3([V(.35, INV.y - .3, z), V(.4, INV.y - .65, z), V(.55, 1.75, z), V(.55, 1.42, z)]));
const cBat = batC.map(c => energyCable(c, .07)), cM1 = ph1.map(c => energyCable(c, .045)), cM2 = ph2.map(c => energyCable(c, .045));
clashCheck([['bat+', batC[0], .07], ['bat-', batC[1], .07], ...ph1.map((c, i) => ['mg1-' + i, c, .045]), ...ph2.map((c, i) => ['mg2-' + i, c, .045])]);
// akış parçacıkları (motor çalışınca yakıt yanma ışığı yerine bobin ışıkları kullanılır)
const exhaust = makeFlow(20, M(0xbfc4cc, { transparent: true, opacity: .35, roughness: 1 }), .09, obj);
const fanAir = makeFlow(16, M(0x9fe8ff, { transparent: true, opacity: .5, emissive: 0x4ac8ff, emissiveIntensity: .4 }), .03, obj);
enableShadows(rig);

// ---------- 4) HIZLAR (dev/dk) ve açılar
const vis = t => slowMo(t) ? 2 * Math.PI / 60 / 40 : 2 * Math.PI / 60 / 6;
function nR(t) {
  if (t < T.slow) return 1500; if (t < T.ev) return 1500 * (1 - seg(t, T.slow, T.ev - .5));
  if (t < T.start) return 1200 * seg(t, T.ev, T.start); if (t < T.split) return 1200 + 400 * seg(t, T.start, T.split);
  if (t < T.brake) return 1600; if (t < T.accel) return 1600 - 1100 * seg(t, T.brake, T.accel - .4);
  if (t < T.sum) return 500 + 1900 * seg(t, T.accel, T.sum); return 2200;
}
function nC(t) {
  if (t < T.start) return 0; if (t < T.split) return 1400 * seg(t, T.start, T.start + 1.4) + 600 * seg(t, T.start + 1.4, T.split);
  if (t < T.ecvt) return 2000; if (t < T.brake) return (30 * nSdrive(t) + 78 * nR(t)) / 108;
  if (t < T.accel) return 2000 * (1 - seg(t, T.brake, T.brake + 1.0)); if (t < T.sum) return 3800 * seg(t, T.accel, T.accel + 1.0);
  return 2200;
}
const nSdrive = t => t < T.eff ? 1300 + 1500 * Math.sin((t - T.ecvt) * 1.15) * seg(t, T.ecvt, T.ecvt + .8) : 1300 + (Math.sin((T.eff - T.ecvt) * 1.15) * 1500) * (1 - seg(t, T.eff, T.eff + 1)) ;
const nS = t => (t > T.ecvt && t < T.brake) ? nSdrive(t) : (108 * nC(t) - 78 * nR(t)) / 30;
const aR = angleFrom(t => nR(t) * vis(t), 80), aC = angleFrom(t => nC(t) * vis(t), 80), aS = angleFrom(t => nS(t) * vis(t), 80);

// ---------- 5) PATLATMA, KAMERA, ETİKETLER, KAPLAMA
const EXPX = { engine: -2.2, damper: -2.0, input: -1.2, mg1S: -1.6, mg1R: -1.6, sun: -.3, mg2S: 2.4, mg2R: 2.4, sun2: 1.2, car2: 1.2, p20: 1.2, p21: 1.2, p22: 1.2, p23: 1.2, wheel: 1.0, caliper: 1.0 };
const exA = t => seg(t, T.explode, T.explode + .8) * (1 - seg(t, T.regroup, T.regroup + .7));
const EXPB = { engine: -4.2, damper: -3.6, input: -2.8, mg1S: -2.3, mg1R: -2.3 };
const exB = t => seg(t, T.split - .6, T.split + .3) * (1 - seg(t, T.wheel, T.wheel + .6)) + seg(t, T.secret - .6, T.secret + .3) * (1 - seg(t, T.eff - .7, T.eff - .1));
const L = 'L', PSDV = [-1, .32, .5], PSDF = [-1.0, .45, .75];
const camAt = makeCam([
  [0, [-1.6, -.4, 0], 22.0, DIR0], [T.slow, [-1.6, -.4, 0], 21.0, DIR0], [T.explode + .9, [-1.9, .1, 0], 9.0, PSDF, L],
  [T.psd + .6, [XPSD - .3, 0, 0], 3.6, PSDV, L], [T.sun, [XPSD - .3, 0, 0], 3.1, PSDV, L], [T.carrier, [XPSD - .3, .1, 0], 3.3, PSDV, L],
  [T.eng, [-3.6, .2, 0], 8.0, PSDF, L], [T.eng + 1.0, [-3.6, .2, 0], 7.6, PSDF, L], [T.ring, [XPSD - .2, 0, 0], 3.9, PSDV, L], [T.regroup, [-1.0, -.5, 0], 12.0, DIR0],
  [T.ev + .5, [-.6, -.3, 0], 16.0, DIR0], [T.batt + .3, [-1.3, 3.3, 0], 6.8, DIR0], [T.mg2 + .3, [.4, .0, 0], 5.2, DIR0], [T.start - .3, [.3, -1.0, 0], 8.5, DIR0],
  [T.start + .5, [-2.8, .4, 0], 6.4, DIR0], [T.split + .5, [XPSD - .3, 0, 0], 3.9, PSDV, L], [T.wheel - .3, [XPSD - .3, 0, 0], 4.2, PSDV, L], [T.wheel + .4, [.6, -2.4, 0], 8.6, DIR0], [T.gen + .3, [-2.1, .9, 0], 5.6, DIR0],
  [T.elec + .3, [-.9, 2.0, 0], 8.4, DIR0], [T.secret + .5, [XPSD - .3, 0, 0], 3.8, PSDV, L], [T.ratio, [XPSD - .3, 0, 0], 4.4, PSDV, L],
  [T.eff + .5, [-3.8, .3, 0], 6.5, DIR0], [T.brake - .5, [-3.8, .3, 0], 6.3, DIR0], [T.brake + .5, [2.4, -3.4, 0], 7.2, DIR0], [T.brake + 1.9, [2.2, -3.2, 0], 7.6, DIR0], [T.brake + 2.6, [-.5, .5, 0], 13.5, DIR0],
  [T.accel + .4, [-.8, -.2, 0], 15.5, DIR0], [T.sum + .3, [-.8, -2.6, 0], 16.5, DIR0], [T.back + .4, [-.9, -.2, 0], 18.0, DIR0],
  [T.ask + .5, [-.9, 3.2, 0], 21.0, DIR0], [T.title - .3, [-.9, 3.0, 0], 20.5, DIR0], [T.end, [-.9, .4, 0], 19.0, DIR0],
]);
const at = (k, v) => () => P[k].localToWorld(v.clone().sub(P[k].userData.base));
const LAB = [
  ['GÜNEŞ DİŞLİSİ → MG1', at('sun', V(XPSD - .1, .2, .25)), T.sun + .2, T.carrier - .1, -420, -300],
  ['MG1 (KÜÇÜK MOTOR)', at('mg1R', V(-2.3, .5, 0)), T.sun + 1.2, T.carrier - .1, -380, 220],
  ['4 PLANET + TAŞIYICI', at('pl0', V(XPSD - .12, .3, .3)), T.carrier + .2, T.ring - .1, 120, -300],
  ['BENZİNLİ MOTOR', at('engine', V(-4.3, 1.5, .5)), T.eng + .3, T.ring - .1, -360, -220],
  ['ÇEMBER DİŞLİ (78 DİŞ)', at('ring', V(XPSD - .13, .75, .35)), T.ring + .2, T.regroup - .1, 120, -320],
  ['MG2 → TEKERLER', at('mg2R', V(.5, .7, 0)), T.ring + 1.2, T.regroup - .1, 140, 260],
  ['HV BATARYA', at('bat', V(BAT.x, BAT.y + .3, .6)), T.batt + .3, T.mg2 - .2, 100, -220],
  ['İNVERTER', at('inv', V(INV.x - .5, INV.y + .3, .6)), T.batt + .9, T.mg2 - .2, -300, 200],
  ['MG2 ÇEKER', at('mg2R', V(.5, .66, 0)), T.mg2 + .5, T.start - .3, 140, -240],
  ['MG1 MOTORU ÇALIŞTIRIR', at('mg1R', V(-2.3, .45, 0)), T.start + .5, T.split - .3, -40, -300],
  ['TEKERE', at('wheel', V(3.45, DY + 1.5, .3)), T.wheel + .4, T.gen - .2, -300, -220],
  ['MG1 ELEKTRİK ÜRETİR', at('mg1R', V(-2.3, .45, 0)), T.gen + .4, T.elec - .2, -60, -300],
  ['JENERATÖR', at('mg2R', V(.5, .66, 0)), T.brake + 2.8, T.accel - .2, 140, -240],
];
const SUBS = [
  [T.ev, T.batt, 'BENZİN MOTORU KAPALI'], [T.batt, T.mg2, 'BATARYA → İNVERTER → MG2'], [T.mg2, T.start, 'ARABA SESSİZCE KALKAR'], [T.start, T.split, 'MG1 MOTORU ÇEVİRİR'],
  [T.split, T.wheel, 'MOTOR GÜCÜ İKİYE AYRILIR'], [T.wheel, T.gen, '~%72 → DOĞRUDAN TEKERE'], [T.gen, T.elec, '~%28 → MG1 → ELEKTRİK'], [T.elec, T.secret, 'ELEKTRİK → MG2 YA DA BATARYA'],
  [T.ecvt, T.ratio, 'MG1 HIZI ↔ MOTOR DEVRİ'], [T.ratio, T.eff, 'KADEMESİZ ORAN: e-CVT'], [T.eff, T.brake, 'MOTOR VERİMLİ DEVİRDE'],
  [T.brake, T.accel, 'FREN ENERJİSİ → BATARYA'], [T.accel, T.sum, 'MOTOR + MG2 BİRLİKTE'],
];
const socAt = t => t < T.ev ? 62 : t < T.start ? 62 - 6 * seg(t, T.ev, T.start) : t < T.brake ? 56 + 3 * seg(t, T.elec, T.brake) : t < T.accel ? 59 + 6 * seg(t, T.brake + .5, T.accel) : 65 - 5 * seg(t, T.accel, T.sum);
function drawLever(c, t, a) {     // hız çizgisi (nomogram): S —— C —— R; C, S'den Zr/(Zs+Zr) uzaklıkta
  if (a < .01) return; c.globalAlpha = a;
  const x0 = 600, y0 = 180, w = 420, h = 400, ax = [x0 + 50, x0 + 50 + 320 * ZR / (ZS + ZR), x0 + 370], yOf = v => y0 + 60 + (7000 - v) / 12000 * (h - 130);
  c.fillStyle = 'rgba(8,16,14,.92)'; c.fillRect(x0, y0, w, h); c.strokeStyle = '#e8f2ee'; c.lineWidth = 3; c.strokeRect(x0, y0, w, h);
  c.font = `bold 24px ${FONT}`; c.fillStyle = '#9fb3ad'; c.fillText('HIZ ÇİZGİSİ (dev/dk)', x0 + 16, y0 + 32);
  c.fillStyle = 'rgba(232,242,238,.25)'; c.fillRect(x0 + 20, yOf(0), w - 40, 2);
  const vs = [nS(t), nC(t), nR(t) * ZR2 / ZS2 * 0 + nR(t)], cols = ['#4ac8ff', '#ff9a30', '#62d6a0'], nm = ['MG1', 'MOTOR', 'MG2'];
  for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(232,242,238,.35)'; c.fillRect(ax[i] - 1, y0 + 50, 3, h - 110); }
  c.strokeStyle = '#e8f2ee'; c.lineWidth = 4; c.beginPath(); c.moveTo(ax[0], yOf(vs[0])); c.lineTo(ax[2], yOf(vs[2])); c.stroke();
  for (let i = 0; i < 3; i++) {
    const y = yOf(vs[i]); c.fillStyle = cols[i]; c.beginPath(); c.arc(ax[i], y, 13, 0, 6.283); c.fill();
    c.font = `bold 22px ${FONT}`; const s = String(Math.round(vs[i] / 10) * 10); const wv = c.measureText(s).width; c.fillText(s, Math.min(x0 + w - 12 - wv, Math.max(x0 + 10, ax[i] - wv / 2)), y - 22);
    c.font = `bold 22px ${FONT}`; const wn = c.measureText(nm[i]).width; c.fillText(nm[i], Math.min(x0 + w - 10 - wn, ax[i] - wn / 2), y0 + h - 22);
  }
  c.globalAlpha = 1;
}
const O = {
  badge: ['ÇOK HIZLI. ZAMANI YAVAŞLATIYORUZ...', T.badge, T.explode + .4],
  slow: [T.slow + .4, T.fast - .3, 'YAVAŞ ÇEKİM ×40'], fast: 'ELEKTRİKLE 25 KM/S',
  title: ['HİBRİT ARABA', 'NASIL ÇALIŞIR?', T.title],
  extra: (c, t) => {
    const m = (a, b) => seg(t, a, a + .3) * (1 - seg(t, b - .3, b));
    if (t < T.explode + .5) {
      c.globalAlpha = 1 - seg(t, T.explode, T.explode + .5);
      c.font = `bold 52px ${FONT}`; const s1 = 'BENZİN YAKMADAN NASIL GİDER?', w1 = c.measureText(s1).width;
      c.fillStyle = 'rgba(8,16,14,.92)'; c.fillRect(540 - w1 / 2 - 26, 150, w1 + 52, 150); c.strokeStyle = '#e8f2ee'; c.lineWidth = 3; c.strokeRect(540 - w1 / 2 - 26, 150, w1 + 52, 150);
      c.fillStyle = '#e8f2ee'; c.fillText(s1, 540 - w1 / 2, 218);
      c.font = `bold 36px ${FONT}`; const s2 = 'MOTOR KAPALI · TEKERLER DÖNÜYOR'; const w2 = c.measureText(s2).width; c.fillStyle = '#62d6a0'; c.fillText(s2, 540 - w2 / 2, 272); c.globalAlpha = 1;
    }
    drawSection(c, t, 1, 'KALKIŞ', T.ev, T.start - .1); drawSection(c, t, 2, 'SEYİR', T.start, T.secret - .1); drawSection(c, t, 3, 'e-CVT', T.secret, T.brake - .1);
    drawSection(c, t, 4, 'FREN', T.brake, T.accel - .1); drawSection(c, t, 5, 'HIZLANMA', T.accel, T.sum - .1);
    if (t > T.ev && t < T.sum) { drawLever(c, t, m(T.ev, T.sum)); drawMeter(c, 56, 236, 'BATARYA', socAt(t), 100, '%', '#62d6a0', m(T.ev, T.sum)); }
    drawChecklist(c, t, 'NEDEN AZ YAKAR?', [['KALKIŞ ELEKTRİKLE', T.sum + .1], ['MOTOR VERİMLİ DEVİRDE', T.sum + .8], ['FREN ENERJİSİ BATARYAYA', T.sum2 + .6]], 1080, T.back + .6);
    drawQuestion(c, t, T.ask, ['HİÇ HİBRİT ARAÇ', 'KULLANDIN MI?'], ['A) EVET, ARABAM HİBRİT', 'B) TAKSİDE / KİRALIKTA', 'C) HİÇ KULLANMADIM'], ['ABS FREN NASIL ÇALIŞIR?', T.next], T.title - .3);
    const s = SUBS.find(([a, b]) => t > a && t < b);
    if (s) { const a = m(s[0], s[1]); c.globalAlpha = a; c.font = `bold 32px ${FONT}`; const w = c.measureText(s[2]).width; c.fillStyle = 'rgba(8,16,14,.9)'; c.fillRect(540 - w / 2 - 22, 1560, w + 44, 60); c.strokeStyle = '#62d6a0'; c.lineWidth = 3; c.strokeRect(540 - w / 2 - 22, 1560, w + 44, 60); c.fillStyle = '#e8f2ee'; c.fillText(s[2], 540 - w / 2, 1601); c.globalAlpha = 1; }
  },
};

// ---------- 6) KARE
const PL = [0, 1, 2, 3].map(k => 'pl' + k), P2 = [0, 1, 2, 3].map(k => 'p2' + k);
function update(t) {
  const ex = exA(t);
  const eb = exB(t);
  for (const k in P) { P[k].position.copy(P[k].userData.base); const e = EXPX[k]; if (e) P[k].position.x += e * ex; const e2 = EXPB[k]; if (e2) P[k].position.x += e2 * eb; }
  const cut = seg(t, T.cut, T.cut + .7) * (1 - seg(t, T.back, T.back + .6));
  const caseV = 1 - seg(t, T.explode - .3, T.explode + .3) + seg(t, T.regroup + .3, T.regroup + .8);
  setOpacity(P.case.userData.front, Math.min(1, caseV) * (1 - cut));
  P.case.children[0].children.forEach(o => { if (o !== P.case.userData.front) setOpacity(o, Math.min(1, caseV)); });
  for (const k of ['mg1S', 'mg2S']) setOpacity(P[k].userData.front, (1 - cut) * (1 - ex));
  const env = 1 - seg(t, T.explode, T.explode + .4) + seg(t, T.regroup + .3, T.regroup + .8);
  for (const k of ['inv', 'bat']) { P[k].traverse(o => { if (o.isMesh && !o.material.transparent) { o.material = o.material.clone(); o.material.transparent = true; } }); setOpacity(P[k], Math.min(1, env)); }
  [...cBat, ...cM1, ...cM2].forEach(cb => cb.visible = env > .05);
  // dönüşler
  const r = aR(t), cr = aC(t), s = aS(t);
  P.sun.children[0].rotation.x = s; P.sun.children[0].userData.gear.rotation.x = Math.PI / 2; P.mg1R.children[0].rotation.x = s;
  P.carrier.children[0].rotation.x = cr; P.input.children[0].rotation.x = cr; P.damper.children[0].rotation.x = cr; P.engine.children[0].userData.pul.rotation.x = cr;
  const pAbs = cr - (s - cr) * ZS / ZP;
  PL.forEach((k, i) => { const b = PLANETS[i] + cr; P[k].position.y = Math.cos(b) * RC; P[k].position.z = Math.sin(b) * RC; P[k].children[0].children[0].rotation.x = psiP[i] + Math.PI / 2 + pAbs; });
  const ring = P.ring.children[0]; ring.rotation.x = r; ring.userData.r1.rotation.x = psiR + Math.PI / 2; ring.userData.r2.rotation.x = psiR2 + Math.PI / 2;
  const s2 = -r * ZR2 / ZS2; P.sun2.children[0].rotation.x = s2 + Math.PI / 2; P.mg2R.children[0].rotation.x = s2;
  P2.forEach((k, i) => { P[k].children[0].rotation.x = psiP2[i] + Math.PI / 2 - s2 * ZS2 / ZP2; });
  const cn = -r * ZCD / ZCN; const cg = P.counter.children[0]; cg.userData.cn.rotation.x = psiCN + Math.PI / 2 + cn; cg.userData.fp.rotation.x = Math.PI / 2 + cn;
  const dv = -cn * ZFP / ZFR; P.diff.children[0].children[0].rotation.x = psiFR + Math.PI / 2 + dv; P.diff.children[0].children[1].rotation.x = dv; P.wheel.children[0].rotation.x = dv;
  P.bat.children[0].userData.blades.rotation.x = t * 9;
  // ışık kodları: motor gücü (turuncu), MG1 elektrik (mavi), tekere giden (yeşil)
  const engOn = nC(t) > 50, sm_ = slowMo(t);
  glowC.emissiveIntensity = engOn ? .55 + .25 * Math.sin(t * 6) : 0;
  glowS.emissiveIntensity = Math.abs(nS(t)) > 50 && (engOn || t < T.ev) ? .45 : 0;
  glowR.emissiveIntensity = nR(t) > 50 ? .2 : 0;
  for (let i = 0; i < 4; i++) P.engine.children[0].userData['c' + i].material.emissiveIntensity = engOn && Math.sin(cr * 2 + i * Math.PI / 2) > .7 ? 2 : 0;
  P.wheel.children[0].userData.disc.material.emissiveIntensity = .5 * inW(t, T.brake + 1.8, T.accel) * 0;
  // enerji akışı: mod
  const regen = t > T.brake && t < T.accel, mg1gen = engOn && !regen && nS(t) > 0, mg1mot = t > T.start && t < T.start + 1.6;
  const batOut = (!engOn && !regen) || (t > T.accel && t < T.sum) || mg1mot;
  const batIn = regen || (t > T.elec && t < T.brake);
  cBat.forEach(cb => cb.userData.set(t, batOut ? 1 : batIn ? -1 : 0, .8));
  cM2.forEach(cb => cb.userData.set(t, regen ? -1 : (nR(t) > 50 ? 1 : 0), .8));
  cM1.forEach(cb => cb.userData.set(t, mg1mot ? 1 : mg1gen ? -1 : 0, .8));
  exhaust(t, (i, u) => V(-4.0 + u * .3, -.4 - u * 1.4, -1.05 - u * .2), .5, engOn ? 20 : 0);
  fanAir(t, (i, u) => V(BAT.x + 2.3 + u * .6, BAT.y - .05 + .25 * Math.sin(i * 2.4), .25 * Math.cos(i * 1.7)), .8, t > T.ev ? 16 : 0);
}

window.DURATION = T.end;
window.spriteHide = () => { obj.children.forEach(c => { if (c.isMesh) c.visible = false; }); };
window.renderAt = t => frame(t, update, camAt, LAB, O, -150 * seg(t, T.title - .2, T.title + .6));
window.READY = true;
