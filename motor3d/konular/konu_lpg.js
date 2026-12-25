// KONU: LPG motora zarar verir mi? (oto video, seslendirmeli) — tüp, regülatör (buharlaştırıcı) patlatması, enjektör rampası, silindir kapağı kesiti + supap yuvası aşınması
import {
  THREE, V, sm, seg, M, rbox, fadeable, setOpacity, textTexture, decal, spring, rod,
  P, part, makeCam, DIR0, frame, rig, obj, drawMeter, makeFlow, brushedTexture, noiseTexture, sectionShell, angleFrom,
  drawChecklist, drawQuestion, drawSection, FONT,
} from './engine3d.js';

// ---------- 1) ZAMAN (vo_align.py)
const T = {
  badge: .4, slow: 5.0, tank: 6.0, liquid: 7.06, reg: 9.93, regEx: 10.6, water: 11.37, boil: 13.9, zar: 16.46, regBack: 18.0, rail: 18.49, inj: 20.0,
  head: 23.12, cut: 23.5, sup: 24.22, pet: 25.21, petDrop: 25.9, film: 28.64, lpg: 32.73, dry: 34.62, hot: 36.29, seat: 37.84, sink: 43.10, gap: 44.56, leak: 45.59, burn: 47.2, lean: 48.54,
  fix: 51.66, f1: 52.58, f2: 56.61, f3: 58.98, f4: 62.18, sum: 63.97, sum2: 66.52, back: 67.3, ask: 69.01, fast: 69.4, next: 71.26, title: 73.3, end: 76.1,
};
const inW = (t, a, b) => seg(t, a, a + .4) * (1 - seg(t, b - .3, b));
const slowMo = t => t > T.slow && t < T.fast;

// ---------- 2) MALZEMELER
const steel = M(0xc9ced6, { metalness: .85, roughness: .25 }), steelD = M(0x8c939e, { metalness: .8, roughness: .35 });
const cast = M(0xa3a9b2, { metalness: .65, roughness: .6, bumpMap: noiseTexture(256, 3), bumpScale: 1.2 });
const castD = M(0x6d747d, { metalness: .6, roughness: .6, bumpMap: noiseTexture(256, 3), bumpScale: 1.2 });
const capM = M(0xffffff, { map: brushedTexture('#b4bac3'), metalness: .55, roughness: .4, side: THREE.DoubleSide });
const capD = M(0xffffff, { map: brushedTexture('#59626c'), metalness: .5, roughness: .45, side: THREE.DoubleSide });
const plastic = M(0x1b1e22, { roughness: .55 }), rubber = M(0x141619, { roughness: .9 }), brass = M(0xc9a24a, { metalness: .85, roughness: .3 });
const copper = M(0xc8794a, { metalness: .85, roughness: .3, emissive: 0xff5a10, emissiveIntensity: 0 });
const tankM = M(0xd6d9dd, { metalness: .35, roughness: .45, transparent: true });
const liqM = M(0x5ab0ff, { transparent: true, opacity: .75, roughness: .05, emissive: 0x1a60c0, emissiveIntensity: .4 });
const diaM = M(0x2b2f35, { roughness: .8, side: THREE.DoubleSide });
const valveIn = M(0xbfc4cc, { metalness: .8, roughness: .3, emissive: 0x2a80ff, emissiveIntensity: 0 });
const valveEx = M(0xbfc4cc, { metalness: .8, roughness: .3, emissive: 0xff3a10, emissiveIntensity: 0 });
const seatM = M(0xd2b07a, { metalness: .8, roughness: .35, emissive: 0xff3010, emissiveIntensity: 0 });
const portM = M(0x0c0e11, { roughness: 1 });
const filmM = M(0xffc04a, { transparent: true, opacity: 0, metalness: .2, roughness: .05, emissive: 0xa06000, emissiveIntensity: .5, depthWrite: false });
const flameM = M(0xff9a30, { transparent: true, opacity: 0, emissive: 0xff7a10, emissiveIntensity: 2, depthWrite: false });
const runM = M(0x8f969f, { metalness: .6, roughness: .5, side: THREE.DoubleSide, transparent: true, depthWrite: true });
const kitFluid = M(0xe6c84a, { transparent: true, opacity: .8, emissive: 0x8a6a00, emissiveIntensity: .4 });

