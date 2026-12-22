// KONU: Common rail enjektör — Batu'nun referans görsellerine göre detaylı örnek (seslendirmesiz)
import {
  THREE, V, sm, seg, M, mats, xAxis, cyl, rbox, fadeable, setOpacity, textTexture, decal, spring,
  P, part, makeCam, DIR0, frame, rig, obj, drawMeter, makeFlow, brushedTexture, noiseTexture, sectionShell,
} from './engine3d.js';

// ---------- 1) ZAMAN
const T = { badge: .4, slow: 2.4, explode: 3.0, top: 4.1, bot: 5.9, regroup: 7.5, cut: 8.5, inner: 9.4, fill: 11.4, open: 13.4, spray: 14.4, close: 16.4, coke: 17.2, back: 20.8, fast: 21.8, end: 25.0 };
const inW = (t, a, b) => seg(t, a, a + .4) * (1 - seg(t, b - .3, b));

// ---------- 2) MALZEMELER
const steel = M(0xc9ced6, { metalness: .85, roughness: .25 }), steelD = M(0x8c939e, { metalness: .8, roughness: .35 });
const cast = M(0xa3a9b2, { metalness: .65, roughness: .6, bumpMap: noiseTexture(256, 3), bumpScale: 1.2 });
const plastic = M(0x1b1e22, { roughness: .55 }), plasticD = M(0x101215, { roughness: .7 });
const capM = M(0xffffff, { map: brushedTexture('#b4bac3'), metalness: .55, roughness: .4, side: THREE.DoubleSide });
const copper = M(0xc8743a, { metalness: .8, roughness: .3, emissive: 0x3a8cff, emissiveIntensity: 0 });
const hpM = M(0xffb020, { emissive: 0xff9000, emissiveIntensity: .6, roughness: .3 }), lpM = M(0x5ab8ff, { emissive: 0x2a80e0, emissiveIntensity: .4, roughness: .3 });
const chamberM = M(0xffa020, { emissive: 0xff7a00, emissiveIntensity: .9 });
const cokeM = M(0x17130f, { roughness: 1, bumpMap: noiseTexture(128, 4), bumpScale: 3 });
const headM = M(0x5a5f66, { metalness: .5, roughness: .55 });

