import { build } from 'esbuild';
import { cpSync, mkdirSync } from 'node:fs';
for (const app of ['viewer','config']) {
  const out = `test/out/${app}`; mkdirSync(out, { recursive: true });
  await build({ entryPoints: [`src/${app}/main.js`], bundle: true, format: 'iife', outfile: `${out}/app.js`,
    alias: { '@forge/bridge': './test/bridge-mock.js' } });
  cpSync('src/style.css', `${out}/style.css`); cpSync('src/logo.png', `${out}/logo.png`);
}
cpSync('static/viewer/envmaps', 'test/out/viewer/envmaps', { recursive: true });
mkdirSync('test/out/files', { recursive: true });
cpSync('/tmp/o3d/src/public/test/testfiles/DamagedHelmet.glb', 'test/out/files/DamagedHelmet.glb');
cpSync('/tmp/o3d/src/public/test/testfiles/hundred_cubes.obj', 'test/out/files/hundred_cubes.obj');
cpSync('/tmp/o3d/src/public/test/testfiles/hundred_cubes.mtl', 'test/out/files/hundred_cubes.mtl');
