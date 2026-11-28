import { resolve, path, parseHash, mats, ROUND_NAMES, PICKS } from './bracket.js';

const W = JSON.parse(document.getElementById('works').textContent);
const $ = (id) => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pair = $('pair'), round = $('round'), undo = $('undo'), dots = [...$('dots').children];
let picks = '', busy = false, fromLink = false;

const src = (p, s) => `img/${p.id}-${s}.webp`;
const imgHTML = (p, sizes, cls = 'art') => `<img class="${cls}" src="${src(p, 420)}" srcset="${src(p, 420)} 420w, ${src(p, 843)} 843w" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${p.alt.replace(/"/g, '&quot;')}" decoding="async">`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

function preload(ix) { for (const i of ix) { const im = new Image(); im.src = src(W[i], innerWidth >= 900 ? 843 : 420); } }

function showMatch(res) {
  const { next } = res; const [x, y] = next.pair;
  const m = mats(W[x], W[y]); pair.style.setProperty('--arm', m.phone); pair.style.setProperty('--ard', m.desk); pair.classList.toggle('stack', m.stack);
  round.textContent = `${ROUND_NAMES[next.round]}, match ${next.match + 1} of ${next.of}`;
  pair.querySelectorAll('.card').forEach((c, side) => {
    const p = W[side ? y : x];
    c.querySelector('.mat').innerHTML = imgHTML(p, '(min-width: 900px) 460px, 92vw');
    c.querySelector('.pick').setAttribute('aria-label', `Keep ${p.title}`);
    c.querySelector('.t').textContent = p.title;
    c.querySelector('.by').innerHTML = `${esc(p.artist)}, ${esc(p.date)}. <a href="${p.link}">AIC</a>`;
    c.style.transition = 'none'; c.classList.remove('won', 'lost'); void c.offsetWidth; c.style.transition = '';
  });
  dots.forEach((d, i) => d.classList.toggle('on', i < picks.length));
  undo.disabled = picks.length === 0;
  // Warm the next two possible pairs.
  const r2 = resolve(picks + 'a'); if (r2.next) preload(r2.next.pair);
}

function render() {
  const res = resolve(picks);
  if (res.champion === null) { $('duel').hidden = false; $('result').hidden = true; showMatch(res); return; }
  $('duel').hidden = true; $('result').hidden = false; showResult(res);
}

async function pick(side) {
  if (busy || picks.length >= PICKS) return; busy = true;
  const cards = pair.querySelectorAll('.card');
  cards[side].classList.add('won'); cards[1 - side].classList.add('lost');
  if (!reduce) await new Promise((r) => setTimeout(r, 260));
  picks += side ? 'b' : 'a';
  if (picks.length === PICKS) { history.replaceState(null, '', `#r=${picks}`); }
  render(); busy = false;
  // Pairs change shape (stacked or side by side), so keep the new match in view.
  if (picks.length < PICKS) { const r = $('duel').getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * 0.5) $('duel').scrollIntoView({ block: 'start', behavior: 'auto' }); }
  if (picks.length === PICKS) $('result').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}
pair.addEventListener('click', (e) => { const b = e.target.closest('.pick'); if (b) pick(+b.dataset.side); });
undo.addEventListener('click', () => { if (picks.length && !busy) { picks = picks.slice(0, -1); render(); } });
addEventListener('keydown', (e) => { if ($('duel').hidden || e.target.closest('input,textarea')) return; if (e.key === 'ArrowLeft') pick(0); if (e.key === 'ArrowRight') pick(1); });