// ---------- 3) PARÇALAR (eksen y, meme ucu y=0)
// üst grup: bobin kapağı (plastik) + manyetik somun + soket + geri dönüş çıkışı
{
  const g = new THREE.Group();
  const sh = sectionShell([[3.95, 4.4, .42, .3, steel], [4.4, 4.85, .37, .2, plastic]], capM);
  g.add(sh.back, sh.front); g.userData = { front: sh.front };
  for (const y of [4.05, 4.3]) { const gr = new THREE.Mesh(new THREE.TorusGeometry(.42, .012, 6, 48), steelD.clone()); gr.rotation.x = Math.PI / 2; gr.position.y = y; sh.front.add(gr); }
  const topc = new THREE.Mesh(new THREE.CylinderGeometry(.16, .17, .16, 32), steel); topc.position.y = 4.93; g.add(topc);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.37, .02, 8, 48), plasticD); rim.rotation.x = Math.PI / 2; rim.position.y = 4.85; g.add(rim);
  // soket (açılı)
  const conn = new THREE.Group();
  conn.add(rbox(.46, .36, .34, .05, plastic));
  const mouth = rbox(.05, .26, .24, .02, plasticD); mouth.position.x = .235; conn.add(mouth);
  for (const z of [-.06, .06]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.04, .05, .04), M(0xd8b45a, { metalness: .9, roughness: .2 })); p.position.set(.24, 0, z); conn.add(p); }
  const latch = rbox(.2, .05, .16, .02, plastic); latch.position.set(.05, .2, 0); conn.add(latch);
  conn.position.set(.42, 4.78, 0); conn.rotation.z = .55; g.add(conn);
  const neck = rbox(.22, .26, .26, .04, plastic); neck.position.set(.25, 4.66, 0); neck.rotation.z = .55; g.add(neck);
  // geri dönüş çıkışı: kulak + altıgen + hortum ucu
  const lug = rbox(.24, .18, .2, .04, steelD); lug.position.set(-.48, 4.32, 0); g.add(lug);
  const lh = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .1, 6), steel); lh.position.set(-.56, 4.45, 0); lh.rotation.z = .3; g.add(lh);
  const nip = new THREE.Mesh(new THREE.CylinderGeometry(.035, .045, .28, 16), steel); nip.position.set(-.62, 4.62, 0); nip.rotation.z = .3; g.add(nip);
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.TorusGeometry(.045, .01, 6, 16), steel); b.position.set(-.6 - i * .025, 4.58 + i * .07, 0); b.rotation.x = Math.PI / 2; b.rotation.y = -.3; g.add(b); }
  part('top', g, V(0, 0, 0));
}
// gövde: döküm üst gövde + kademeli alt gövde (kesitli) + 45° yüksek basınç girişi
{
  const g = new THREE.Group();
  const sh = sectionShell([[3.1, 3.95, .4, .16, cast], [2.3, 3.1, .28, .07, steel], [1.25, 2.3, .3, .12, steel]], capM);
  g.add(sh.back, sh.front); g.userData = { front: sh.front };
  for (const y of [2.32, 2.62, 3.1]) { const gr = new THREE.Mesh(new THREE.TorusGeometry(y < 3 ? .282 : .4, .012, 6, 48), steelD.clone()); gr.rotation.x = Math.PI / 2; gr.position.y = y; sh.front.add(gr); }
  const boss = rbox(.2, .6, .5, .06, cast); boss.position.set(-.33, 3.5, 0); g.add(boss);
  const arm = new THREE.Group();
  const a1 = new THREE.Mesh(new THREE.CylinderGeometry(.17, .2, .5, 32), cast); a1.position.y = .25; arm.add(a1);
  const hx = new THREE.Mesh(new THREE.CylinderGeometry(.21, .21, .18, 6), steel); hx.position.y = .58; arm.add(hx);
  const th = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .32, 32), steel); th.position.y = .83; arm.add(th);
  for (let i = 0; i < 7; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(.152, .012, 6, 32), steelD); r.rotation.x = Math.PI / 2; r.position.y = .7 + i * .04; arm.add(r); }
  const bore = new THREE.Mesh(new THREE.CircleGeometry(.07, 24), M(0x0a0b0d)); bore.rotation.x = -Math.PI / 2; bore.position.y = .995; arm.add(bore);
  arm.position.set(.28, 3.42, 0); arm.rotation.z = -Math.PI / 4; g.add(arm);
  const tx = textTexture(512, 192, null, [['2000 BAR', 70, '#2a2e34', 256, 90, 'center'], ['C3-7F3K-92XA', 40, '#2a2e34', 256, 160, 'center']]);
  const d = decal(.36, .14, tx); d.position.set(0, 2.75, .283); sh.front.add(d);
  part('body', g, V(0, 0, 0));
}
// meme somunu + meme (kesitli)
{
  const n = sectionShell([[.85, 1.25, .34, .19, steelD, true]], capM);
  const g = new THREE.Group(); g.add(n.back, n.front); g.userData = { front: n.front }; part('nozNut', g, V(0, 0, 0));
  const z = sectionShell([[.55, .85, .19, .06, steel], [.18, .55, .13, .05, steel]], capM);
  const g2 = new THREE.Group(); g2.add(z.back, z.front); g2.userData = { front: z.front };
  const tipB = new THREE.Mesh(new THREE.ConeGeometry(.13, .18, 32, 1, true, Math.PI / 2, Math.PI), steel); tipB.rotation.x = Math.PI; tipB.position.y = .09; g2.add(tipB);
  const tipF = new THREE.Mesh(new THREE.ConeGeometry(.13, .18, 32, 1, false, -Math.PI / 2, Math.PI), steel.clone()); tipF.rotation.x = Math.PI; tipF.position.y = .09; z.front.add(tipF);
  const sac = new THREE.Mesh(new THREE.SphereGeometry(.035, 16, 10), M(0x2a2d31)); sac.position.y = .07; g2.add(sac);
  const wash = new THREE.Mesh(new THREE.TorusGeometry(.2, .028, 10, 40), M(0xc87a3a, { metalness: .9, roughness: .25 })); wash.rotation.x = Math.PI / 2; wash.position.y = .84; z.front.add(wash);
  // koklaşma birikintisi (meme ucunda)
  const crust = new THREE.Group();
  for (let i = 0; i < 60; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.016 + (i % 4) * .006, 8, 6), cokeM); const a = Math.PI * 1.02 + (i * 2.399) % (Math.PI * .96), h = .012 + (i % 15) * .022; const r = (h < .18 ? h / .18 * .13 : .13) + .006; b.position.set(Math.cos(a) * r, h, Math.sin(a) * r); b.scale.y = .6; crust.add(b); }
  g2.add(crust); g2.userData.crust = crust;
  part('nozzle', g2, V(0, 0, 0));
}
// iç parçalar
{
  const coil = new THREE.Group();
  const hous = new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, .36, 40, 1, true), M(0x2a2d31, { metalness: .5, side: THREE.DoubleSide })); coil.add(hous);
  for (let i = 0; i < 8; i++) for (const r of [.16, .21]) { const w = new THREE.Mesh(new THREE.TorusGeometry(r, .026, 8, 40), copper); w.rotation.x = Math.PI / 2; w.position.y = -.14 + i * .04; coil.add(w); }
  coil.add(new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .38, 24), steelD));
  part('coil', coil, V(0, 4.17, 0));
  const arm = new THREE.Group();
  arm.add(new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .05, 32), steel));
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .16, 12), steel); pin.position.y = -.09; arm.add(pin);
  const sp = spring(.05, .16, 5, .009, steel); sp.rotation.z = Math.PI / 2; sp.position.y = .12; arm.add(sp);
  part('arm', arm, V(0, 3.92, 0));
  part('ball', new THREE.Mesh(new THREE.SphereGeometry(.05, 24, 16), M(0xf2f5f8, { metalness: 1, roughness: .08 })), V(0, 3.78, 0));
  const vpl = new THREE.Group(); vpl.add(new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .04, 32), steelD));
  for (let i = 0; i < 4; i++) { const h = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .045, 10), M(0x111316)); const a = i * 1.571 + .7; h.position.set(Math.cos(a) * .09, 0, Math.sin(a) * .09); vpl.add(h); }
  part('vplate', vpl, V(0, 3.71, 0));
  const vp = new THREE.Group();
  const v1 = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .22, 32), steel); vp.add(v1);
  for (let i = 0; i < 4; i++) { const h = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .03, 10).rotateZ(Math.PI / 2), M(0x111316)); const a = i * 1.571; h.position.set(Math.cos(a) * .13, -.03, Math.sin(a) * .13); h.rotation.y = -a; vp.add(h); }
  const gr = new THREE.Mesh(new THREE.TorusGeometry(.132, .01, 6, 32), M(0x1a1d22)); gr.rotation.x = Math.PI / 2; gr.position.y = .06; vp.add(gr);
  part('vpiece', vp, V(0, 3.57, 0));
  part('chamber', new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .1, 24), chamberM), V(0, 3.41, 0));
  const ndl = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 2.9, 20), steel); shaft.position.y = 1.75; ndl.add(shaft);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(.065, .065, .14, 24), steel); head.position.y = 3.27; ndl.add(head);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .05, 24), steelD); col.position.y = 1.4; ndl.add(col);
  const lower = new THREE.Mesh(new THREE.CylinderGeometry(.048, .048, .55, 20), steel); lower.position.y = .44; ndl.add(lower);
  const tipN = new THREE.Mesh(new THREE.ConeGeometry(.048, .14, 20), steel); tipN.rotation.x = Math.PI; tipN.position.y = .1; ndl.add(tipN);
  part('needle', ndl, V(0, 0, 0));
  const ns = spring(.085, .75, 10, .016, steel); ns.rotation.z = Math.PI / 2; part('nSpring', ns, V(0, 1.82, 0));
}
// kanallar (kesit düzleminde): yüksek basınç (turuncu), geri dönüş (mavi)
const hpPts = [V(.98, 4.12, 0), V(.55, 3.7, 0), V(.3, 3.42, 0), V(.22, 3.2, 0), V(.22, 1.35, 0), V(.16, 1.0, 0), V(.09, .62, 0), V(.06, .3, 0), V(.05, .16, 0)];
const hpCurve = new THREE.CatmullRomCurve3(hpPts);
const ztPts = [V(.22, 3.42, 0), V(.12, 3.42, 0), V(.07, 3.41, 0)];
const retPts = [V(0, 3.82, 0), V(-.08, 3.86, 0), V(-.22, 3.9, 0), V(-.28, 4.1, 0), V(-.42, 4.3, 0), V(-.58, 4.5, 0), V(-.66, 4.78, 0)];
const retCurve = new THREE.CatmullRomCurve3(retPts);
part('hpCh', new THREE.Mesh(new THREE.TubeGeometry(hpCurve, 96, .028, 10), hpM), V(0, 0, .004));
part('zCh', new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ztPts), 16, .014, 8), hpM), V(0, 0, .004));
part('retCh', new THREE.Mesh(new THREE.TubeGeometry(retCurve, 64, .024, 10), lpM), V(0, 0, .004));
// rail + boru, motor (silindir kapağı, piston) — açılış ve kapanış
{
  const g = new THREE.Group();
  const r = cyl(.2, .2, 3.4, M(0xa8afb8, { metalness: .8, roughness: .3 }), 40); r.position.set(1.9, 0, 0); g.add(r);
  for (let i = 0; i < 4; i++) { const o = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .16, 6), steelD); o.position.set(.6 + i * .8, -.22, 0); g.add(o); }
  const sen = cyl(.1, .1, .28, plastic, 20); sen.position.set(3.75, 0, 0); g.add(sen);
  const t2 = textTexture(512, 64, null, [['COMMON RAIL · 2000 BAR', 38, '#1a1d22', 256, 46, 'center']]); const d = decal(1.4, .16, t2); d.position.set(1.9, 0, .202); g.add(d);
  const hp = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(.7, -1.95, 0), V(.62, -1.4, 0), V(.55, -.7, 0), V(.55, -.22, 0)]), 48, .05, 12), steel); g.add(hp);
  fadeable(g); part('rail', g, V(.45, 6.1, 0));
}
const eng = new THREE.Group(); rig.add(eng);
{
  const head = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.6, 2.2), headM); head.position.set(0, 1.25, -1.15); eng.add(head);
  const face = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.6, .02), M(0x3a3e44, { roughness: .8 })); face.position.set(0, 1.25, -.04); eng.add(face);
  const cover = rbox(3.3, .35, 2.1, .08, M(0x2b2f36, { roughness: .5 })); cover.position.set(0, 2.25, -1.15); eng.add(cover);
  const gasket = new THREE.Mesh(new THREE.BoxGeometry(3.42, .05, 2.22), M(0x8a5a2a)); gasket.position.set(0, .45, -1.15); eng.add(gasket);
  for (const x of [-.75, .75]) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 1.9, 12), steel); st.position.set(x, 1.1, -.25); eng.add(st);
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(.32, .22, .08, 32), steel); hd.position.set(x, .2, -.25); eng.add(hd);
    const vs = spring(.14, .55, 7, .02, steel); vs.rotation.z = Math.PI / 2; vs.position.set(x, 2.0, -.25); eng.add(vs);
  }
  const gp = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 1.6, 16), M(0x9aa1ab, { metalness: .8 })); gp.position.set(-.45, 1.05, .2); gp.rotation.z = -.45; eng.add(gp);
  for (const [x, y] of [[-1.35, 1.6], [-1.2, .85], [1.3, 1.65], [1.35, .8], [-.4, 1.85], [.45, 1.9]]) { const w = new THREE.Mesh(new THREE.CircleGeometry(.13, 24), M(0x1a3a5a, { emissive: 0x103050, emissiveIntensity: .5 })); w.position.set(x, y, -.02); eng.add(w); }
  const cylw = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 2.6, 48, 1, true, Math.PI / 2, Math.PI), M(0x6a7078, { metalness: .5, roughness: .45, side: THREE.DoubleSide })); cylw.position.set(0, -1.0, 0); eng.add(cylw);
  const pis = new THREE.Group();
  pis.add(new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 1.0, 48), M(0xb8bec8, { metalness: .7, roughness: .3 })));
  const bowl = new THREE.Mesh(new THREE.TorusGeometry(.45, .18, 16, 40), M(0x5a5f66, { metalness: .6 })); bowl.rotation.x = Math.PI / 2; bowl.position.y = .48; pis.add(bowl);
  for (let i = 0; i < 3; i++) { const rg = new THREE.Mesh(new THREE.TorusGeometry(1.155, .02, 6, 48), M(0x2a2d31)); rg.rotation.x = Math.PI / 2; rg.position.y = .3 - i * .14; pis.add(rg); }
  pis.position.y = -1.3; eng.add(pis); eng.userData = { pis };
  fadeable(eng);
}
const flame = new THREE.Mesh(new THREE.SphereGeometry(.9, 32, 16), M(0xff8a2a, { emissive: 0xff6a10, emissiveIntensity: 2, transparent: true, opacity: 0, depthWrite: false })); flame.scale.set(1, .35, 1); flame.position.set(0, -.55, 0); obj.add(flame);
// akışlar
const hpF = makeFlow(46, M(0xffe08a, { emissive: 0xffb020, emissiveIntensity: 1.4 }), [.03, .03, .03], obj);
const retF = makeFlow(20, M(0xbfe6ff, { emissive: 0x4aa8ff, emissiveIntensity: 1.4 }), [.028, .028, .028], obj);
const spray = makeFlow(160, M(0xffd890, { emissive: 0xffa020, emissiveIntensity: 1.0, transparent: true, opacity: .85 }), [.018, .018, .018], obj);
const drops = makeFlow(14, M(0xffc060, { emissive: 0xb07000, emissiveIntensity: .6 }), [.032, .032, .032], obj);
const smoke = makeFlow(22, M(0x24242a, { transparent: true, opacity: .45 }), [.09, .09, .09], obj);

