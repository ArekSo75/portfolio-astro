import sharp from 'sharp';
import { readdirSync, statSync, mkdirSync, existsSync, writeFileSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';

const root = new URL('../public/assets/', import.meta.url).pathname;
const outRoot = join(root, 'mobile');
const MAX = 1400;

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  if (path === outRoot) return [];
  return statSync(path).isDirectory() ? walk(path) : [path];
});

const data = {};
let made = 0;
for (const file of walk(root).filter((f) => /\.(webp|png|jpe?g)$/i.test(f)).sort()) {
  const rel = relative(root, file);
  const { width, height } = await sharp(file).metadata();
  const entry = { w: width, h: height };
  if (width > MAX && file.endsWith('.webp')) {
    const out = join(outRoot, rel);
    if (!existsSync(out) || statSync(out).mtimeMs < statSync(file).mtimeMs) {
      mkdirSync(dirname(out), { recursive: true });
      await sharp(file).resize({ width: MAX }).webp({ quality: 82, alphaQuality: 80, effort: 6 }).toFile(out);
      made++;
    }
    entry.m = `/assets/mobile/${rel}`;
    entry.mw = MAX;
  }
  data[`/assets/${rel}`] = entry;
}

writeFileSync(new URL('../src/data/images.json', import.meta.url), JSON.stringify(data, null, 2) + '\n');
console.log(`${Object.keys(data).length} images, ${made} new mobile versions`);