// ---------- 3) PARÇALAR
// LPG tüpü (simit tip, stepne yuvası) + sıvı + multivalf
const TANK = V(0, 7.2, 0);
{
  const g = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.TorusGeometry(1.05, .38, 24, 64), tankM); shell.rotation.x = Math.PI / 2; g.add(shell);
  const liq = new THREE.Mesh(new THREE.TorusGeometry(1.05, .33, 16, 64), liqM); liq.rotation.x = Math.PI / 2; liq.scale.set(1, 1, .55); liq.position.y = -.12; g.add(liq);
  for (const r of [.7, 1.4]) { const band = new THREE.Mesh(new THREE.TorusGeometry(r, .02, 6, 64), steelD); band.rotation.x = Math.PI / 2; band.position.y = .2; g.add(band); }
  const mv = rbox(.56, .26, .42, .05, cast); mv.position.set(0, .4, .98); g.add(mv);
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .04, 32), M(0xf2f2f0, { roughness: .4 })); dial.position.set(-.12, .55, 1.0); g.add(dial);
  const ndl = new THREE.Mesh(new THREE.BoxGeometry(.015, .012, .11), M(0xd03020)); ndl.position.set(-.12, .575, 1.0); ndl.rotation.y = -.8; g.add(ndl);
  const sol = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .22, 20), plastic); sol.position.set(.16, .6, .98); g.add(sol);
  const tx = textTexture(512, 128, null, [['LPG', 90, '#2a7a3a', 256, 100, 'center']]); const d = decal(.7, .18, tx); d.position.set(0, .0, 1.435); g.add(d);
  g.position.copy(TANK); g.userData.liq = liq; g.userData.shell = shell;
  part('tank', g, V(0, 0, 0));
}
// bakır boru (tüp → regülatör), soğutma suyu hortumları, gaz hortumları
const REG = V(-1.0, 4.4, 0);
const pipeC = new THREE.CatmullRomCurve3([V(.16, 7.75, .98), V(.4, 7.5, 1.2), V(.9, 6.6, .9), V(.3, 5.6, .5), V(-1.0, 5.25, .1)]);
const hotIn = new THREE.CatmullRomCurve3([V(-2.4, .9, -.2), V(-2.6, 2.5, -.1), V(-2.2, 4.0, 0), V(-1.75, 4.62, -.1)]);
const hotOut = new THREE.CatmullRomCurve3([V(-1.75, 4.18, -.1), V(-2.0, 3.4, -.25), V(-2.15, 2.2, -.3), V(-1.9, .95, -.25)]);
const gasC = new THREE.CatmullRomCurve3([V(-.32, 4.05, 0), V(.3, 3.95, .1), V(.9, 3.85, 0), V(.9, 3.2, 0), V(.8, 2.75, .05), V(.6, 2.5, .05)]);
const injHose = [-.75, -.25, .25, .75].map((x, k) => new THREE.CatmullRomCurve3(k === 0
  ? [V(x, 1.75, .05), V(x - .5, 1.5, .25), V(-1.5, 1.35, .3), V(-1.75, 1.18, .12)]
  : [V(x, 1.75, .05), V(x, 1.5, -.3), V(x + .3, 1.3, -.9), V(x + .6, 1.1, -1.6)]));
{
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TubeGeometry(pipeC, 64, .035, 8, false), copper));
  const hoseM = M(0x1a1c20, { roughness: .8, transparent: true });
  for (const c of [hotIn, hotOut]) g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 64, .07, 10, false), hoseM));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(gasC, 64, .06, 10, false), hoseM));
  for (const c of injHose) g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 40, .035, 8, false), hoseM));
  for (const c of [hotIn, hotOut]) for (const u of [.04, .96]) { const p = c.getPointAt(u); const cl = new THREE.Mesh(new THREE.TorusGeometry(.085, .02, 6, 20), steel); cl.position.copy(p); cl.lookAt(c.getPointAt(Math.min(1, u + .02)).add(V(0, 0, 0))); g.add(cl); }
  part('lines', g, V(0, 0, 0));
}
// regülatör: gövde (kanatçıklı), sıcak su spirali, buharlaştırma odası, zar, yay, kapak
{
  const g = new THREE.Group();
  const back = new THREE.Mesh(new THREE.CylinderGeometry(.78, .78, .16, 48), cast); back.rotation.x = Math.PI / 2; back.position.z = -.32; g.add(back);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(.78, .78, .42, 48, 1, true), cast); wall.material.side = THREE.DoubleSide; wall.rotation.x = Math.PI / 2; wall.position.z = -.03; g.add(wall);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(.76, 48), castD); inner.position.z = -.235; g.add(inner);
  for (let i = 0; i < 14; i++) { const f = rbox(.05, .32, .4, .015, cast); const a = Math.PI * .35 + i / 13 * Math.PI * 1.3; f.position.set(Math.cos(a) * .82, Math.sin(a) * .82, -.05); f.rotation.z = a; g.add(f); }
  for (const y of [.22, -.22]) {     // su ağızları (sol)
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .32, 16), brass); p.rotation.z = Math.PI / 2; p.position.set(-.9, y, -.1); g.add(p);
  }
  const sv = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .36, 24), plastic); sv.position.set(0, .95, -.05); g.add(sv);      // giriş solenoidi
  const svc = rbox(.16, .14, .2, .03, plastic); svc.position.set(.18, 1.02, -.05); g.add(svc);
  const svb = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .2, 16), brass); svb.position.set(0, .75, -.05); g.add(svb);
  const outp = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .3, 16), brass); outp.rotation.z = Math.PI / 2; outp.position.set(.82, -.35, -.05); g.add(outp);
  const ts = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .2, 12), plastic); ts.position.set(-.45, -.78, -.05); g.add(ts);
  // sıcak su spirali (arka duvarda)
  const pts = []; for (let i = 0; i <= 200; i++) { const a = i / 200 * Math.PI * 2 * 2.5, r = .62 - i / 200 * .4; pts.push(V(Math.cos(a) * r, Math.sin(a) * r, -.19)); }
  const coilC = new THREE.CatmullRomCurve3(pts); g.add(new THREE.Mesh(new THREE.TubeGeometry(coilC, 200, .045, 8, false), copper));
  g.userData.coilC = coilC;
  g.position.copy(REG); part('regBody', g, V(0, 0, 0));
}
{
  const g = new THREE.Group();     // buharlaştırma plakası + kol + iğne
  const pl = new THREE.Mesh(new THREE.RingGeometry(.25, .74, 48), M(0x9aa2ac, { metalness: .6, roughness: .45, side: THREE.DoubleSide, transparent: true, opacity: .55 })); pl.position.z = -.1; g.add(pl);
  const lever = rbox(.08, .5, .05, .02, steel); lever.position.set(.0, .25, -.06); g.add(lever);
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .25, 12), steel); pin.position.set(0, .55, -.06); g.add(pin);
  const piv = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .1, 12), steelD); piv.rotation.x = Math.PI / 2; piv.position.set(0, .02, -.06); g.add(piv);
  g.position.copy(REG); g.userData.lever = lever; part('regPlate', g, V(0, 0, 0));
}
{
  const g = new THREE.Group();     // zar (diyafram) + orta pul
  const dia = new THREE.Mesh(new THREE.CylinderGeometry(.74, .74, .02, 48), diaM); dia.rotation.x = Math.PI / 2; dia.position.z = .2; g.add(dia);
  for (let i = 1; i <= 3; i++) { const rg = new THREE.Mesh(new THREE.TorusGeometry(.2 * i, .012, 6, 48), diaM); rg.position.z = .212; g.add(rg); }
  const wsh = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .04, 32), steel); wsh.rotation.x = Math.PI / 2; wsh.position.z = .23; g.add(wsh);
  g.position.copy(REG); part('regDia', g, V(0, 0, 0));
}
{
  const g = new THREE.Group(); const sp = spring(.16, .3, 5, .02, steel); sp.rotation.y = Math.PI / 2; sp.position.z = .4; g.add(sp);
  g.position.copy(REG); g.userData.sp = sp; part('regSpring', g, V(0, 0, 0));
}
{
  const g = new THREE.Group();     // kapak + 6 cıvata + ayar vidası + yazı
  const cv = new THREE.Mesh(new THREE.CylinderGeometry(.74, .8, .2, 48), cast); cv.rotation.x = Math.PI / 2; cv.position.z = .3; g.add(cv);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(.42, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), cast); dome.rotation.x = Math.PI / 2; dome.position.z = .4; dome.scale.set(1, 1, .5); g.add(dome);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .3; const b = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .07, 6), steel); b.rotation.x = Math.PI / 2; b.position.set(Math.cos(a) * .66, Math.sin(a) * .66, .42); g.add(b); }
  const adj = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .12, 6), brass); adj.rotation.x = Math.PI / 2; adj.position.z = .64; g.add(adj);
  const tx = textTexture(256, 128, null, [['REGÜLATÖR', 34, '#1c2026', 128, 60, 'center'], ['BUHARLAŞTIRICI', 24, '#3a4048', 128, 96, 'center']]);
  const d = decal(.5, .25, tx); d.position.set(0, -.5, .405); g.add(d);
  g.position.copy(REG); part('regCover', g, V(0, 0, 0));
}
// gaz filtresi
{
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .55, 32), capM); g.add(b);
  for (const y of [.3, -.3]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .14, 16), brass); e.position.y = y; g.add(e); }
  const tx = textTexture(128, 256, null, [['GAZ', 34, '#1c2026', 64, 90, 'center'], ['↓', 70, '#e39a35', 64, 180, 'center']]); const d = decal(.22, .44, tx); d.position.z = .205; g.add(d);
  g.position.set(.9, 3.5, 0); part('filter', g, V(0, 0, 0));
}
// enjektör rampası (4 enjektör)
{
  const g = new THREE.Group();
  const r = rbox(2.0, .3, .34, .06, capM); r.position.y = 2.35; g.add(r);
  const inl = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .2, 16), brass); inl.position.set(.6, 2.55, .05); g.add(inl);
  const mapS = rbox(.22, .16, .2, .03, plastic); mapS.position.set(-1.15, 2.35, 0); g.add(mapS);
  const inj = [];
  [-.75, -.25, .25, .75].forEach((x, k) => {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .36, 24), plastic); body.position.set(x, 2.0, .02); g.add(body);
    const con = rbox(.16, .12, .14, .03, M(0x2c3a4a, { roughness: .5, emissive: 0x62d6a0, emissiveIntensity: 0 })); con.position.set(x, 2.08, .16); g.add(con);
    const noz = new THREE.Mesh(new THREE.CylinderGeometry(.035, .045, .14, 12), brass); noz.position.set(x, 1.76, .05); g.add(noz);
    const tx = textTexture(64, 64, null, [[String([1, 2, 3, 4][k]), 44, '#e8f2ee', 32, 48, 'center']]); const d = decal(.1, .1, tx); d.position.set(x, 1.95, .121); g.add(d);
    inj.push(con);
  });
  g.userData.inj = inj; part('rail', g, V(0, 0, 0));
}
// emme manifoldu (sol): LPG memesi + benzin enjektörü
{
  const g = new THREE.Group();
  const runC = new THREE.CatmullRomCurve3([V(-3.0, 1.55, 0), V(-2.3, 1.25, 0), V(-1.5, .85, 0)]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(runC, 32, .24, 20, false), runM));
  const lpgN = new THREE.Mesh(new THREE.CylinderGeometry(.03, .04, .22, 12), brass); lpgN.position.set(-1.75, 1.15, .12); lpgN.rotation.z = -.5; g.add(lpgN);
  const pInj = new THREE.Group(); const pb = new THREE.Mesh(new THREE.CylinderGeometry(.08, .07, .42, 20), M(0x2a2f36, { roughness: .45 })); pInj.add(pb);
  const pc = rbox(.14, .14, .12, .03, M(0x3a4a2a)); pc.position.set(.1, .1, 0); pInj.add(pc); pInj.position.set(-2.25, 1.6, 0); pInj.rotation.z = -.55; g.add(pInj);
  part('manifold', g, V(0, 0, 0));
}
// silindir kapağı (kesit): arka yarı + ön yarı, kanallar, supaplar, yuvalar, yaylar, eksantrik, buji
const HEAD = { y0: -.3, y1: 1.0 };
{
  const g = new THREE.Group(), fr = new THREE.Group();
  const hb = rbox(3.0, 1.3, .9, .08, cast); hb.position.set(0, .35, -.45); g.add(hb);
  const hf = rbox(3.0, 1.3, .9, .08, cast.clone()); hf.position.set(0, .35, .45); fr.add(hf);
  const cutF = new THREE.Mesh(new THREE.PlaneGeometry(2.86, 1.16), capM); cutF.position.set(0, .35, .001); g.add(cutF);
  const port = (pts, w) => { const c = new THREE.CatmullRomCurve3(pts); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 40, w, 12, false), portM); m.scale.z = .02; m.position.z = .004; g.add(m); return c; };
  const inP = port([V(-1.52, .8, 0), V(-1.0, .62, 0), V(-.6, .25, 0), V(-.45, -.08, 0)], .2);
  const exP = port([V(.45, -.08, 0), V(.6, .25, 0), V(1.0, .62, 0), V(1.52, .8, 0)], .2);
  for (const x of [-.45, .45]) { const gd = new THREE.Mesh(new THREE.PlaneGeometry(.1, .6), portM); gd.position.set(x, .45, .004); g.add(gd); }
  const ch = new THREE.Mesh(new THREE.CircleGeometry(.9, 40, Math.PI, Math.PI), portM); ch.scale.y = .25; ch.position.set(0, -.28, .004); g.add(ch);
  const exM = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .5, 20, 1, true), M(0x6a4a3a, { metalness: .5, roughness: .6, side: THREE.DoubleSide })); exM.rotation.z = Math.PI / 2; exM.position.set(1.75, .8, 0); g.add(exM);
  // yuvalar
  for (const [x, k] of [[-.45, 'seatIn'], [.45, 'seatEx']]) { const s = new THREE.Mesh(new THREE.TorusGeometry(.29, .04, 10, 40), k === 'seatEx' ? seatM : seatM.clone()); s.rotation.x = Math.PI / 2; s.position.set(x, -.25, 0); g.add(s); g.userData[k] = s; }
  // buji
  const plug = new THREE.Group(); const ins = new THREE.Mesh(new THREE.CylinderGeometry(.07, .08, .5, 20), M(0xf2f0ea, { roughness: .3 })); ins.position.y = .85; plug.add(ins);
  const hx = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .12, 6), steel); hx.position.y = .55; plug.add(hx);
  const th = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .7, 12), steelD); th.position.y = .15; plug.add(th);
  const el = new THREE.Mesh(new THREE.BoxGeometry(.03, .05, .03), steel); el.position.y = -.24; plug.add(el); g.add(plug);
  // blok + silindir (kesit)
  const sh = sectionShell([[-2.0, -.32, 1.1, .82, castD]], capD); fadeable(sh.front); g.add(sh.back); fr.add(sh.front);
  fadeable(fr); g.add(fr); g.userData.front = fr; g.userData.inP = inP; g.userData.exP = exP;
  part('head', g, V(0, 0, 0));
}
const mkValve = (x, mat) => {
  const g = new THREE.Group();
  const hd = new THREE.Mesh(new THREE.CylinderGeometry(.07, .3, .1, 40), mat); hd.position.y = -.2; g.add(hd);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .02, 40), mat); face.position.y = -.26; g.add(face);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 1.25, 12), mat); st.position.y = .45; g.add(st);
  const ret = new THREE.Mesh(new THREE.CylinderGeometry(.16, .12, .05, 24), steelD); ret.position.y = 1.0; g.add(ret);
  const film = new THREE.Mesh(new THREE.CylinderGeometry(.085, .315, .12, 40, 1, true), filmM); film.position.y = -.2; g.add(film);
  const notch = new THREE.Mesh(new THREE.BoxGeometry(.12, .05, .1), M(0x150c06, { roughness: 1, emissive: 0xff3a00, emissiveIntensity: .8 })); notch.position.set(.22, -.24, .12); notch.visible = false; g.add(notch);
  g.position.x = x; g.userData = { film, notch }; return g;
};
part('vIn', mkValve(-.45, valveIn), V(0, 0, 0));
part('vEx', mkValve(.45, valveEx), V(0, 0, 0));
for (const [k, x] of [['sIn', -.45], ['sEx', .45]]) { const s = spring(.13, .42, 6, .022, steel); s.rotation.z = Math.PI / 2; s.position.set(x, .77, 0); const g = new THREE.Group(); g.add(s); part(k, g, V(0, 0, 0)); }
for (const [k, x] of [['camIn', -.45], ['camEx', .45]]) {
  const g = new THREE.Group(); const base = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .26, 32), steel); base.rotation.x = Math.PI / 2; g.add(base);
  const lobe = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .26, 24), steel); lobe.rotation.x = Math.PI / 2; lobe.position.y = -.15; g.add(lobe);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 1.0, 12), steelD); shaft.rotation.x = Math.PI / 2; shaft.position.z = -.4; g.add(shaft);
  g.position.set(x, 1.27, -.35); g.scale.setScalar(.85); part(k, g, V(0, 0, 0));
}
{
  const g = new THREE.Group(); const pis = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, .55, 48), steel); g.add(pis);
  for (const y of [.18, .08, -.02]) { const rg = new THREE.Mesh(new THREE.TorusGeometry(.805, .012, 6, 48), steelD); rg.rotation.x = Math.PI / 2; rg.position.y = y; g.add(rg); }
  const cr = rbox(.22, 1.2, .16, .05, steelD); cr.position.y = -.75; g.add(cr);
  part('piston', g, V(0, -1.0, 0));
}
const flame = new THREE.Mesh(new THREE.SphereGeometry(.55, 24, 16), flameM); flame.scale.set(1.0, .3, .5); flame.position.set(0, -.45, 0); obj.add(flame);
// supap yağlama kiti (ne yapmalı bölümünde belirir)
{
  const g = new THREE.Group();
  const bt = rbox(.46, .62, .34, .06, M(0xeaf2f6, { transparent: true, opacity: .45, roughness: .1 })); g.add(bt);
  const fl = new THREE.Mesh(new THREE.BoxGeometry(.4, .4, .28), kitFluid); fl.position.y = -.08; g.add(fl);
  const cp = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .1, 16), M(0xd03020, { roughness: .5 })); cp.position.y = .36; g.add(cp);
  const tx = textTexture(256, 64, null, [['SUPAP YAĞI', 30, '#1c2026', 128, 42, 'center']]); const d = decal(.4, .1, tx); d.position.set(0, .18, .175); g.add(d);
  const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, -.31, 0), V(.1, -.6, .1), V(.3, -1.0, .15), V(.45, -1.25, .2)]), 24, .02, 6, false), M(0x9aa2ac, { transparent: true, opacity: .7 })); g.add(tb);
  g.position.set(-2.55, 2.55, .2); part('kit', g, V(0, 0, 0));
}

