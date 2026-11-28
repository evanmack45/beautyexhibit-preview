// Builds the B3 painting bracket into ../docs/painting-bracket/ from data/paintings.json (fetched once by fetch-aic.mjs).
// Also writes a noindex hash-preserving redirect at ../docs/painting-bracket-preview/.
// Called at the end of site-build/build.mjs so a B1 rebuild keeps it. Does not touch any B1 file.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, existsSync, rmSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { mats } from './src/bracket.js';

const here = dirname(fileURLToPath(import.meta.url));
export const LIVE = 'painting-bracket';
export const PREVIEW = 'painting-bracket-preview';
const FINAL = 'https://beautyexhibit.com/painting-bracket/';
const AFTERNIC = 'https://www.afternic.com/domain/beautyexhibit.com';
const out = join(here, '..', 'docs', LIVE);
const data = JSON.parse(readFileSync(join(here, 'data/paintings.json'), 'utf8'));
const { ids } = JSON.parse(readFileSync(join(here, 'picks.json'), 'utf8'));

// Display fixes only: plain punctuation (the page allows one em dash at most) and short dates/names. Links and ids stay AIC's.
const TITLE = { 27992: 'A Sunday on La Grande Jatte, 1884' };
const DATE = { 27992: '1884-86' };
const ARTIST = { 87479: 'El Greco' };
const fail = (m) => { throw new Error(`paintings.json: ${m}`); };
const P = data.paintings;
if (P.length !== 16) fail('need 16 paintings');
P.forEach((p, i) => {
  if (p.id !== ids[i]) fail(`order differs from picks.json at ${i}`);
  if (!/^https:\/\/www\.artic\.edu\/artworks\/\d+$/.test(p.link)) fail(`bad link ${p.id}`);
  for (const s of [420, 843]) if (!existsSync(join(here, 'img', `${p.id}-${s}.webp`))) fail(`missing img ${p.id}-${s}`);
  if (!p.title || !p.artist || !p.date) fail(`missing credit on ${p.id}`);
});
const clean = (s) => String(s).replace(/\s*[—–]\s*(?=\D)/g, ', ').replace(/\s+/g, ' ').trim();
const W = P.map((p) => ({ id: p.id, title: TITLE[p.id] || p.title, artist: ARTIST[p.id] || p.artist, date: DATE[p.id] || String(p.date).replace(/[–—]/g, '-'), link: p.link, w: p.w, h: p.h, alt: clean(p.alt || `${p.title} by ${p.artist}`) }));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const img = (p, cls, sizes, extra = '') => `<img class="${cls}" src="img/${p.id}-420.webp" srcset="img/${p.id}-420.webp 420w, img/${p.id}-843.webp 843w" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${esc(p.alt)}" decoding="async"${extra}>`;
const a = W[0], b = W[1], m0 = mats(a, b);
const card = (p, side) => `<div class="card">
      <button class="pick" type="button" data-side="${side}" aria-label="Keep ${esc(p.title)}"><span class="mat">${img(p, 'art', '(min-width: 900px) 460px, 92vw', ' fetchpriority="high"')}</span></button>
      <div class="cap"><span class="t">${esc(p.title)}</span> <span class="by">${esc(p.artist)}, ${esc(p.date)}. <a href="${p.link}">AIC</a></span></div>
    </div>`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="canonical" href="${FINAL}">
<title>Painting bracket: sixteen paintings, one keeper</title>
<meta name="description" content="Sixteen public-domain paintings from the Art Institute of Chicago, two at a time. Keep one each time and end with your champion and a picture of your bracket.">
<meta property="og:title" content="Painting bracket">
<meta property="og:description" content="Sixteen paintings from the Art Institute of Chicago. Keep one of two, fifteen times.">
<meta property="og:url" content="${FINAL}">
<meta property="og:type" content="website">
<meta property="og:image" content="${FINAL}og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Eight of the sixteen paintings in gold frames: The Bedroom, The Basket of Apples, Paris Street; Rainy Day, A Sunday on La Grande Jatte, Water Lilies, Stacks of Wheat, a Van Gogh self-portrait and Rembrandt's Old Man with a Gold Chain.">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1a1411">
<link rel="preload" href="../fonts/bodoni.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="../fonts/jost.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="b3.css">
<link rel="icon" href="../favicon.ico" sizes="32x32">
<link rel="icon" href="../favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="../apple-touch-icon-180.png">
</head>
<body>
<header class="top">
  <a class="brand" href="../"><img src="../img/lockup-on-dark.svg" width="153" height="34" alt="Beauty Exhibit"></a>
  <a class="toplink" href="#all">The 16 paintings</a>
