// One-time: og.jpg (1200x630) from the first eight bracket images, in cream mats with gold edges on the B1 wall colour. No text.
import { readFileSync } from 'fs';
import { createRequire } from 'module';
const sharp = createRequire('/workspace/ansel/brand6-work/x.js')('sharp');
const { paintings } = JSON.parse(readFileSync('data/paintings.json', 'utf8'));
const tw = 276, th = 285, gx = 18, gy = 20, x0 = (1200 - (4 * tw + 3 * gx)) / 2, y0 = (630 - (2 * th + gy)) / 2;
const layers = [];
for (let i = 0; i < 8; i++) {
  const p = paintings[i], x = Math.round(x0 + (i % 4) * (tw + gx)), y = Math.round(y0 + Math.floor(i / 4) * (th + gy));
  const art = await sharp(`img/${p.id}-843.webp`).resize(tw - 28, th - 28, { fit: 'cover' }).toBuffer();
  const frame = await sharp({ create: { width: tw, height: th, channels: 3, background: '#c9a46a' } }).composite([{ input: await sharp({ create: { width: tw - 10, height: th - 10, channels: 3, background: '#f3e7d6' } }).png().toBuffer(), left: 5, top: 5 }, { input: art, left: 14, top: 14 }]).png().toBuffer();
  layers.push({ input: frame, left: x, top: y });
}
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#1a1411' } }).composite(layers).jpeg({ quality: 84 }).toFile('og.jpg');
console.log('og.jpg');
