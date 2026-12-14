import { build } from 'esbuild';
import { cpSync, mkdirSync, rmSync } from 'node:fs';

for (const app of ['viewer', 'config']) {
  const out = `static/${app}`;
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  await build({
    entryPoints: [`src/${app}/main.js`],
    bundle: true,
    minify: true,
    format: 'iife',
    target: 'es2020',
    outfile: `${out}/app.js`,
  });
  cpSync(`src/${app}/index.html`, `${out}/index.html`);
  cpSync('src/style.css', `${out}/style.css`);
  cpSync('src/logo.png', `${out}/logo.png`);
}
// Environment maps used for realistic lighting, same as the Connect version.
cpSync('node_modules/online-3d-viewer/website/assets/envmaps/fishermans_bastion',
  'static/viewer/envmaps/fishermans_bastion', { recursive: true });
console.log('built static/viewer and static/config');