// ---------- share image (1200x675, drawn on a canvas from same-origin images) ----------
const loadImg = (s) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = s; });
function fit(iw, ih, bw, bh) { const k = Math.min(bw / iw, bh / ih); return [iw * k, ih * k]; }
function framed(ctx, im, x, y, bw, bh, pad, border) {
  const [w, h] = fit(im.naturalWidth, im.naturalHeight, bw - 2 * (pad + border), bh - 2 * (pad + border));
  const fw = w + 2 * (pad + border), fh = h + 2 * (pad + border), fx = x + (bw - fw) / 2, fy = y + (bh - fh) / 2;
  ctx.fillStyle = '#c9a46a'; ctx.fillRect(fx, fy, fw, fh);
  ctx.fillStyle = '#f3e7d6'; ctx.fillRect(fx + border, fy + border, fw - 2 * border, fh - 2 * border);
  ctx.drawImage(im, fx + border + pad, fy + border + pad, w, h);
}
function wrap(ctx, text, maxW, maxLines) {
  const words = text.split(' '), lines = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  lines.push(line);
  if (lines.length > maxLines) { const kept = lines.slice(0, maxLines); let last = kept[maxLines - 1]; while (ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1); kept[maxLines - 1] = last.trim() + '…'; return kept; }
  return lines;
}
export async function drawCard(res) {
  await Promise.all([document.fonts.load('600 40px "Bodoni Moda"'), document.fonts.load('400 20px Jost'), document.fonts.load('600 20px Jost')]);
  const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 675; const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(600, -60, 40, 600, -60, 760); g.addColorStop(0, '#3a2a20'); g.addColorStop(1, '#1a1411');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1200, 675);
  const champ = W[res.champion], beat = path(res).map((i) => W[i]);
  const [ci, ...bi] = await Promise.all([loadImg(src(champ, 843)), ...beat.map((p) => loadImg(src(p, 420)))]);
  framed(ctx, ci, 40, 40, 520, 595, 12, 7);
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#c9a46a'; ctx.font = '600 22px Jost'; ctx.fillText('My painting bracket champion', 610, 92);
  ctx.fillStyle = '#f3e7d6'; ctx.font = '600 46px "Bodoni Moda"';
  const tl = wrap(ctx, champ.title, 550, 3); tl.forEach((l, i) => ctx.fillText(l, 610, 150 + i * 52));
  let y = 150 + (tl.length - 1) * 52 + 42;
  ctx.fillStyle = '#b9a794'; ctx.font = '400 24px Jost'; wrap(ctx, `${champ.artist}, ${champ.date}`, 550, 2).forEach((l, i) => ctx.fillText(l, 610, y + i * 30));
  ctx.fillStyle = '#c9a46a'; ctx.font = '600 20px Jost'; ctx.fillText('Beat on the way, round by round', 610, 432);
  bi.forEach((im, i) => {
    const x = 610 + i * 136; framed(ctx, im, x, 448, 124, 124, 5, 3);
    ctx.fillStyle = '#b9a794'; ctx.font = '400 15px Jost'; wrap(ctx, beat[i].title, 124, 2).forEach((l, j) => ctx.fillText(l, x, 594 + j * 18));
  });
  ctx.fillStyle = '#8f7f6e'; ctx.font = '400 16px Jost'; ctx.fillText('beautyexhibit.com  ·  Images: Art Institute of Chicago, CC0', 610, 650);
  return cv;
}

let cardBlob = null;
async function showResult(res) {
  const c = W[res.champion];
  $('champ-mat').innerHTML = imgHTML(c, '(min-width: 900px) 480px, 90vw');
  $('champ-t').textContent = c.title;
  $('champ-by').innerHTML = `${esc(c.artist)}, ${esc(c.date)}. <a href="${c.link}">See it at the Art Institute of Chicago</a>`;
  $('from').hidden = !fromLink;
  $('path').innerHTML = res.rounds.map((r, ri) => `<li><span class="rn">${ROUND_NAMES[ri]}</span>${r.pairs.map(([x, y], m) => { const w = r.winners[m]; return `<span class="m"><span class="${w === x ? 'k' : 'o'}">${esc(W[x].title)}</span> <span class="v">or</span> <span class="${w === y ? 'k' : 'o'}">${esc(W[y].title)}</span></span>`; }).join('')}</li>`).join('');
  $('note').textContent = '';
  const cv = await drawCard(res);
  cardBlob = await new Promise((r) => cv.toBlob(r, 'image/png'));
  const im = $('card'); im.src = URL.createObjectURL(cardBlob);
  im.alt = `Share picture: ${c.title} by ${c.artist} in a gold frame as your champion, with the four paintings it beat: ${path(res).map((i) => W[i].title).join(', ')}.`;
  document.body.dataset.result = picks;
}
const link = () => `${location.origin}${location.pathname}#r=${picks}`;
$('save').addEventListener('click', () => { if (!cardBlob) return; const a = document.createElement('a'); a.href = URL.createObjectURL(cardBlob); a.download = 'my-painting-bracket.png'; document.body.append(a); a.click(); a.remove(); $('note').textContent = 'Saved as my-painting-bracket.png.'; });
$('copy').addEventListener('click', async () => {
  const u = link();
  try { await navigator.clipboard.writeText(u); $('note').textContent = 'Link copied. It opens this exact bracket.'; }
  catch { $('note').textContent = u; }
});
$('again').addEventListener('click', () => { picks = ''; fromLink = false; history.replaceState(null, '', location.pathname); render(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

// ---------- start: a valid #r= link restores that bracket; anything else starts fresh ----------
const h = location.hash;
const restored = parseHash(h);
if (restored) { picks = restored; fromLink = true; }
else if (h.startsWith('#r=')) history.replaceState(null, '', location.pathname);
render();
if (restored) requestAnimationFrame(() => $('result').scrollIntoView({ block: 'start' }));
addEventListener('hashchange', () => { const r = parseHash(location.hash); if (r) { picks = r; fromLink = true; render(); } });