// ---------- 4) PATLATMA (dikey, referans görseldeki sıra), KAMERA, ETİKET
const EXPY = { top: 2.3, coil: 1.78, arm: 1.48, ball: 1.38, vplate: 1.28, vpiece: 1.15, chamber: 1.15, nSpring: 2.4, needle: -1.9, nozNut: -3.2, nozzle: -3.9, zCh: 99, hpCh: 99, retCh: 99 };
const STAG = ['top', 'coil', 'arm', 'ball', 'vplate', 'vpiece', 'nSpring', 'needle', 'nozNut', 'nozzle'];
const exA = (k, t) => { const i = Math.max(0, STAG.indexOf(k)); return seg(t, T.explode + i * .06, T.explode + .7 + i * .06) * (1 - seg(t, T.regroup + (9 - i) * .06, T.regroup + .55 + (9 - i) * .06)); };
const camAt = makeCam([
  [0, [.5, 2.7, 0], 12.2, DIR0], [T.slow, [.5, 2.8, 0], 10.6, DIR0], [T.explode + .9, [.1, 1.6, 0], 15.5, DIR0],
  [T.top + .2, [.1, 5.1, 0], 7.9, DIR0], [T.bot - .3, [.1, 4.8, 0], 7.7, DIR0], [T.bot + .3, [0, -1.3, 0], 7.6, DIR0], [T.regroup - .2, [0, -1.1, 0], 7.8, DIR0],
  [T.regroup + .6, [.1, 2.6, 0], 7.8, DIR0], [T.cut + .4, [.05, 3.0, 0], 6.4, DIR0],
  [T.inner + .4, [0, 3.75, 0], 2.7, DIR0], [T.fill - .3, [0, 3.7, 0], 2.6, DIR0], [T.fill + .5, [.1, 2.4, 0], 5.6, DIR0], [T.open - .3, [.05, 3.0, 0], 4.2, DIR0],
  [T.open + .2, [0, 3.65, 0], 2.4, DIR0], [T.spray - .1, [0, 3.6, 0], 2.4, DIR0], [T.spray + .5, [0, .45, 0], 3.2, DIR0], [T.close, [0, .45, 0], 3.0, DIR0],
  [T.coke + .5, [0, .25, 0], 1.9, DIR0], [T.back - .3, [0, .2, 0], 1.8, DIR0], [T.back + .8, [.5, 2.7, 0], 11.5, DIR0], [T.end, [.5, 2.9, 0], 10.6, DIR0],
]);
const at = (k, v) => () => P[k].localToWorld(v.clone().sub(P[k].userData.base));
const LAB = [
  ['SOKET + BOBİN KAPAĞI', at('top', V(.4, 4.85, .2)), T.top, T.bot - .2, 80, -300],
  ['GERİ DÖNÜŞ ÇIKIŞI', at('top', V(-.62, 4.7, 0)), T.top + .35, T.bot - .2, -420, -120],
  ['BOBİN', at('coil', V(.27, 4.17, .1)), T.top + .7, T.bot - .2, 120, -40],
  ['ARMATÜR', at('arm', V(-.14, 3.92, .05)), T.top + 1.0, T.bot - .2, -380, -40],
  ['BİLYE · 1 MM', at('ball', V(.05, 3.78, .03)), T.top + 1.3, T.bot - .2, 130, 40],
  ['VALF PARÇASI', at('vpiece', V(-.13, 3.57, .05)), T.top + 1.6, T.bot - .2, -400, 80],
  ['YÜKSEK BASINÇ GİRİŞİ', at('body', V(.85, 4.05, .1)), T.top + 1.0, T.bot - .2, 30, 250],
  ['İĞNE', at('needle', V(.04, 1.0, .04)), T.bot, T.regroup - .1, 120, -200],
  ['MEME SOMUNU', at('nozNut', V(.34, 1.05, .1)), T.bot + .4, T.regroup - .1, 100, 0],
  ['MEME · 8 DELİK', at('nozzle', V(.13, .3, .05)), T.bot + .8, T.regroup - .1, 100, 120],
  ['KONTROL ODASI', at('chamber', V(-.075, 3.41, .02)), T.inner + .3, T.close - .2, -440, 120],
  ['YÜKSEK BASINÇ KANALI', () => hpCurve.getPointAt(.55).applyMatrix4(obj.matrixWorld), T.fill + .3, T.open - .2, 80, 120],
  ['GERİ DÖNÜŞ YOLU', () => retCurve.getPointAt(.6).applyMatrix4(obj.matrixWorld), T.open + .3, T.spray - .1, -430, -200],
  ['KOKLAŞMA', at('nozzle', V(.12, .25, .1)), T.coke + 1.0, T.back - .1, 90, -260],
  ['BOZUK PÜSKÜRTME', at('nozzle', V(-.1, .02, .05)), T.coke + 1.8, T.back - .1, -440, 200],
];
const O = {
  badge: ['ÇOK HIZLI. ZAMANI YAVAŞLATIYORUZ...', T.badge, T.explode + .4],
  slow: [T.slow + .4, T.fast - .3, 'YAVAŞ ÇEKİM ×500'], fast: 'TEK PÜSKÜRTME ~1 MS',
  title: ['COMMON RAIL ENJEKTÖR', 'NASIL ÇALIŞIR?', T.fast + .6],
  extra: (c, t) => {
    const m = (a, b) => seg(t, a, a + .3) * (1 - seg(t, b - .3, b));
    if (t > T.fill && t < T.close) { drawMeter(c, 640, 200, 'RAIL · BAR', 2000, 2000, '', '#e39a35', m(T.fill, T.close)); drawMeter(c, 640, 310, 'ODA · BAR', ctrlP(t) * 2000, 2000, '', '#62d6a0', m(T.fill, T.close)); }
    if (t > T.coke + 1.2 && t < T.back) drawMeter(c, 640, 200, 'PÜSKÜRTME', 100 - 60 * seg(t, T.coke + 1.2, T.coke + 2.6), 100, '%', '#ff6a5a', m(T.coke + 1.2, T.back));
    const sub = t > T.open && t < T.spray ? 'BOBİN ÇEKER → BİLYE AÇILIR → ODA BOŞALIR' : t > T.spray && t < T.close - .2 ? 'İĞNE KALKAR → 2000 BAR PÜSKÜRTME' : t > T.coke && t < T.back - .2 ? 'KAPATINCA KALAN YAKIT PİŞER → İS BİRİKİR' : null;
    if (sub) { c.font = 'bold 32px "DejaVu Sans Mono", monospace'; const w = c.measureText(sub).width; c.fillStyle = 'rgba(8,16,14,.9)'; c.fillRect(540 - w / 2 - 22, 1560, w + 44, 60); c.strokeStyle = '#62d6a0'; c.lineWidth = 3; c.strokeRect(540 - w / 2 - 22, 1560, w + 44, 60); c.fillStyle = '#e8f2ee'; c.fillText(sub, 540 - w / 2, 1601); }
  },
};
function openAmt(t) {
  if (t < T.slow || t > T.fast) { const ph = (t * 6) % 1; return ph < .3 ? 1 : 0; }
  if (t > T.open && t < T.close) return seg(t, T.open + .2, T.open + .6) * (1 - seg(t, T.close - .5, T.close - .2));
  if (t > T.coke + .4 && t < T.back) { const ph = (t * .8) % 1; return ph < .5 ? 1 : 0; }
  return 0;
}
const ctrlP = t => 1 - .6 * openAmt(t);

