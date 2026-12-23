// KONU: Dizel kışın neden donar? (oto video, seslendirmeli) — yakıt filtresi kesiti + parafin molekülü mikro zoom
import {
  THREE, V, sm, seg, M, rbox, fadeable, setOpacity, textTexture, decal, spring,
  P, part, makeCam, DIR0, frame, rig, obj, drawMeter, makeFlow, brushedTexture, noiseTexture, sectionShell,
  drawChecklist, drawQuestion, drawSection, FONT,
} from './engine3d.js';

// ---------- 1) ZAMAN (vo_align.py ile)
const T = {
  badge: .4, explode: 4.52, micro: 6.9, warm: 9.25, regroup: 9.6, cut: 10.4, cool: 11.51, cloud: 15.16, grow: 16.45,
  paper: 20.0, block: 23.62, tank: 26.89, stop: 28.97, cfpp: 31.49, yaz: 34.06, kis: 36.70, water: 38.71,
  fix: 41.28, f1: 42.12, f2: 44.68, f2b: 46.05, f3: 47.0, f3b: 49.45, f4: 52.62, f4b: 54.5,
  back: 55.3, ask: 57.05, next: 60.86, title: 62.0, end: 65.1,
};
const inW = (t, a, b) => seg(t, a, a + .4) * (1 - seg(t, b - .3, b));
const MICRO = V(7, 2.2, 0);   // mikro zoom sahnesi (rig içinde, filtrenin sağında, kadraj dışı)

// ---------- 2) MALZEMELER
const steel = M(0xc9ced6, { metalness: .85, roughness: .25 }), steelD = M(0x8c939e, { metalness: .8, roughness: .35 });
const cast = M(0xa3a9b2, { metalness: .65, roughness: .6, bumpMap: noiseTexture(256, 3), bumpScale: 1.2 });
const canM = M(0x2d3640, { metalness: .55, roughness: .45 });
const capM = M(0xffffff, { map: brushedTexture('#b4bac3'), metalness: .55, roughness: .4, side: THREE.DoubleSide });
const capD = M(0xffffff, { map: brushedTexture('#59626c'), metalness: .5, roughness: .45, side: THREE.DoubleSide });
const plastic = M(0x1b1e22, { roughness: .55 }), rubber = M(0x141619, { roughness: .9 });
const bowlM = M(0x7d929c, { transparent: true, opacity: .42, roughness: .15, metalness: .1, side: THREE.DoubleSide });
const paperM = M(0xe9d9a6, { roughness: .95, side: THREE.DoubleSide, bumpMap: noiseTexture(128, 6), bumpScale: .6 });
const endM = M(0x2b2f35, { roughness: .6, side: THREE.DoubleSide });
const waxM = M(0xf4f6f8, { roughness: .85, transparent: true, opacity: 0, side: THREE.DoubleSide });
const flakeM = M(0xf2f6fa, { roughness: .4, metalness: .05, transparent: true, opacity: .92, emissive: 0x9fc8e8, emissiveIntensity: .25 });
const fuelM = M(0xf0b030, { emissive: 0xc07800, emissiveIntensity: .5, roughness: .3 });
const waterM = M(0x4aa8ff, { transparent: true, opacity: .6, roughness: .05, emissive: 0x1a60c0, emissiveIntensity: .35, side: THREE.DoubleSide });
const iceM = M(0xdff2ff, { transparent: true, opacity: .9, roughness: .15, metalness: .1, emissive: 0x7ab8ff, emissiveIntensity: .25 });
const heatM = M(0x8a5a3a, { roughness: .5, emissive: 0xff5a10, emissiveIntensity: 0 });
const tankM = M(0x3a434d, { metalness: .5, roughness: .5, transparent: true, opacity: .38, side: THREE.DoubleSide });
const pumpM = M(0x9aa2ac, { metalness: .7, roughness: .4, bumpMap: noiseTexture(128, 3), bumpScale: .8, emissive: 0xff2a10, emissiveIntensity: 0 });

// delikli orta boru dokusu
function holesTex() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512; const c = cv.getContext('2d');
  c.fillStyle = '#c3c9d1'; c.fillRect(0, 0, 256, 512); c.fillStyle = '#16191d';
  for (let y = 16; y < 512; y += 32) for (let x = (y / 32 % 2) * 16 + 8; x < 256; x += 32) { c.beginPath(); c.arc(x, y, 7, 0, 6.283); c.fill(); }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
// pliseli kâğıt (yarım yıldız profil, y ekseninde yükseltilmiş). back: z<0 yarısı
function pleatHalf(back, rIn = .46, rOut = .82, n = 30, y0 = .78, y1 = 2.72) {
  const sh = new THREE.Shape(); const a0 = back ? 0 : Math.PI, k = back ? 1 : 1;
  for (let i = 0; i <= n * 2; i++) { const a = a0 + i / (n * 2) * Math.PI * k, r = i % 2 ? rIn : rOut; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  for (let i = 24; i >= 0; i--) { const a = a0 + i / 24 * Math.PI; sh.lineTo(Math.cos(a) * (rIn - .02), Math.sin(a) * (rIn - .02)); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false, curveSegments: 4 });
  g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); return g;     // şekil y>0 → dünya z<0
}
const halfDisc = (rI, rO, back) => { const g = new THREE.RingGeometry(rI, rO, 48, 1, back ? 0 : Math.PI, Math.PI); g.rotateX(-Math.PI / 2); return g; };   // rotateX(-π/2): halka y>0 → z<0 (arka)

