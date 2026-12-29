import { readFile, writeFile } from 'node:fs/promises';
import { Script } from 'node:vm';

const file = path => new URL(path, import.meta.url);
const readSource = path => readFile(file('../src/' + path), 'utf8');
const [sites, schedule, panel, css, icon, template] = await Promise.all([
  readSource('dtek-sites.js'),
  readSource('dtek-schedule.js'),
  readSource('bookmarklet.js'),
  readSource('panel.css'),
  readFile(file('../assets/icon.png'), 'base64'),
  readSource('install.html')
]);

const source = [
  "void (function start() {\n'use strict';",
  "if (!document.body) { document.addEventListener('DOMContentLoaded', start, { once: true }); return; }",
  'const panelCss = ' + JSON.stringify(css) + ';',
  'const brandIcon = ' + JSON.stringify('data:image/png;base64,' + icon) + ';',
  sites.trim(),
  schedule.trim(),
  panel.trim(),
  '})()'
].join('\n');
new Script(source, { filename: 'bookmarklet.js' });

const url = 'javascript:' + encodeURIComponent(source);
const page = template.replace('__BOOKMARKLET_URL__', url);
const outputs = [
  [file('../index.html'), page],
  [file('../b.js'), "document.currentScript?.remove();\n" + source + ';\n']
];
if (process.argv.includes('--check')) {
  for (const [output, contents] of outputs) {
    if (await readFile(output, 'utf8').catch(() => '') !== contents) {
      console.error(`${output.pathname.split('/').pop()} застарів. Запустіть npm run build.`);
      process.exitCode = 1;
    }
  }
} else {
  await Promise.all(outputs.map(([output, contents]) => writeFile(output, contents)));
}
