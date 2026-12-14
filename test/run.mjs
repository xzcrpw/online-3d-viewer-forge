import { chromium } from 'playwright';
import http from 'node:http'; import { readFileSync, existsSync } from 'node:fs'; import path from 'node:path';
const root = path.resolve('test/out');
const types = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg' };
const srv = http.createServer((req,res)=>{ let p = path.join(root, decodeURIComponent(req.url.split('?')[0])); if (p.endsWith('/')) p+='index.html'; if(!existsSync(p)){res.writeHead(404);return res.end();} res.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'}); res.end(readFileSync(p)); }).listen(8099);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 900, height: 520 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type()==='error') errs.push(m.text()); });
const cases = [
  ['legacy-connect-params', { file1:'DamagedHelmet.glb', canvasheight:'480px', backgroundcolor:'f4f5f7' }],
  ['obj-with-mtl', { file1:'hundred_cubes.obj', file2:'hundred_cubes.mtl' }],
  ['empty', {}],
  ['missing-file', { file1:'nope.stl' }],
];
for (const [name,cfg] of cases) {
  await pg.goto('http://localhost:8099/viewer/?cfg='+encodeURIComponent(JSON.stringify(cfg)));
  await pg.waitForTimeout(6000);
  const txt = await pg.evaluate(()=>document.getElementById('content').innerText);
  const canvas = await pg.evaluate(()=>!!document.querySelector('canvas'));
  await pg.screenshot({ path: `test/shot-${name}.png` });
  console.log(name, 'canvas=', canvas, 'text=', JSON.stringify(txt.slice(0,80)));
}
await pg.goto('http://localhost:8099/config/?cfg='+encodeURIComponent(JSON.stringify({file1:'DamagedHelmet.glb',canvasheight:'480px'})));
await pg.waitForTimeout(1500);
await pg.selectOption('select[name=file2]', 'hundred_cubes.mtl');
await pg.screenshot({ path: 'test/shot-config.png', fullPage: true });
await pg.click('button.primary'); await pg.waitForTimeout(300);
console.log('submitted', JSON.stringify(await pg.evaluate(()=>window.__SUBMITTED__)));
console.log('errors', JSON.stringify(errs));
await b.close(); srv.close();