// ---------- 3) PARÇALAR (eksen y; filtre tabanı y=0)
// su haznesi (saydam) + tahliye vidası + su sensörü
{
  const g = new THREE.Group();
  const sh = sectionShell([[.0, .62, .9, .85, bowlM], [.58, .7, 1.03, .85, steelD]], capD);
  fadeable(sh.front); g.add(sh.back, sh.front); g.userData = { front: sh.front };
  const bb = new THREE.Mesh(halfDisc(0, .9, true), bowlM); g.add(bb); const bf = new THREE.Mesh(halfDisc(0, .9, false), bowlM.clone()); sh.front.add(bf);
  const drain = new THREE.Group();
  const kn = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .14, 24), plastic); kn.position.y = -.07; drain.add(kn);
  for (let i = 0; i < 12; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(.025, .14, .03), plastic); const a = i / 12 * 6.283; r.position.set(Math.cos(a) * .165, -.07, Math.sin(a) * .165); r.rotation.y = -a; drain.add(r); }
  const wing = rbox(.36, .07, .08, .02, plastic); wing.position.y = -.17; drain.add(wing);
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .18, 12), steel); sp.position.y = .06; drain.add(sp);
  drain.position.set(0, 0, 0); g.add(drain); g.userData.drain = drain;
  const sen = rbox(.28, .22, .3, .04, plastic); sen.position.set(-.62, .25, -.52); g.add(sen);
  for (const dx of [-.05, .05]) { const pin = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .12, 8), M(0xd8b45a, { metalness: .8 })); pin.position.set(-.62 + dx, .4, -.52); g.add(pin); }
  part('bowl', g, V(0, 0, 0));
}
// su (haznenin dibinde) + buz parçaları
{
  const g = new THREE.Group();
  const wb = new THREE.Mesh(new THREE.CylinderGeometry(.84, .84, .26, 40, 1, false, Math.PI / 2, Math.PI), waterM); wb.position.y = .19; g.add(wb);
  const wc = new THREE.Mesh(new THREE.PlaneGeometry(1.68, .26), waterM); wc.position.set(0, .19, .002); g.add(wc);
  const ice = new THREE.Group();
  for (let i = 0; i < 26; i++) { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(.07 + (i % 4) * .025, 0), iceM); const a = Math.PI + .15 + (i * 2.399) % (Math.PI - .3); const r = .15 + (i * .618 % 1) * .62; k.position.set(Math.cos(a) * r, .12 + (i % 3) * .07, Math.sin(a) * r * .9); k.rotation.set(i, i * 2, i * .5); ice.add(k); }
  g.add(ice); g.userData.ice = ice; g.userData.wb = wb; g.userData.wc = wc;
  part('water', g, V(0, 0, 0));
}
// gövde (koyu boyalı çelik kap) + yazı + kaburgalar
{
  const g = new THREE.Group();
  const sh = sectionShell([[.7, 2.95, 1.0, .93, canM]], capD); fadeable(sh.front); g.add(sh.back, sh.front); g.userData = { front: sh.front };
  for (const y of [.95, 1.25, 2.55, 2.8]) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.0, .022, 8, 64), canM.clone()); r.material.transparent = true; r.rotation.x = Math.PI / 2; r.position.y = y; sh.front.add(r); }
  const tx = textTexture(512, 256, null, [['DİZEL YAKIT', 56, '#e9edf0', 256, 80, 'center'], ['FİLTRESİ', 56, '#e9edf0', 256, 145, 'center'], ['4 µm · SU AYIRICILI', 30, '#e39a35', 256, 205, 'center']]);
  const d = decal(1.05, .52, tx); d.material.transparent = true; d.position.set(0, 1.9, 1.005); sh.front.add(d);
  const frost = new THREE.Mesh(new THREE.CylinderGeometry(1.012, 1.012, 2.2, 48, 1, true, -Math.PI / 2, Math.PI), M(0xffffff, { transparent: true, opacity: 0, roughness: 1, bumpMap: noiseTexture(128, 8), bumpScale: 2, alphaMap: noiseTexture(256, 2), depthWrite: false }));
  frost.position.y = 1.82; sh.front.add(frost); g.userData.frost = frost;
  part('can', g, V(0, 0, 0));
}
// kâğıt eleman: pliseli kâğıt + uç kapaklar + delikli orta boru + mum tabakası + yapışan kristaller
{
  const g = new THREE.Group(), fr = new THREE.Group(), tops = [], flakesTop = [];
  g.add(new THREE.Mesh(pleatHalf(true), paperM)); fr.add(new THREE.Mesh(pleatHalf(false), paperM.clone()));
  for (const [y, h] of [[.72, .07], [2.72, .07]]) {
    for (const b of [true, false]) {
      const top = new THREE.Mesh(halfDisc(.38, .87, b), endM); top.position.y = y + h; (b ? g : fr).add(top); if (y > 2 && b) tops.push(top);
      const bot = new THREE.Mesh(halfDisc(.38, .87, b), endM); bot.position.y = y; (b ? g : fr).add(bot);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(.87, .87, h, 48, 1, true, b ? Math.PI / 2 : -Math.PI / 2, Math.PI), endM); rim.position.y = y + h / 2; (b ? g : fr).add(rim);
    }
    const cut = new THREE.Mesh(new THREE.PlaneGeometry(.49, h), endM); for (const sx of [-1, 1]) { const c = cut.clone(); c.position.set(sx * .625, y + h / 2, .002); g.add(c); if (y > 2) tops.push(c); }
  }
  const ct = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, 2.0, 40, 1, true, Math.PI / 2, Math.PI), M(0xffffff, { map: holesTex(), metalness: .6, roughness: .4, side: THREE.DoubleSide })); ct.position.y = 1.75; g.add(ct);
  const seal = new THREE.Mesh(new THREE.TorusGeometry(.3, .035, 10, 40), rubber); seal.rotation.x = Math.PI / 2; seal.position.y = 2.86; g.add(seal);
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(.845, .845, 1.94, 48, 1, true, Math.PI / 2, Math.PI), waxM); wax.position.y = 1.75; g.add(wax);
  const wt = new THREE.Mesh(halfDisc(.79, .92, true), waxM); wt.position.y = 2.8; g.add(wt);
  for (let i = 0; i < 70; i++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(.05 + (i % 4) * .012, .05 + (i % 4) * .012, .008, 6), flakeM); const a = Math.PI + .1 + (i * .618 % 1) * (Math.PI - .2); f.position.set(Math.cos(a) * (.8 + (i % 3) * .04), 2.66 + (i % 5) * .025, Math.sin(a) * (.8 + (i % 3) * .04)); f.rotation.set(i, i * 1.7, 0); flakesTop.push(f); g.add(f); }
  for (const sx of [-1, 1]) { const wb = new THREE.Mesh(new THREE.PlaneGeometry(.06, 1.94), waxM); wb.position.set(sx * .855, 1.75, .003); g.add(wb); }
  const flakes = new THREE.Group();
  for (let i = 0; i < 150; i++) {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(.06 + (i % 5) * .014, .06 + (i % 5) * .014, .01, 6), flakeM);
    const d = (i * .37 % 1) * (i % 3 ? .6 : 3.0), a = i % 2 ? Math.PI + d : 2 * Math.PI - d, y = .85 + (i * .618 % 1) * 1.8, r = .86 + (i % 3) * .015;
    f.position.set(Math.cos(a) * r, y, Math.sin(a) * r); f.lookAt(Math.cos(a) * 3, y + (i % 4 - 1.5) * .3, Math.sin(a) * 3); f.rotateX(Math.PI / 2); flakes.add(f);
  }
  g.add(flakes); fadeable(fr); g.add(fr);
  g.userData = { front: fr, wax, flakes, tops, flakesTop };
  part('element', g, V(0, 0, 0));
}
// kapak (döküm alüminyum): giriş/çıkış ağızları, ısıtıcı soketi, hava alma vidası, iç ısıtıcı
{
  const g = new THREE.Group();
  const sh = sectionShell([[2.95, 3.55, 1.08, .32, cast]], capM); fadeable(sh.front); g.add(sh.back, sh.front); g.userData = { front: sh.front };
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(.98, 1.08, .14, 48, 1, false, Math.PI / 2, Math.PI), cast); lid.position.y = 3.62; g.add(lid);
  const lidF = new THREE.Mesh(new THREE.CylinderGeometry(.98, 1.08, .14, 48, 1, false, -Math.PI / 2, Math.PI), cast.clone()); lidF.position.y = 3.62; sh.front.add(lidF);
  for (let i = 0; i < 6; i++) { const rib = rbox(.08, .5, .16, .02, cast); const a = Math.PI + .3 + i * .5; rib.position.set(Math.cos(a) * 1.1, 3.25, Math.sin(a) * 1.1); rib.rotation.y = -a; g.add(rib); }
  for (const sx of [-1, 1]) {                 // ağızlar (x ekseninde)
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .5, 24), cast); p.rotation.z = Math.PI / 2; p.position.set(sx * 1.25, 3.25, 0); g.add(p);
    const hx = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .14, 6), steel); hx.rotation.z = Math.PI / 2; hx.position.set(sx * 1.52, 3.25, 0); g.add(hx);
    const nip = new THREE.Mesh(new THREE.CylinderGeometry(.09, .1, .34, 16), steel); nip.rotation.z = Math.PI / 2; nip.position.set(sx * 1.74, 3.25, 0); g.add(nip);
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.TorusGeometry(.1, .018, 6, 20), steel); b.rotation.y = Math.PI / 2; b.position.set(sx * (1.66 + i * .07), 3.25, 0); g.add(b); }
    const ar = textTexture(128, 64, null, [[sx < 0 ? 'GİR' : 'ÇIK', 40, '#1c2026', 64, 46, 'center']]); const dd = decal(.3, .15, ar); dd.position.set(sx * 1.25, 3.45, .1); dd.rotation.x = -1.2; g.add(dd);
  }
  const sock = rbox(.5, .32, .36, .05, plastic); sock.position.set(-.35, 3.85, -.35); g.add(sock);
  const sockIn = rbox(.36, .2, .3, .03, M(0x07080a)); sockIn.position.set(-.35, 3.88, -.18); g.add(sockIn);
  for (const dx of [-.07, .07]) { const pin = new THREE.Mesh(new THREE.BoxGeometry(.03, .14, .03), M(0xd8b45a, { metalness: .85, roughness: .3 })); pin.position.set(-.35 + dx, 3.88, -.2); g.add(pin); }
  const bl = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .1, 6), steel); bl.position.set(.45, 3.74, -.4); g.add(bl);
  const bk = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .14, 16), steelD); bk.position.set(.45, 3.84, -.4); g.add(bk);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .62, 24), steel); pipe.position.y = 3.05; g.add(pipe);
  const heat = new THREE.Mesh(new THREE.TorusGeometry(.62, .05, 10, 40, Math.PI), heatM); heat.rotation.x = -Math.PI / 2; heat.position.y = 3.02; g.add(heat);
  const tx = textTexture(256, 64, null, [['12V · 150W', 34, '#e8f2ee', 128, 44, 'center']]); const d = decal(.42, .1, tx); d.position.set(-.35, 3.86, -.164); g.add(d);
  fadeable(g); g.userData = { front: sh.front }; part('head', g, V(0, 0, 0));
}
// depo (sol alt, yarı saydam) + içindeki yakıt
{
  const g = new THREE.Group();
  const shell = rbox(2.2, 1.1, 1.3, .14, tankM); g.add(shell);
  const fuel = new THREE.Mesh(new THREE.BoxGeometry(2.0, .7, 1.1), M(0xf0b030, { transparent: true, opacity: .55, emissive: 0xa06000, emissiveIntensity: .35, roughness: .2 })); fuel.position.y = -.17; g.add(fuel); g.userData.fuel = fuel;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .3, 20), steelD); neck.position.set(-.7, .68, 0); g.add(neck);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.21, .21, .08, 20), plastic); cap.position.set(-.7, .86, 0); g.add(cap);
  const send = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .1, 24), plastic); send.position.set(.5, .58, 0); g.add(send);
  const tx = textTexture(256, 64, null, [['DEPO', 46, '#e8f2ee', 128, 48, 'center']]); const d = decal(.6, .15, tx); d.position.set(0, .3, .66); g.add(d);
  part('tank', g, V(-1.75, -2.5, 0));
}
// yüksek basınç pompası (sağ üst)
{
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .9, 32), pumpM); body.rotation.x = Math.PI / 2; g.add(body);
  const hd = rbox(.6, .5, .5, .08, pumpM); hd.position.set(0, .45, 0); g.add(hd);
  const pul = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .12, 40), steelD); pul.rotation.x = Math.PI / 2; pul.position.z = .55; g.add(pul);
  for (let i = 0; i < 8; i++) { const gv = new THREE.Mesh(new THREE.TorusGeometry(.5, .012, 4, 40), steel); gv.position.z = .5 + i * .014; g.add(gv); }
  const outp = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .4, 12), steel); outp.position.set(0, .85, 0); g.add(outp);
  g.rotation.y = -Math.PI / 2; part('pump', g, V(1.75, 5.0, 0));
}
// hortumlar
const inCurve = new THREE.CatmullRomCurve3([V(-1.25, -1.9, 0), V(-1.3, -.9, .2), V(-1.7, .6, .25), V(-2.1, 2.4, .1), V(-2.05, 3.25, 0), V(-1.9, 3.25, 0)]);
const outCurve = new THREE.CatmullRomCurve3([V(1.9, 3.25, 0), V(2.15, 3.3, 0), V(2.3, 3.9, .1), V(2.1, 4.5, .1), V(1.75, 4.5, .55)]);
{
  const g = new THREE.Group();
  for (const c of [inCurve, outCurve]) { g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 64, .085, 10, false), M(0x1a1c20, { roughness: .8, transparent: true }))); }
  for (const [c, u] of [[inCurve, .96], [outCurve, .04]]) { const p = c.getPointAt(u); const cl = new THREE.Mesh(new THREE.TorusGeometry(.1, .025, 6, 20), steel); cl.position.copy(p); cl.rotation.y = Math.PI / 2; g.add(cl); }
  part('hoses', g, V(0, 0, 0));
}
// kar taneleri ve akışlar
const snow = makeFlow(70, M(0xffffff, { emissive: 0xdfefff, emissiveIntensity: .6, roughness: .3 }), .03, rig);
const fuelIn = makeFlow(40, fuelM, .04, obj);
const fuelF = makeFlow(70, fuelM, .028, obj);
const fuelOut = makeFlow(26, fuelM, .04, obj);
const floatF = makeFlow(36, flakeM, [.12, .012, .12], obj);
const tiny = makeFlow(40, flakeM, [.03, .01, .03], obj);
const drops = makeFlow(10, waterM, [.06, .08, .06], obj);

