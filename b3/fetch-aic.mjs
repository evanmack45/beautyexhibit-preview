// Run once by hand: node fetch-aic.mjs. Reads picks.json, fetches each work from the AIC public API (no key),
// checks is_public_domain, downloads the IIIF image at 843 px wide (the size AIC asks API users to request),
// and writes data/paintings.json plus self-hosted webp files in img/ (420 and 843 wide). The page never calls AIC at runtime.
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { createRequire } from 'module';
const require = createRequire('/workspace/ansel/brand6-work/x.js');
const sharp = require('sharp');
const UA = { 'AIC-User-Agent': 'beautyexhibit-painting-bracket (static build, one-time fetch)', 'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' };
const { ids } = JSON.parse(readFileSync('picks.json', 'utf8'));
if (ids.length !== 16 || new Set(ids).size !== 16) throw new Error('picks.json needs 16 unique ids');
const fields = 'id,title,artist_title,artist_display,date_display,image_id,is_public_domain,credit_line,medium_display,thumbnail';
const res = await fetch(`https://api.artic.edu/api/v1/artworks?ids=${ids.join(',')}&fields=${fields}`, { headers: UA });
const body = await res.json();
const byId = new Map(body.data.map((d) => [d.id, d]));
mkdirSync('img', { recursive: true });
const out = [];
for (const id of ids) {
  const d = byId.get(id); if (!d) throw new Error(`AIC has no artwork ${id}`);
  if (d.is_public_domain !== true) throw new Error(`${id} ${d.title} is not public domain`);
  if (!d.image_id) throw new Error(`${id} has no image`);
  const r = await fetch(`https://www.artic.edu/iiif/2/${d.image_id}/full/843,/0/default.jpg`, { headers: UA });
  if (!r.ok || !/image\/jpeg/.test(r.headers.get('content-type') || '')) throw new Error(`image ${id}: HTTP ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  const meta = await sharp(buf).metadata();
  await sharp(buf).webp({ quality: 82 }).toFile(`img/${id}-843.webp`);
  await sharp(buf).resize({ width: 420 }).webp({ quality: 80 }).toFile(`img/${id}-420.webp`);
  out.push({ id, title: d.title, artist: d.artist_title, artistDisplay: d.artist_display, date: d.date_display, medium: d.medium_display, credit: d.credit_line, w: meta.width, h: meta.height, alt: d.thumbnail?.alt_text || '', link: `https://www.artic.edu/artworks/${id}`, license: 'CC0 (AIC public-domain image)' });
  console.log(id, d.title, meta.width + 'x' + meta.height);
  await new Promise((s) => setTimeout(s, 400));
}
writeFileSync('data/paintings.json', JSON.stringify({ fetched: new Date().toISOString(), source: 'https://api.artic.edu/api/v1/artworks', license: body.info?.license_text, paintings: out }, null, 1));
console.log('wrote', out.length);
