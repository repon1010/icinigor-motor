// Kullanım: node cap.js prev <konu.js> t1 t2 ...   |   node cap.js full <konu.js> <cikti.mp4>
const p = require('puppeteer-core'); const fs = require('fs'); const { spawn } = require('child_process');
(async () => {
  const [mode, konu, ...rest] = process.argv.slice(2);
  const b = await p.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--window-size=1080,1920'] });
  const pg = await b.newPage(); await pg.setViewport({ width: 1080, height: 1920 });
  pg.on('console', m => { const s = m.text(); if (!/GPU stall|GL Driver/.test(s)) console.log('PAGE', s); });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto(`http://localhost:8765/scene3d.html?konu=${konu}`); await pg.waitForFunction('window.READY === true', { timeout: 90000 });
  const grab = async t => Buffer.from((await pg.evaluate(t => { renderAt(t); return document.getElementById('out').toDataURL('image/jpeg', .94); }, t)).split(',')[1], 'base64');
  if (mode === 'prev') {
    fs.mkdirSync('prev', { recursive: true });
    for (const t of rest.map(Number)) fs.writeFileSync(`prev/p_${t.toFixed(2)}.jpg`, await grab(t));
  } else {
    const dur = await pg.evaluate('window.DURATION'), n = Math.round(dur * 30);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '16', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', rest[0] || 'video.mp4']);
    for (let i = 0; i < n; i++) { const buf = await grab(i / 30); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 120 === 0) console.log('kare', i, '/', n); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('bitti', dur, 'sn');
  }
  await b.close();
})();
