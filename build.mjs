/* Сборка прототипа «в один файл»: CSS, JS и картинка встраиваются в HTML.
   Запуск: node build.mjs  →  dist/ОГЭ_Физика_одним_файлом.html          */
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const root = dirname(fileURLToPath(import.meta.url)) + '/';

let html = readFileSync(root + 'index.html', 'utf8');
const css = readFileSync(root + 'css/style.css', 'utf8');
html = html.split('<link rel="stylesheet" href="css/style.css">').join('<style>\n' + css + '\n</style>');

for (const f of ['data', 'storage', 'ui', 'app']) {
  const js = readFileSync(root + 'js/' + f + '.js', 'utf8');
  html = html.split('<script src="js/' + f + '.js"></script>').join('<script>\n' + js + '\n</script>');
}

const b64 = readFileSync(root + 'assets/bear.png').toString('base64');
html = html.split('src="assets/bear.png"').join('src="data:image/png;base64,' + b64 + '"');

mkdirSync(root + 'dist', { recursive: true });
const out = root + 'dist/ОГЭ_Физика_одним_файлом.html';
writeFileSync(out, html);
console.log('Собрано:', out, '—', (html.length / 1024).toFixed(0), 'KB');