</header>
<main class="room">
  <div class="head">
    <h1>Painting bracket</h1>
    <p class="lede" id="lede">Sixteen paintings from the Art Institute of Chicago. Tap the one you would keep.</p>
  </div>
  <section class="duel" id="duel" aria-label="Current match">
    <p class="round" id="round" aria-live="polite">Round of 16, match 1 of 8</p>
    <div class="pair${m0.stack ? ' stack' : ''}" id="pair" style="--arm:${m0.phone};--ard:${m0.desk}">
    ${card(a, 0)}
    ${card(b, 1)}
    </div>
    <div class="ctl">
      <button class="btn ghost" id="undo" type="button" disabled>Back</button>
      <ol class="dots" id="dots" aria-hidden="true">${'<li></li>'.repeat(15)}</ol>
    </div>
  </section>
  <section class="result" id="result" hidden aria-labelledby="champ-h">
    <div class="champ">
      <span class="mat big" id="champ-mat"></span>
      <div class="champ-copy">
        <h2 id="champ-h">Your champion</h2>
        <p class="champ-t" id="champ-t"></p>
        <p class="champ-by" id="champ-by"></p>
        <p class="from" id="from" hidden>This bracket came from a shared link.</p>
        <div class="acts">
          <button class="btn" id="save" type="button">Save image</button>
          <button class="btn ghost" id="copy" type="button">Copy link</button>
          <button class="btn ghost" id="again" type="button">Play again</button>
        </div>
        <p class="note" id="note" aria-live="polite"></p>
      </div>
    </div>
    <figure class="share">
      <img id="card" width="1200" height="675" alt="">
      <figcaption>The picture your Save image button makes.</figcaption>
    </figure>
    <h2 class="path-h">Your bracket, round by round</h2>
    <ol class="path" id="path"></ol>
  </section>
  <section class="all" id="all" aria-labelledby="all-h">
    <h2 id="all-h">The 16 paintings</h2>
    <p>All sixteen are public domain at the Art Institute of Chicago, and the museum releases these images under CC0. Each line links to its page there.</p>
    <ul>${W.map((p) => `<li><a href="${p.link}">${esc(p.title)},</a> ${esc(p.artist)}, ${esc(p.date)}</li>`).join('')}</ul>
    <p>Your picks stay on this page. The share link stores your fifteen picks and nothing else.</p>
  </section>
</main>
<footer class="foot">
  <p>Images from the Art Institute of Chicago, CC0. Beauty Exhibit is a small game, not linked to the museum.</p>
  <p><a href="${AFTERNIC}">This domain is for sale.</a></p>
</footer>
<script type="application/json" id="works">${JSON.stringify(W).replace(/</g, '\\u003c')}</script>
<script type="module" src="b3.js"></script>
</body>
</html>
`;

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'img'), { recursive: true });
writeFileSync(join(out, 'index.html'), html);
for (const f of ['b3.css', 'b3.js', 'bracket.js']) copyFileSync(join(here, 'src', f), join(out, f));
for (const f of readdirSync(join(here, 'img'))) copyFileSync(join(here, 'img', f), join(out, 'img', f));
if (existsSync(join(here, 'og.jpg'))) copyFileSync(join(here, 'og.jpg'), join(out, 'og.jpg'));

const prev = join(here, '..', 'docs', PREVIEW);
rmSync(prev, { recursive: true, force: true });
mkdirSync(prev, { recursive: true });
writeFileSync(join(prev, 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<link rel="canonical" href="${FINAL}">
<title>Painting bracket has moved</title>
</head>
<body>
<p>This page has moved. <a id="go" href="/${LIVE}/">Continue to the painting bracket.</a></p>
<script>var u="/${LIVE}/"+location.hash; document.getElementById("go").href=u; location.replace(u);</script>
</body>
</html>
`);
console.log(`built ${out}: 16 AIC works, canonical ${FINAL}; preview redirects and stays noindex`);