// ---------- AKIŞLAR
const liquidF = makeFlow(26, liqM, .035, obj);
const hotF = makeFlow(50, M(0xff7a30, { emissive: 0xff4a10, emissiveIntensity: 1 }), .04, obj);
const coilF = makeFlow(30, M(0xff7a30, { emissive: 0xff4a10, emissiveIntensity: 1 }), .035, obj);
const bubF = makeFlow(36, M(0xdff2ff, { transparent: true, opacity: .8, emissive: 0x7ab8ff, emissiveIntensity: .5 }), .04, obj);
const gasF = makeFlow(34, M(0x9fe8ff, { emissive: 0x4ac8ff, emissiveIntensity: .8 }), .03, obj);
const injF = makeFlow(16, M(0x9fe8ff, { emissive: 0x4ac8ff, emissiveIntensity: .8 }), .03, obj);
const petF = makeFlow(30, M(0xffa030, { emissive: 0xc06000, emissiveIntensity: .7 }), .028, obj);
const exF = makeFlow(26, M(0xff6a2a, { emissive: 0xff3a00, emissiveIntensity: 1, transparent: true, opacity: .85 }), .028, obj);
const sparks = makeFlow(18, M(0xffe08a, { emissive: 0xffc040, emissiveIntensity: 2 }), .014, obj);
const leakF = makeFlow(16, M(0xffd2a0, { emissive: 0xff8a40, emissiveIntensity: 1 }), .018, obj);
const dripF = makeFlow(8, kitFluid, .025, obj);