// ---------- MİKRO: motorin damlası + parafin molekülleri (InstancedMesh)
const micro = new THREE.Group(); micro.position.copy(MICRO); rig.add(micro);
const dropM = M(0xf0b030, { transparent: true, opacity: .14, roughness: .1, emissive: 0x7a4a00, emissiveIntensity: .3, side: THREE.BackSide, depthWrite: false });
const dropS = new THREE.Mesh(new THREE.SphereGeometry(1.75, 48, 32), dropM); micro.add(dropS);
const rimS = new THREE.Mesh(new THREE.SphereGeometry(1.75, 48, 32), M(0xffd27a, { transparent: true, opacity: .06, roughness: .05, depthWrite: false })); micro.add(rimS);
const NCH = 30, NC = 12;
const cIM = new THREE.InstancedMesh(new THREE.SphereGeometry(.055, 12, 8), M(0x3b4048, { roughness: .4, metalness: .2 }), NCH * NC);
const hIM = new THREE.InstancedMesh(new THREE.SphereGeometry(.026, 8, 6), M(0xdfe4ea, { roughness: .4 }), NCH * NC * 2);
const bIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(.016, .016, 1, 6), M(0x9aa0a8, { roughness: .5 }), NCH * (NC - 1 + NC * 2));
micro.add(cIM, hIM, bIM);
// zincirin yerel atom konumları (x ekseni boyunca zikzak)
const LOC = { c: [], h: [], b: [] };
for (let i = 0; i < NC; i++) {
  const c = V((i - (NC - 1) / 2) * .11, (i % 2 ? 1 : -1) * .035, 0); LOC.c.push(c);
  for (const s of [-1, 1]) { const h = c.clone().add(V(0, (i % 2 ? 1 : -1) * .05, s * .085)); LOC.h.push(h); LOC.b.push([c, h]); }
  if (i) LOC.b.push([LOC.c[i - 1], c]);
}
const rnd = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
const chainWarm = (i, t) => {     // serbest, dönen
  const p = V(rnd(i, 1) - .5, rnd(i, 2) - .5, rnd(i, 3) - .5).normalize().multiplyScalar(.3 + rnd(i, 4) * 1.15);
  p.add(V(Math.sin(t * .9 + i) * .12, Math.cos(t * .7 + i * 2) * .12, Math.sin(t * .8 + i * 3) * .1));
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(i, 5) * 6 + t * (.3 + rnd(i, 6) * .4), rnd(i, 7) * 6 + t * .35, rnd(i, 8) * 6));
  return [p, q];
};
const chainCold = (i) => {        // 3 tabaka (yaprak) halinde paralel dizilim
  const k = Math.floor(i / 10), j = i % 10;
  const p = V((j - 4.5) * .125, (k - 1) * .55 + (j % 2) * .02, (k - 1) * .2);
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, (k - 1) * .25, Math.PI / 2));
  return [p, q];
};
const mtx = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), S1 = V(1, 1, 1), up = V(0, 1, 0);
function updateMolecules(t) {
  let ci = 0, hi = 0, bi = 0;
  for (let i = 0; i < NCH; i++) {
    const f = seg(t, T.cool + i * .07, T.cool + 2.3 + i * .07);
    const [pw, qw] = chainWarm(i, t), [pc, qc] = chainCold(i);
    const g = seg(t, T.grow, T.grow + 2.5);
    pc.multiplyScalar(1 - .25 * g);
    const p = pw.clone().lerp(pc, f), q = qw.clone().slerp(qc, f);
    mtx.compose(p, q, S1);
    for (const c of LOC.c) { cIM.setMatrixAt(ci++, new THREE.Matrix4().makeTranslation(c.x, c.y, c.z).premultiply(mtx)); }
    for (const h of LOC.h) { hIM.setMatrixAt(hi++, new THREE.Matrix4().makeTranslation(h.x, h.y, h.z).premultiply(mtx)); }
    for (const [a, b] of LOC.b) {
      const d = b.clone().sub(a), L = d.length(); tmpQ.setFromUnitVectors(up, d.clone().normalize());
      const m = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), tmpQ, V(1, L, 1)).premultiply(mtx); bIM.setMatrixAt(bi++, m);
    }
  }
  cIM.instanceMatrix.needsUpdate = hIM.instanceMatrix.needsUpdate = bIM.instanceMatrix.needsUpdate = true;
}
// büyüyen kristal yaprakları (mikro sahnede, tabakaların etrafında)
const plates = new THREE.Group(); micro.add(plates);
for (let i = 0; i < 22; i++) {
  const p = new THREE.Mesh(new THREE.CylinderGeometry(.22 + rnd(i, 9) * .25, .22 + rnd(i, 9) * .25, .015, 6), flakeM.clone());
  const a = rnd(i, 10) * 6.283, r = .9 + rnd(i, 11) * .55; p.position.set(Math.cos(a) * r, (rnd(i, 12) - .5) * 2.0, Math.sin(a) * r * .6);
  p.rotation.set(rnd(i, 13) * 3, rnd(i, 14) * 3, rnd(i, 15) * 3); p.material.transparent = true; plates.add(p);
}

