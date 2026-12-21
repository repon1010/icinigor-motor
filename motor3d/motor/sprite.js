// Kapak için nesneyi şeffaf arka planla render eder (siyah/beyaz zemin farkıyla alfa çıkarır)
// Kullanım: node sprite.js <konu.js> <t> <rigRotZ> <hedefX> <hedefY> <mesafe> <çıktı.png>
const p = require('puppeteer-core'); const fs = require('fs');
(async () => {
  const [konu, t, rz, tx, ty, dist, outp] = process.argv.slice(2);
  const b = await p.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage(); await pg.setViewport({ width: 1080, height: 1920 });
  await pg.goto(`http://localhost:8765/scene3d.html?konu=${konu}`); await pg.waitForFunction('window.READY === true', { timeout: 90000 });
  const shots = await pg.evaluate(async (t, rz, tx, ty, dist) => {
    const E = await import('/engine3d.js');
    renderAt(t); if (window.spriteHide) window.spriteHide();
    E.rig.children.forEach(c => { if (c !== E.obj) c.visible = false; }); E.stars.visible = false;
    E.rig.rotation.z = rz; E.obj.position.set(0, 0, 0); E.rig.updateMatrixWorld(true);
    const tg = E.rig.localToWorld(E.V(tx, ty, 0)); const dir = E.V(.32, .3, 1).normalize();
    E.camera.clearViewOffset(); E.camera.position.copy(tg).addScaledVector(dir, dist); E.camera.lookAt(tg);
    const out = [];
    for (const c of [0x000000, 0xffffff]) { E.scene.background = new E.THREE.Color(c); E.renderer.render(E.scene, E.camera); out.push(E.glc.toDataURL('image/png')); }
    return out;
  }, +t, +rz, +tx, +ty, +dist);
  shots.forEach((s, i) => fs.writeFileSync(`/tmp/spr_${i}.png`, Buffer.from(s.split(',')[1], 'base64')));
  await b.close();
})();