// ---------- 4) KAMERA, ETİKET, KAPLAMA
const EXPZ = { regCover: 1.35, regSpring: 1.0, regDia: .72, regPlate: .42 };
const exR = (k, t) => { const i = ['regCover', 'regSpring', 'regDia', 'regPlate'].indexOf(k); return seg(t, T.regEx + i * .1, T.regEx + .8 + i * .1) * (1 - seg(t, T.regBack + (3 - i) * .08, T.regBack + .6 + (3 - i) * .08)); };
const RG = [REG.x, REG.y, REG.z], DR = [.35, .12, 1], LOW = [.3, .1, 1];
const camAt = makeCam([
  [0, [0, 3.6, 0], 17.5, DIR0], [T.slow, [0, 3.6, 0], 16.8, DIR0], [T.tank + .8, [0, 7.1, .3], 5.0, DIR0], [T.reg - .3, [0, 7.0, .3], 4.6, DIR0],
  [T.reg + .6, [RG[0], RG[1], .3], 3.6, DIR0], [T.regEx + 1.0, [RG[0], RG[1] + 1.1, .3], 5.6, DR], [T.water, [RG[0], RG[1] + .2, .1], 3.6, DR], [T.boil, [RG[0], RG[1], 0], 3.0, DR], [T.zar, [RG[0], RG[1] + .5, .6], 3.8, DR], [T.regBack, [RG[0], RG[1] + .4, .6], 4.4, DR],
  [T.rail + .6, [.2, 2.9, 0], 5.0, DIR0], [T.inj + .4, [0, 2.0, 0], 3.8, DIR0], [T.head - .3, [-.4, 1.6, 0], 4.6, DIR0],
  [T.head + .7, [0, .3, 0], 5.4, DIR0], [T.sup + .5, [-.1, .1, 0], 3.6, DIR0], [T.pet + .6, [-1.15, .45, 0], 3.3, LOW], [T.film - .3, [-.8, .15, 0], 2.8, LOW], [T.film + .7, [-.45, -.15, 0], 2.0, LOW],
  [T.lpg - .2, [-.45, -.1, 0], 2.2, LOW], [T.lpg + .6, [-1.15, .45, 0], 3.3, LOW], [T.hot - .2, [-.6, .2, 0], 3.2, LOW], [T.hot + .6, [0, -.3, 0], 3.4, DIR0],
  [T.seat + .6, [.45, -.22, 0], 1.7, DIR0], [T.sink - .2, [.45, -.2, 0], 1.45, DIR0], [T.leak + .3, [.6, -.05, 0], 2.2, DIR0], [T.burn + .4, [.45, -.22, 0], 1.5, DIR0], [T.lean + .6, [0, .1, 0], 4.4, DIR0],
  [T.fix + .8, [-.5, -1.0, 0], 10.5, DIR0], [T.f2 - .2, [-.6, -1.0, 0], 10.2, DIR0], [T.f2 + .7, [-2.0, 1.3, 0], 5.6, DIR0], [T.f3 - .2, [-2.0, 1.3, 0], 5.8, DIR0],
  [T.f3 + .8, [-.3, 2.7, 0], 9.5, DIR0], [T.f4 + .6, [.2, -.2, 0], 6.8, DIR0], [T.back - .2, [0, -.3, 0], 8.0, DIR0],
  [T.back + 1.0, [0, 3.2, 0], 16.5, DIR0], [T.ask + .5, [0, 5.2, 0], 18.5, DIR0], [T.title - .3, [0, 5.0, 0], 18.0, DIR0], [T.end, [0, 3.6, 0], 16.5, DIR0],
]);
const at = (k, v) => () => P[k].localToWorld(v.clone().sub(P[k].userData.base));
const W = v => () => v.clone().applyMatrix4(obj.matrixWorld);
const LAB = [
  ['SIVI LPG', at('tank', V(-.9, 7.1, .5)), T.liquid + .3, T.reg - .2, -380, 120],
  ['MULTİVALF + SEVİYE GÖSTERGESİ', at('tank', V(0, 7.65, 1.0)), T.liquid + 1.0, T.reg - .2, -320, -260],
  ['KAPAK', at('regCover', V(-1.0, 4.9, 1.75)), T.regEx + .9, T.water - .1, -260, -200],
  ['YAY', at('regSpring', V(-.85, 4.5, 1.4)), T.regEx + 1.1, T.water - .1, 150, -160],
  ['SICAK MOTOR SUYU', at('regBody', V(-1.4, 4.75, -.19)), T.water + .3, T.boil - .1, -400, -220],
  ['SIVI → GAZ', at('regBody', V(-.85, 4.25, -.15)), T.boil + .4, T.zar - .1, 140, 200],
  ['ZAR (DİYAFRAM)', at('regDia', V(-.5, 4.7, .2)), T.zar + .2, T.regBack, 120, -200],
  ['GAZ FİLTRESİ', at('filter', V(1.1, 3.6, 0)), T.rail + .5, T.inj - .1, 120, -80],
  ['ENJEKTÖR RAMPASI', at('rail', V(-.5, 2.5, .17)), T.rail + 1.2, T.head - .3, -420, -200],
  ['EMME SUPABI', at('vIn', V(-.6, -.24, .1)), T.sup + .3, T.pet - .1, -380, 220],
  ['EGZOZ SUPABI', at('vEx', V(.6, -.24, .1)), T.sup + .5, T.pet - .1, 120, 220],
  ['SUPAP YUVASI', at('head', V(.74, -.25, .03)), T.sup + .8, T.pet - .1, 120, 330],
  ['BENZİN ENJEKTÖRÜ', at('manifold', V(-2.25, 1.75, .1)), T.pet + .4, T.film - .3, 260, 40],
  ['SIVI DAMLACIK', W(V(-1.2, .65, .05)), T.petDrop + .4, T.film - .3, 160, -200],
  ['İNCE FİLM', at('vIn', V(-.72, -.2, .05)), T.film + .8, T.lpg - .2, -330, 180],
  ['LPG MEMESİ', at('manifold', V(-1.75, 1.2, .15)), T.lpg + .4, T.hot - .2, 300, 60],
  ['KURU GAZ', W(V(-1.1, .6, .05)), T.dry + .2, T.hot - .2, -360, 160],
  ['METAL METALE', at('vEx', V(.72, -.25, .05)), T.seat + .8, T.sink - .1, 120, -240],
  ['AŞINAN YUVA', at('head', V(.18, -.25, .03)), T.seat + 2.2, T.sink - .1, -400, 200],
  ['GÖMÜLEN SUPAP', at('vEx', V(.6, -.2, .05)), T.sink + .3, T.gap - .1, 120, -240],
  ['KAÇAK', W(V(.62, -.15, .05)), T.leak + .3, T.burn - .1, 140, -200],
  ['YANIK SUPAP', at('vEx', V(.67, -.24, .12)), T.burn + .4, T.lean - .1, 120, 200],
  ['SUPAP YAĞLAMA KİTİ', at('kit', V(-2.35, 2.9, .37)), T.f2 + .6, T.f3 - .1, 110, -180],
];
const SUBS = [
  [T.water, T.boil, 'MOTOR SUYU REGÜLATÖRÜ ISITIR'], [T.boil, T.zar, 'SIVI LPG KAYNAR → GAZA DÖNER'], [T.zar, T.rail, 'ZAR BASINCI SABİT TUTAR'],
  [T.inj, T.head, 'SIRAYLA PÜSKÜRTME · 1-3-4-2'], [T.film, T.lpg, 'SERİNLETİR + FİLM BIRAKIR'], [T.dry, T.hot, 'KURU GAZ: SERİNLETMEZ, YAĞLAMAZ'],
  [T.hot, T.seat, 'DAHA SICAK YANAR'], [T.seat, T.sink, 'METAL METALE → YUVA AŞINIR'], [T.sink, T.gap, 'SUPAP KAFAYA GÖMÜLÜR'],
  [T.gap, T.burn, 'TAM KAPANMAZ → KOMPRESYON KAÇAR'], [T.burn, T.lean, 'SONUNDA SUPAP YANAR'], [T.lean, T.fix, 'FAKİR KARIŞIM → DAHA SICAK'],
  [T.sum, T.sum2, 'LPG TEK BAŞINA YAKMAZ'], [T.sum2, T.back + .3, 'KÖTÜ MONTAJ + BAKIMSIZLIK YAKAR'],
];
const heatAt = t => t < T.lpg ? .35 : t < T.hot ? .45 : t < T.lean ? .45 + .3 * seg(t, T.hot, T.hot + 1.5) : .75 + .2 * seg(t, T.lean, T.lean + 1.5);
function drawHeat(c, x, y, v, a) {
  c.globalAlpha = a; c.font = `bold 28px ${FONT}`;
  c.fillStyle = 'rgba(8,16,14,.9)'; c.fillRect(x, y, 330, 92); c.strokeStyle = '#e8f2ee'; c.lineWidth = 3; c.strokeRect(x, y, 330, 92);
  c.fillStyle = '#e8f2ee'; c.fillText('SUPAP ISISI', x + 14, y + 34);
  const lab = v < .42 ? 'NORMAL' : v < .7 ? 'YÜKSEK' : 'KRİTİK', col = v < .42 ? '#62d6a0' : v < .7 ? '#e39a35' : '#ff6a5a';
  c.font = `bold 22px ${FONT}`; const w = c.measureText(lab).width; c.fillStyle = col; c.fillText(lab, x + 316 - w, y + 34);
  const gr = c.createLinearGradient(x + 14, 0, x + 316, 0); gr.addColorStop(0, '#62d6a0'); gr.addColorStop(.5, '#e39a35'); gr.addColorStop(1, '#ff3a2a');
  c.fillStyle = 'rgba(232,242,238,.15)'; c.fillRect(x + 14, y + 54, 302, 18); c.fillStyle = gr; c.fillRect(x + 14, y + 54, 302 * v, 18);
  c.globalAlpha = 1;
}
const camW = t => slowMo(t) ? 2.4 : 16;
const camA = angleFrom(t => slowMo(t) ? (t > T.seat && t < T.fix ? 3.1 : 2.4) : 16, 80);
const lift = (a, ph) => { const d = Math.atan2(Math.sin(a - ph), Math.cos(a - ph)); return Math.abs(d) < 1.1 ? Math.pow(Math.cos(d / 1.1 * Math.PI / 2), 2) : 0; };
const O = {
  badge: ['ÇOK HIZLI. ZAMANI YAVAŞLATIYORUZ...', T.badge, T.tank + .4],
  slow: [T.slow + .4, T.fast - .3, 'YAVAŞ ÇEKİM ×100'], fast: 'MOTOR 3000 DEVİR',
  title: ['LPG', 'MOTORA ZARAR VERİR Mİ?', T.title],
  extra: (c, t) => {
    const m = (a, b) => seg(t, a, a + .3) * (1 - seg(t, b - .3, b));
    if (t < T.tank + .5) {
      c.globalAlpha = 1 - seg(t, T.tank, T.tank + .5);
      c.font = `bold 56px ${FONT}`; const s1 = 'LPG MOTORU YAKAR MI?', w1 = c.measureText(s1).width;
      c.fillStyle = 'rgba(8,16,14,.92)'; c.fillRect(540 - w1 / 2 - 30, 150, w1 + 60, 150); c.strokeStyle = '#e8f2ee'; c.lineWidth = 3; c.strokeRect(540 - w1 / 2 - 30, 150, w1 + 60, 150);
      c.fillStyle = '#e8f2ee'; c.fillText(s1, 540 - w1 / 2, 220);
      c.font = `bold 36px ${FONT}`; const s2 = t < 2.6 ? 'USTA: "YAKAR"' : 'KOMŞU: "HİÇBİR ŞEY OLMAZ"'; const w2 = c.measureText(s2).width;
      c.fillStyle = t < 2.6 ? '#ff6a5a' : '#62d6a0'; c.fillText(s2, 540 - w2 / 2, 274); c.globalAlpha = 1;
    }
    if (t > T.inj && t < T.head) {      // ateşleme sırası göstergesi
      const a = m(T.inj, T.head); c.globalAlpha = a; c.font = `bold 30px ${FONT}`; c.fillStyle = 'rgba(8,16,14,.9)'; c.fillRect(600, 200, 420, 92); c.strokeStyle = '#e8f2ee'; c.lineWidth = 3; c.strokeRect(600, 200, 420, 92);
      c.fillStyle = '#e8f2ee'; c.fillText('ENJEKTÖR', 616, 236);
      const act = injActive(t); [1, 3, 4, 2].forEach((n, i) => { c.fillStyle = act === n - 1 ? '#62d6a0' : 'rgba(232,242,238,.2)'; c.fillRect(616 + i * 98, 248, 84, 34); c.fillStyle = act === n - 1 ? '#07120e' : '#e8f2ee'; c.fillText(String(n), 648 + i * 98, 276); });
      c.globalAlpha = 1;
    }
    if (t > T.pet && t < T.fix) drawHeat(c, 690, 200, heatAt(t), m(T.pet, T.fix));
    if (t > T.leak && t < T.fix) drawMeter(c, 690, 310, 'KOMPRESYON', 100 - 38 * seg(t, T.leak + .2, T.lean), 100, '%', '#ff6a5a', m(T.leak, T.fix));
    drawSection(c, t, 'A', 'BENZİN', T.pet, T.lpg - .2); drawSection(c, t, 'B', "LPG", T.lpg, T.seat - .2); drawSection(c, t, '!', 'YUVA AŞINMASI', T.seat, T.fix - .2);
    drawChecklist(c, t, 'NE YAPMALI?', [['KİT UYGUN, AYAR DOĞRU', T.f1], ['HASSAS MOTORA SUPAP YAĞLAMA', T.f2], ['FİLTRE + REGÜLATÖR BAKIMI', T.f3], ['SUPAP BOŞLUĞUNU ÖLÇTÜR', T.f4]], 1080, T.back + .4);
    drawQuestion(c, t, T.ask, ['ARABAN', "LPG'Lİ Mİ?"], ['A) EVET, YILLARDIR', 'B) TAKTIRMAYI DÜŞÜNÜYORUM', 'C) HAYIR, BENZİNLİ/DİZEL'], ['HİBRİT ARABA NASIL ÇALIŞIR?', T.next], T.title - .3);
    const s = SUBS.find(([a, b]) => t > a && t < b);
    if (s) { const a = m(s[0], s[1]); c.globalAlpha = a; c.font = `bold 32px ${FONT}`; const w = c.measureText(s[2]).width; c.fillStyle = 'rgba(8,16,14,.9)'; c.fillRect(540 - w / 2 - 22, 1560, w + 44, 60); c.strokeStyle = '#62d6a0'; c.lineWidth = 3; c.strokeRect(540 - w / 2 - 22, 1560, w + 44, 60); c.fillStyle = '#e8f2ee'; c.fillText(s[2], 540 - w / 2, 1601); c.globalAlpha = 1; }
  },
};
function injActive(t) { const a = camA(t) * 2 / (2 * Math.PI) * 2; const k = Math.floor(((a % 4) + 4) % 4); return [0, 2, 3, 1][k]; }