// ---------- 4) PATLATMA, KAMERA, ETİKET
const EXPY = { head: 2.8, element: 2.15, bowl: -.95, water: -.95 };
const exA = (k, t) => { const i = ['head', 'element', 'can', 'bowl', 'water'].indexOf(k); return seg(t, T.explode + i * .07, T.explode + .7 + i * .07) * (1 - seg(t, T.regroup + (4 - i) * .07, T.regroup + .6 + (4 - i) * .07)); };
const MC = [MICRO.x, MICRO.y, 0], TOP = [.15, 1.7, .75];
const camAt = makeCam([
  [0, [0, 1.3, 0], 14.2, DIR0], [T.explode - .3, [0, 1.8, 0], 13.2, DIR0], [T.explode + .8, [0, 2.9, 0], 14.6, DIR0], [T.micro - .2, [0, 2.9, 0], 14.2, DIR0],
  [T.micro + .9, MC, 5.4, DIR0], [T.warm, MC, 4.6, DIR0], [T.cool + 2.5, MC, 4.0, DIR0], [T.grow - .2, MC, 4.2, DIR0], [T.grow + 2.2, MC, 5.8, DIR0], [T.paper - .4, MC, 6.2, DIR0],
  [T.paper + .7, [0, 2.6, -.3], 4.4, TOP], [T.block - .3, [-.1, 2.6, -.35], 3.7, TOP], [T.block + 1.6, [-.35, 2.6, -.4], 3.0, TOP], [T.tank - .3, [-.3, 2.6, -.4], 3.2, TOP],
  [T.tank + .7, [-.5, .5, 0], 13.0, DIR0], [T.stop + .3, [-.2, 1.0, 0], 13.2, DIR0], [T.cfpp + .5, [-.35, 2.6, -.4], 3.0, TOP], [T.yaz - .3, [-.3, 2.6, -.4], 3.3, TOP],
  [T.yaz + .6, [0, -1.0, 0], 12.0, DIR0], [T.water - .4, [0, -.9, 0], 12.4, DIR0], [T.water + .5, [0, .35, 0], 4.0, DIR0], [T.fix - .3, [0, .4, 0], 3.7, DIR0],
  [T.fix + .7, [0, -.6, 0], 10.5, DIR0], [T.f2b - .3, [0, -.6, 0], 10.0, DIR0], [T.f2b + .4, [0, .1, 0], 6.2, DIR0], [T.f3 - .2, [0, .3, 0], 6.4, DIR0],
  [T.f3 + .6, [0, 1.0, 0], 8.0, DIR0], [T.f4 - .2, [0, 1.0, 0], 8.4, DIR0], [T.f4 + .6, [1.4, 4.2, 0], 7.6, DIR0], [T.back - .2, [1.4, 4.3, 0], 7.8, DIR0],
  [T.back + 1.0, [0, 2.4, 0], 14.0, DIR0], [T.ask + .5, [0, 3.6, 0], 15.0, DIR0], [T.title - .3, [0, 3.4, 0], 14.8, DIR0], [T.end, [0, 1.8, 0], 13.6, DIR0],
]);
const at = (k, v) => () => P[k].localToWorld(v.clone().sub(P[k].userData.base));
const mic = v => () => micro.localToWorld(v.clone());
const LAB = [
  ['GİRİŞ', at('head', V(-1.7, 3.3, 0)), T.explode + .5, T.micro - .2, -330, -120],
  ['KAPAK + ISITICI', at('head', V(.6, 3.6, 0)), T.explode + .8, T.micro - .2, 150, 110],
  ['KÂĞIT FİLTRE ELEMANI', at('element', V(.8, 1.9, .2)), T.explode + 1.1, T.micro - .2, 120, 20],
  ['SU HAZNESİ', at('bowl', V(.85, .3, .2)), T.explode + 1.4, T.micro - .2, 130, -60],
  ['MOTORİN DAMLASI', mic(V(1.2, 1.2, .3)), T.micro + .9, T.warm - .1, 60, -200],
  ['PARAFİN (MUM) MOLEKÜLÜ', mic(V(0, .2, 0)), T.micro + 1.6, T.cool + .6, 90, -330],
  ['KRİSTAL TABAKA', mic(V(.3, .55, .2)), T.cool + 2.6, T.grow - .1, 120, -300],
  ['KRİSTAL YAPRAKLAR', mic(V(1.0, .7, .3)), T.grow + 1.2, T.paper - .5, 80, -280],
  ['PLİSELİ KÂĞIT', at('element', V(-.45, 2.79, -.45)), T.paper + 1.0, T.block - .2, -380, -260],
  ['YAKIT DIŞTAN İÇE GEÇER', at('element', V(.62, 2.79, -.5)), T.paper + 1.8, T.block - .2, -40, 300],
  ['MUM TABAKASI', at('element', V(-.86, 2.6, -.2)), T.block + 1.0, T.tank - .3, -60, 320],
  ['DEPO: YAKIT HÂLÂ SIVI', at('tank', V(-.4, -1.9, .6)), T.tank + .9, T.cfpp - .3, 60, 160],
  ['FİLTRE TIKALI', at('element', V(.85, 1.4, 0)), T.tank + 1.4, T.cfpp - .3, 150, -40],
  ['AKIŞ YOK', at('pump', V(1.75, 4.6, .5)), T.stop + .4, T.cfpp - .3, 120, 80],
  ['SU → BUZ', at('water', V(.5, .25, -.2)), T.water + 1.2, T.fix - .2, 140, -220],
  ['TAHLİYE VİDASI', at('bowl', V(.15, -.15, .1)), T.f2b + .4, T.f3 - .1, 150, 60],
  ['YÜKSEK BASINÇ POMPASI', at('pump', V(1.5, 5.3, .4)), T.f4 + .7, T.back - .2, -560, -260],
];
const SUBS = [
  [T.warm, T.cool, 'SICAKTA: ÇÖZÜNMÜŞ, SERBEST'], [T.cool, T.cloud, 'SOĞUKTA: DİZİLİP KRİSTAL OLUR'], [T.cloud, T.grow, 'BULANMA NOKTASI'],
  [T.grow, T.paper, 'KRİSTALLER YAPIŞIR, BÜYÜR'], [T.block, T.tank, 'KRİSTALLER GÖZENEKLERİ KAPATIR'], [T.stop, T.cfpp, 'FİLTRE TIKANDI → MOTOR DURUR'],
  [T.cfpp, T.yaz, 'SOĞUK FİLTRE TIKANMA NOKTASI'], [T.water, T.fix - .1, 'HAZNEDEKİ SU DONAR'],
];
const tempAt = t => t < T.micro ? 3 - 13 * seg(t, .1, 2.8) : t < T.warm + .2 ? -10 + 20 * seg(t, T.micro + .4, T.warm) : t < T.paper ? 10 - 10 * seg(t, T.cool, T.cloud) - 8 * seg(t, T.grow, T.grow + 2.5) : -10;
function drawTemp(c, x, y, v, a) {
  c.globalAlpha = a; c.font = `bold 28px ${FONT}`;
  c.fillStyle = 'rgba(8,16,14,.9)'; c.fillRect(x, y, 330, 92); c.strokeStyle = '#e8f2ee'; c.lineWidth = 3; c.strokeRect(x, y, 330, 92);
  c.fillStyle = '#e8f2ee'; c.fillText('SICAKLIK', x + 14, y + 34);
  const col = v < 0 ? '#7cc4ff' : '#ffb04a', s = `${v > 0 ? '+' : ''}${Math.round(v)}°C`, w = c.measureText(s).width; c.fillStyle = col; c.fillText(s, x + 316 - w, y + 34);
  c.fillStyle = 'rgba(232,242,238,.15)'; c.fillRect(x + 14, y + 54, 302, 18); const z = x + 14 + 302 * 20 / 35;
  c.fillStyle = col; const p = x + 14 + 302 * (v + 20) / 35; c.fillRect(Math.min(z, p), y + 54, Math.abs(p - z), 18); c.fillStyle = '#e8f2ee'; c.fillRect(z - 1, y + 50, 3, 26);
  c.globalAlpha = 1;
}
// yazlık / kışlık termometre karşılaştırması
function drawThermo(c, t) {
  if (t < T.yaz || t > T.water + .3) return;
  const a = seg(t, T.yaz, T.yaz + .4) * (1 - seg(t, T.water, T.water + .3)); c.globalAlpha = a;
  const y0 = 1000, y1 = 1500, yOf = v => y1 - (v + 20) / 30 * (y1 - y0);
  c.fillStyle = 'rgba(8,16,14,.9)'; c.fillRect(60, y0 - 90, 960, y1 - y0 + 150); c.strokeStyle = '#e8f2ee'; c.lineWidth = 3; c.strokeRect(60, y0 - 90, 960, y1 - y0 + 150);
  c.font = `bold 26px ${FONT}`; c.fillStyle = '#9fb3ad';
  for (let v = -20; v <= 10; v += 5) { const y = yOf(v); c.fillText(`${v > 0 ? '+' : ''}${v}°`, 84, y + 9); c.fillStyle = 'rgba(232,242,238,.12)'; c.fillRect(170, y, 820, 2); c.fillStyle = '#9fb3ad'; }
  const cols = [['YAZLIK', 5, T.yaz, 330], ['KIŞLIK', -15, T.kis, 700]];
  for (const [nm, lim, t0, x] of cols) {
    if (t < t0) continue; const p = seg(t, t0, t0 + .8), ly = yOf(lim);
    c.font = `bold 36px ${FONT}`; c.fillStyle = '#e8f2ee'; c.fillText(nm, x - 20, y0 - 40);
    c.globalAlpha = a * p;
    c.fillStyle = 'rgba(98,214,160,.75)'; c.fillRect(x, y0, 90, ly - y0); c.fillStyle = 'rgba(255,106,90,.7)'; c.fillRect(x, ly, 90, y1 - ly);
    c.font = `bold 22px ${FONT}`; c.fillStyle = '#07120e'; c.fillText('AKAR', x + 17, Math.min(ly - 14, y0 + 40)); c.fillText('TIKAR', x + 13, Math.max(ly + 32, y1 - 14));
    c.globalAlpha = a; c.fillStyle = '#ff6a5a'; c.fillRect(x - 20, ly - 3, 130, 6); c.font = `bold 30px ${FONT}`; c.fillText(`${lim > 0 ? '+' : ''}${lim}°C`, x + 120, ly + 10);
  }
  if (t > T.kis + 1.0) {      // bugün -10: yazlık tıkalı, kışlık akıyor
    const y = yOf(-10); c.setLineDash([14, 10]); c.strokeStyle = '#7cc4ff'; c.lineWidth = 4; c.beginPath(); c.moveTo(170, y); c.lineTo(990, y); c.stroke(); c.setLineDash([]);
    c.font = `bold 28px ${FONT}`; c.fillStyle = '#7cc4ff'; c.fillText('BUGÜN', 880, y - 40); c.fillText('-10°C', 880, y - 10);
    c.font = `bold 64px ${FONT}`; c.fillStyle = '#ff6a5a'; c.fillText('✗', 440, y + 24); c.fillStyle = '#62d6a0'; c.fillText('✓', 810, y + 24);
  }
  c.font = `bold 24px ${FONT}`; c.fillStyle = '#9fb3ad'; c.fillText('SOĞUK FİLTRE TIKANMA NOKTASI (EN ÇOK)', 90, y1 + 46);
  c.globalAlpha = 1;
}
const O = {
  badge: ['SOĞUK. İÇİNE ZOOM YAPIYORUZ...', T.badge, T.explode + .4],
  slow: [T.micro + .8, T.paper - .3, 'MOLEKÜL ÖLÇEĞİ'], fast: '',
  title: ['DİZEL', 'KIŞIN NEDEN DONAR?', T.title],
  extra: (c, t) => {
    const m = (a, b) => seg(t, a, a + .3) * (1 - seg(t, b - .3, b));
    if (t < T.explode + .6) {   // kanca sorusu
      c.globalAlpha = 1 - seg(t, T.explode, T.explode + .6);
      c.font = `bold 56px ${FONT}`; const s1 = 'DİZEL ÇALIŞMIYOR MU?', w1 = c.measureText(s1).width;
      c.fillStyle = 'rgba(8,16,14,.92)'; c.fillRect(540 - w1 / 2 - 30, 150, w1 + 60, 150); c.strokeStyle = '#e8f2ee'; c.lineWidth = 3; c.strokeRect(540 - w1 / 2 - 30, 150, w1 + 60, 150);
      c.fillStyle = '#e8f2ee'; c.fillText(s1, 540 - w1 / 2, 220);
      c.font = `bold 36px ${FONT}`; const s2 = t > 1.6 ? 'MARŞ BASIYOR, MOTOR ÇALIŞMIYOR' : 'EKSİ 10 DERECE'; const w2 = c.measureText(s2).width;
      c.fillStyle = '#7cc4ff'; c.fillText(s2, 540 - w2 / 2, 274); c.globalAlpha = 1;
    }
    if (t < T.paper) drawTemp(c, 690, t < T.explode + .6 ? 330 : 200, tempAt(t), m(0, T.paper));
    if (t > T.paper && t < T.cfpp) drawMeter(c, 640, 200, 'AKIŞ', 100 * (1 - seg(t, T.block + .4, T.stop + .4)), 100, '%', t > T.block + .6 ? '#ff6a5a' : '#62d6a0', m(T.paper, T.cfpp));
    if (t > T.f3 && t < T.f4) drawMeter(c, 640, 200, 'AKIŞ', 100 * seg(t, T.f3 + .3, T.f3 + 1.6), 100, '%', '#62d6a0', m(T.f3, T.f4));
    drawThermo(c, t);
    drawChecklist(c, t, 'NE YAPMALI?', [['KIŞLIK MOTORİNLE DOLDUR', T.f1], ['FİLTREYİ DEĞİŞTİR', T.f2], ['SUYUNU BOŞALT', T.f2b], ['KATKIYI SOĞUKTAN ÖNCE KOY', T.f3], ['✗ DEPOYA BENZİN KOYMA', T.f4]], 1080, T.back + .4);
    drawQuestion(c, t, T.ask, ['DİZEL ARABAN HİÇ', 'SOĞUKTA ÇALIŞMADI MI?'], ['A) EVET, FİLTRE DONDU', 'B) EVET, AKÜ BİTTİ', 'C) HİÇ SORUN YAŞAMADIM'], ['LPG MOTORA ZARAR VERİR Mİ?', T.next], T.title - .3);
    const s = SUBS.find(([a, b]) => t > a && t < b);
    if (s) { const a = m(s[0], s[1]); c.globalAlpha = a; c.font = `bold 32px ${FONT}`; const w = c.measureText(s[2]).width; c.fillStyle = 'rgba(8,16,14,.9)'; c.fillRect(540 - w / 2 - 22, 1560, w + 44, 60); c.strokeStyle = '#62d6a0'; c.lineWidth = 3; c.strokeRect(540 - w / 2 - 22, 1560, w + 44, 60); c.fillStyle = '#e8f2ee'; c.fillText(s[2], 540 - w / 2, 1601); c.globalAlpha = 1; }
  },
};

