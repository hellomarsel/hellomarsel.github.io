import fs from 'node:fs';
import path from 'node:path';

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
  const name = path.join(dir, entry.name);
  return entry.isDirectory() ? walk(name) : [name];
});
// These references were already missing in the supplied project; see docs/missing-assets.md.
const knownMissing = new Set([
  '/assets/about/portrait-secondary.jpg',
  ...['colizeum', 'hookah-place', 'indastrum', 'irstone', 'tof', 'vremya', 'gleb-solomin', 'zgsk'].map(name => `/assets/clients/${name}.png`),
  ...['text-styles', 'brush-pack', 'effects-pack'].map(name => `/assets/shop/${name}.png`),
]);
const available = new Set(walk('public').map(file => '/' + path.relative('public', file).split(path.sep).join('/')));
const references = new Set();
for (const file of [...walk('src'), 'index.html']) {
  const text = fs.readFileSync(file, 'utf8');
  for (const match of text.matchAll(/['"(](\/assets\/[^'"\s)]+\.[a-z0-9]+)['")]/g)) references.add(match[1]);
}
const missing = [...references].filter(url => !available.has(url));
const unexpected = missing.filter(url => !knownMissing.has(url));
console.log(`Checked ${references.size} local asset references, including exact filename casing.`);
console.log(`${missing.length - unexpected.length} previously missing assets documented in docs/missing-assets.md.`);
if (unexpected.length) {
  console.error('Broken references introduced by changes:', unexpected);
  process.exitCode = 1;
} else {
  console.log('No new missing assets.');
}