// ---------- 5) KARE
function update(t) {
  for (const k in P) { P[k].position.copy(P[k].userData.base); const e = EXPZ[k]; if (e) { const x = exR(k, t); P[k].position.z += .45 * e * x; P[k].position.y += 1.7 * e * x; } }
  const sm_ = slowMo(t), a = camA(t);
  // tüp saydamlaşır (sıvı görünür)
  const tc = seg(t, T.tank + .5, T.liquid + .3) * (1 - seg(t, T.reg + .5, T.reg + 1.2)) + seg(t, T.back + .5, T.back + 1) * 0;
  P.tank.children[0].userData.shell.material.opacity = 1 - .7 * tc;
  P.tank.children[0].userData.liq.visible = tc > .05;
  // kesit
  const cut = seg(t, T.cut, T.cut + .7) * (1 - seg(t, T.back, T.back + .6));
  setOpacity(P.head.userData.front, 1 - cut);
  // eksantrik, supaplar, piston
  P.camIn.rotation.z = -a; P.camEx.rotation.z = -a;
  const wear = seg(t, T.seat + .5, T.sink + .6) * (1 - seg(t, T.fix, T.fix + 1.2));
  const noClose = seg(t, T.gap - .2, T.gap + .4) * (1 - seg(t, T.fix, T.fix + 1.2));
  const lIn = lift(a, 0) * .24, lEx = Math.max(lift(a, Math.PI * 1.2) * .24, .03 * noClose);
  P.vIn.position.y -= lIn; P.vEx.position.y -= lEx; P.vEx.position.y += .06 * wear;
  P.sIn.scale.y = 1 - lIn * 1.2; P.sEx.scale.y = 1 - (lEx - .06 * wear) * 1.2;
  P.head.children[0].userData.seatEx.position.y = -.25 + .06 * wear; seatM.color.setRGB(.82 - .35 * wear, .69 - .4 * wear, .48 - .3 * wear);
  const crank = a * 2; P.piston.position.y += .32 * Math.cos(crank) - .32;
  // ısı / renkler
  const cool = inW(t, T.film - .5, T.lpg);
  valveIn.emissive.setHex(cool > .1 ? 0x2a80ff : 0xff3a10); valveIn.emissiveIntensity = cool > .1 ? .5 * cool : .5 * inW(t, T.hot, T.fix);
  valveEx.emissiveIntensity = .3 * inW(t, T.lpg, T.fix) + .8 * inW(t, T.hot, T.fix) + .6 * inW(t, T.lean, T.fix) * (.7 + .3 * Math.sin(t * 9));
  seatM.emissiveIntensity = .9 * inW(t, T.seat, T.fix) * (lEx < .01 ? 1 : .4);
  P.vIn.children[0].userData.film.material.opacity = .55 * inW(t, T.film, T.lpg);
  P.vEx.children[0].userData.notch.visible = t > T.burn && t < T.fix + .8;
  const comb = !sm_ ? (Math.cos(crank) > .8 ? 1 : 0) : Math.max(0, Math.cos(crank) - .6) / .4;
  flameM.opacity = .5 * comb * (cut > .3 || !sm_ ? 1 : 0); flameM.color.setHex(t > T.hot && t < T.fix ? 0xfff0d0 : 0xff9a30); flame.visible = flameM.opacity > .02;
  // regülatör: zar nefes alır, kol oynar, spiral kızarır
  const dia = .04 * Math.sin(t * 3.2);
  P.regDia.position.z += dia * inW(t, T.zar - .3, T.regBack + .5); P.regPlate.children[0].userData.lever.rotation.z = .25 * Math.sin(t * 3.2) * inW(t, T.zar - .3, T.regBack + .5);
  copper.emissiveIntensity = .9 * inW(t, T.water, T.regBack + .5);
  // enjektör ışıkları
  const act = injActive(t); P.rail.children[0].userData.inj.forEach((cn, k) => { cn.material.emissiveIntensity = act === k && t > T.rail ? 1.4 : 0; });
  // kit
  runM.opacity = 1 - .65 * inW(t, T.pet, T.hot + .5);
  const kv = seg(t, T.f2, T.f2 + .6) * (1 - seg(t, T.back + .5, T.back + 1.0)); P.kit.scale.setScalar(Math.max(.001, kv)); P.kit.visible = kv > .01;
  // akışlar
  const run = !sm_ || t > T.liquid;
  liquidF(t, (i, u) => pipeC.getPointAt(u), sm_ ? .2 : .9, run ? 26 : 0);
  hotF(t, (i, u) => (i % 2 ? hotOut : hotIn).getPointAt(u), sm_ ? .18 : .8, run ? 50 : 0);
  const coilC = P.regBody.children[0].userData.coilC;
  coilF(t, (i, u) => coilC.getPointAt(u).add(REG), .12, t > T.water - .3 && t < T.regBack + .8 ? 30 : 0);
  bubF(t, (i, u) => { const ang = i * 2.399, r = .15 + (i * .618 % 1) * .5; return V(REG.x + Math.cos(ang) * r, REG.y + Math.sin(ang) * r + u * .15, REG.z - .12 + u * .25); }, .35, t > T.boil - .3 && t < T.regBack + .8 ? 36 : 0);
  gasF(t, (i, u) => gasC.getPointAt(u), sm_ ? .22 : .9, run ? 34 : 0);
  injF(t, (i, u) => injHose[0].getPointAt(u), sm_ ? .5 : 2, (act === 0 || !sm_) && run ? 16 : 0);
  const inP = P.head.children[0].userData.inP, exP = P.head.children[0].userData.exP;
  petF(t, (i, u) => { const s = V(-2.05, 1.32, .05), e = V(-.5, -.05, .03); return s.lerp(e, u).add(V(0, -.15 * Math.sin(u * Math.PI), .03 * Math.sin(i))); }, .5, t > T.petDrop - .3 && t < T.lpg ? 30 : 0);
  injF;   // LPG gazı emme kanalında
  gasPort(t, (i, u) => inP.getPointAt(Math.min(1, u)).add(V(0, .04 * Math.sin(i * 2), .02)), .5, (t > T.lpg || !sm_) && t < T.fix && lIn > .02 ? 24 : 0);
  exF(t, (i, u) => exP.getPointAt(u).add(V(0, .04 * Math.sin(i * 3), .02)), sm_ ? .5 : 2, lEx > .02 && (cut > .3 || !sm_) ? 26 : 0);
  sparks(t, (i, u) => { const ang = i / 18 * 6.283; return V(.45 + Math.cos(ang) * (.3 + u * .25), -.25 + u * .12 - u * u * .3, .05 + Math.sin(ang) * .05); }, 1.6, t > T.seat + .3 && t < T.gap && lEx < .01 ? 18 : 0);
  leakF(t, (i, u) => V(.45 + (i % 2 ? .3 : -.3) * (1 - u * .4), -.32 + u * .5, .04), .8, t > T.leak && t < T.fix ? 16 : 0);
  dripF(t, (i, u) => V(-2.1 + u * .02, 1.3 - u * .2, .4), .7, kv > .9 ? 8 : 0);
}
const gasPort = makeFlow(24, M(0x9fe8ff, { emissive: 0x4ac8ff, emissiveIntensity: .8 }), .03, obj);

window.DURATION = T.end;
window.spriteHide = () => { obj.children.forEach(c => { if (c.isMesh) c.visible = false; }); P.kit.visible = false; };
window.renderAt = t => frame(t, update, camAt, LAB, O, -150 * seg(t, T.title - .2, T.title + .6));
window.READY = true;