// ---------- 5) KARE
const FRONTS = ['top', 'body', 'nozNut', 'nozzle'];
function update(t) {
  for (const k in P) { P[k].position.copy(P[k].userData.base); const e = EXPY[k]; if (e && e < 50) P[k].position.y += e * exA(k, t); }
  const exOn = seg(t, T.explode, T.explode + .4) * (1 - seg(t, T.regroup + .3, T.regroup + .9));
  ['hpCh', 'zCh', 'retCh'].forEach(k => P[k].visible = exOn < .05);
  // kesit: ön yarılar kalkar
  const cut = seg(t, T.cut, T.cut + .7) * (1 - seg(t, T.back, T.back + .6));
  FRONTS.forEach(k => setOpacity(P[k].userData.front, 1 - cut));
  setOpacity(eng, 1 - seg(t, T.explode - .2, T.explode + .4) + seg(t, T.back + .6, T.back + 1.1));
  setOpacity(P.rail, 1 - seg(t, T.explode - .2, T.explode + .4) + seg(t, T.back + .6, T.back + 1.1));
  // açma
  const o = openAmt(t), ol = Math.max(0, o - .25) / .75, slowMo = t > T.slow && t < T.fast;
  copper.emissiveIntensity = o > .05 ? (slowMo ? 1.6 : .6) : 0;
  P.arm.position.y += .05 * o; P.ball.position.y += .04 * o; P.needle.position.y += .09 * ol;
  const cp = ctrlP(t); chamberM.color.setHex(cp > .7 ? 0xffa020 : 0x4aa8ff); chamberM.emissive.setHex(cp > .7 ? 0xff7a00 : 0x1a70e0);
  hpM.emissiveIntensity = .5 + 1.0 * inW(t, T.fill, T.close) * (.7 + .3 * Math.sin(t * 6));
  lpM.emissiveIntensity = .3 + 1.4 * (o > .1 && slowMo ? 1 : 0);
  // koklaşma
  const ck = seg(t, T.coke + .2, T.coke + 1.6) * (1 - seg(t, T.back, T.back + .5));
  const cr = P.nozzle.userData.crust; cr.visible = ck > .02; cr.children.forEach((b, i) => b.scale.set(Math.min(1, ck * 1.6 - i / 60 * .6 + .05), .6 * Math.min(1, ck * 1.6 - i / 60 * .6 + .05), Math.min(1, ck * 1.6 - i / 60 * .6 + .05)));
  // piston + alev
  eng.userData.pis.position.y = -1.3 - .25 * (1 + Math.sin(t * (slowMo ? 1.9 : 37.7)));
  flame.material.opacity = .55 * (!slowMo && o > .5 ? 1 : 0); flame.visible = flame.material.opacity > .01;
  // akışlar
  const showCh = exOn < .05;
  hpF(t, (i, u) => hpCurve.getPointAt(u), slowMo ? .25 : .9, showCh && (cut > .3 || !slowMo) ? 46 : 0);
  retF(t, (i, u) => retCurve.getPointAt(u), .5, o > .1 && cut > .3 ? 20 : 0);
  const cokeOn = t > T.coke + .4 && t < T.back;
  spray(t, (i, u) => {
    const k = i % 8, a = k / 8 * 6.283 + .2, ang = 1.18;
    const len = cokeOn ? (k === 0 ? 1.0 : k % 3 === 0 ? .35 : .18) : 1.15;
    const d = u * len, wob = cokeOn && k ? (Math.sin(i * 3.1) * .25) : 0;
    return V(Math.cos(a + wob) * Math.sin(ang) * d, .04 - Math.cos(ang) * d - (cokeOn && k ? u * u * .3 : 0), Math.sin(a + wob) * Math.sin(ang) * d).add(V(((i * .013) % .03) - .015, 0, ((i * .017) % .03) - .015));
  }, slowMo ? .7 : 2.8, Math.round(160 * Math.max(ol, 0)));
  drops(t, (i, u) => V(.05 * Math.sin(i * 2.3), .02 - u * .9, .05 * Math.cos(i * 1.9)), .5, cokeOn ? 14 : 0);
  smoke(t, (i, u) => V(.45 * Math.sin(i * 2.1) * u, -.75 - 1.0 * u, .35 * Math.cos(i * 1.7) * u), .4, Math.round(22 * seg(t, T.coke + 1.6, T.coke + 2.2) * (1 - seg(t, T.back - .3, T.back))));
}

window.DURATION = T.end;
window.spriteHide = () => { obj.children.forEach(c => { if (c.isMesh && c.geometry.type === 'BoxGeometry') c.visible = false; }); flame.visible = false; };
window.renderAt = t => frame(t, update, camAt, LAB, O, -150 * seg(t, T.fast + .6, T.fast + 1.4));
window.READY = true;