// ---------- 5) KARE
const FRONTS = ['bowl', 'can', 'element', 'head'];
const pt = (a, r, y) => V(Math.cos(a) * r, y, Math.sin(a) * r);
function fuelPath(i, u, open) {     // giriş → dış halka (aşağı) → kâğıttan içeri → orta boru (yukarı) → çıkış
  const a = i % 3 === 0 ? Math.PI + .25 + (i * .618 % 1) * (Math.PI - .5) : (i % 2 ? Math.PI + .12 : 2 * Math.PI - .12) - (i % 5) * .04 * (i % 2 ? -1 : 1), hy = .95 + (i * .618 % 1) * 1.6, sx = Math.cos(a) > 0 ? 1 : -1;
  if (u < .2) return V(-1.6 + u / .2 * .7, 3.25, 0);
  if (u < .5) { const k = (u - .2) / .3; return pt(a, .89, 3.0 - k * (3.0 - hy)).setX(Math.cos(a) * .89); }
  if (!open) return null;
  if (u < .65) { const k = (u - .5) / .15; return pt(a, .89 - k * .5, hy); }
  if (u < .9) { const k = (u - .65) / .25; return V(sx * .2, hy + k * (3.25 - hy), -.15); }
  return V((u - .9) / .1 * 1.6, 3.25, 0);
}
function update(t) {
  for (const k in P) { P[k].position.copy(P[k].userData.base); const e = EXPY[k]; if (e) P[k].position.y += e * exA(k, t); }
  const exOn = seg(t, T.explode, T.explode + .4) * (1 - seg(t, T.regroup + .3, T.regroup + .9));
  const cut = seg(t, T.cut, T.cut + .7) * (1 - seg(t, T.back, T.back + .6));
  FRONTS.forEach(k => setOpacity(P[k].userData.front, 1 - cut));
  const topV = 1 - seg(t, T.paper - .4, T.paper + .3) * (1 - seg(t, T.tank - .4, T.tank + .2)) - seg(t, T.cfpp - .2, T.cfpp + .3) * (1 - seg(t, T.yaz, T.yaz + .4));
  P.head.children[0].children.forEach(o => { if (o !== P.head.userData.front) setOpacity(o, topV); });
  P.element.children[0].userData.tops.forEach(o => { o.visible = topV > .5; });
  const side = 1 - seg(t, T.explode - .2, T.explode + .4) + seg(t, T.regroup + .4, T.regroup + 1.0);
  for (const k of ['tank', 'pump', 'hoses']) { P[k].traverse(o => { if (o.isMesh) { o.material.transparent = true; } }); setOpacity(P[k], Math.min(1, side) * (k === 'tank' ? 1 : 1)); }
  const sd = Math.min(1, side); P.tank.children[0].children[0].material.opacity = .38 * sd; P.tank.children[0].userData.fuel.material.opacity = .55 * sd;
  // kanca: buzlanma + kar
  const fr = P.can.children[0].userData.frost; fr.material.opacity = .55 * seg(t, .2, 3.5) * (1 - seg(t, T.f1, T.f1 + 2));
  snow(t, (i, u) => V(((i * 1.37) % 1 - .5) * 8 + Math.sin(u * 6 + i) * .3, 7.5 - u * 12, ((i * .73) % 1 - .5) * 4), .09, t < T.explode + .5 || t > T.back ? 70 : 0);
  // mum ve kristaller
  const wx = seg(t, T.block, T.block + 3.2) * (1 - seg(t, T.f1, T.f1 + 2.2));
  const el = P.element.children[0].userData;
  el.wax.material.opacity = .85 * wx;
  el.flakesTop.forEach((f, i) => { const s = Math.max(0, Math.min(1, seg(t, T.paper + .8, T.block + 2.6) * 1.4 - i / 70 * .4)) * (1 - seg(t, T.f1, T.f1 + 1.6)); f.scale.setScalar(Math.max(.001, s)); f.visible = s > .01; });
  el.flakes.children.forEach((f, i) => { const s = Math.max(0, Math.min(1, (seg(t, T.paper + .5, T.block + 3) * 1.3 - i / 150 * .35))) * (1 - seg(t, T.f1, T.f1 + 1.6)); f.scale.setScalar(Math.max(.001, s)); f.visible = s > .01; });
  // su / buz
  const wd = P.water.children[0].userData, frz = seg(t, T.water + .4, T.water + 2.2) * (1 - seg(t, T.f2b - .2, T.f2b + .4));
  const wl = 1 - .9 * seg(t, T.f2b + .3, T.f2b + 2.2) * (1 - seg(t, T.back, T.back + .5));
  wd.wb.scale.y = wd.wc.scale.y = wl; wd.wb.position.y = wd.wc.position.y = .06 + .13 * wl;
  waterM.color.setHex(frz > .5 ? 0xbfe4ff : 0x4aa8ff); waterM.opacity = .6 + .25 * frz;
  wd.ice.children.forEach((k, i) => { const s = Math.max(0, Math.min(1, frz * 1.6 - i / 26 * .6)) * wl; k.scale.setScalar(Math.max(.001, s)); k.visible = s > .01; });
  P.bowl.children[0].userData.drain.rotation.y = 6.283 * seg(t, T.f2b, T.f2b + .8) * (1 - seg(t, T.back - .5, T.back));
  drops(t, (i, u) => V(.03 * Math.sin(i * 2), -.25 - u * 1.1, .03 * Math.cos(i)), .8, t > T.f2b + .6 && t < T.f3 + .5 ? 10 : 0);
  // ısıtıcı (ne yapmalı bölümünde), pompa uyarısı
  heatM.emissiveIntensity = 1.6 * inW(t, T.f1, T.f2);
  pumpM.emissiveIntensity = .7 * inW(t, T.f4 + .4, T.back) * (.6 + .4 * Math.sin(t * 8));
  // depo yakıtı: hafif bulanık ama sıvı
  const tf = P.tank.children[0].userData.fuel; tf.material.color.setHex(t > T.tank ? 0xf2d27a : 0xf0b030); tf.position.y = -.17 + .02 * Math.sin(t * 3);
  // akış: açık mı?
  const blocked = t > T.stop && t < T.f3 + .3, slow = t > T.block && t < T.stop;
  const sp = slow ? .12 * (1 - seg(t, T.block, T.stop)) + .02 : .16;
  const showF = cut > .3 && exOn < .05;
  fuelIn(t, (i, u) => inCurve.getPointAt(u), blocked ? 0 : .25, exOn < .05 && t > .0 ? (blocked ? 0 : 40) : 0);
  fuelOut(t, (i, u) => outCurve.getPointAt(u), .25, exOn < .05 && !blocked && t < T.stop - .3 || t > T.f3 + .5 && exOn < .05 ? 26 : 0);
  fuelF(t, (i, u) => fuelPath(i, u, !blocked && !(t > T.block + 2.5 && t < T.f3)) || V(0, -50, 0), sp, showF ? 70 : 0);
  floatF(t, (i, u) => { const p = fuelPath(i, u * .5, false); p.y += .02 * Math.sin(i); return p; }, .1, showF && t > T.paper + .3 && t < T.f1 ? 36 : 0);
  tiny(t, (i, u) => fuelPath(i, .2 + u * .7, true), .14, showF && t > T.f3 + .4 && t < T.f4 ? 40 : 0);
  // mikro sahne
  micro.visible = t > T.micro - .5 && t < T.paper + .6;
  if (micro.visible) {
    updateMolecules(t);
    const cl = seg(t, T.cloud, T.cloud + 1.2); dropM.opacity = .14 + .5 * cl; dropM.color.setHex(cl > .5 ? 0xeee0c0 : 0xf0b030);
    plates.children.forEach((p, i) => { const s = seg(t, T.grow + .2 + i * .09, T.grow + 1.2 + i * .09); p.scale.setScalar(Math.max(.001, s)); p.visible = s > .01; p.rotation.y += 0; });
    micro.rotation.y = .15 * Math.sin(t * .3);
  }
}

window.DURATION = T.end;
window.spriteHide = () => { obj.children.forEach(c => { if (c.isMesh) c.visible = false; }); micro.visible = false; P.tank.visible = false; P.pump.visible = false; P.hoses.visible = false; };
window.renderAt = t => frame(t, update, camAt, LAB, O, -150 * seg(t, T.title - .2, T.title + .6));
window.READY = true;
