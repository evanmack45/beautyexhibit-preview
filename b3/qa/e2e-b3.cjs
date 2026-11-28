// e2e for the B3 painting bracket. Usage: node e2e-b3.cjs [base]  (default https://beautyexhibit.com/painting-bracket/)
// Plays three full brackets (all lefts = the odd one, all rights, a mixed one), checks each champion against the pure logic,
// the share image, Save image download, Copy link, link restore, malformed hashes, Back, keys, credits, meta and isolation.
const { chromium } = require('/workspace/repos/ych-footer-ai-credit/node_modules/playwright');
const base = (process.argv[2] || 'https://beautyexhibit.com/painting-bracket/').replace(/[#?].*$/, '');
const origin = new URL(base).origin;
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS ', m); } else { fail++; console.log('FAIL ', m); } };
(async () => {
  const logic = await import(base.startsWith('http://localhost') ? `${base}bracket.js` : '/workspace/sites/beautyexhibit.com/b3/src/bracket.js').catch(() => import('/workspace/sites/beautyexhibit.com/b3/src/bracket.js'));
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
  const errs = [], foreign = [];
  c.on('request', (r) => { const u = new URL(r.url()); if (!['data:', 'blob:'].includes(u.protocol) && u.origin !== origin) foreign.push(r.url()); });
  const page = async (url) => { const p = await c.newPage(); p.on('pageerror', (e) => errs.push(e.message)); await p.goto(url, { waitUntil: 'networkidle' }); return p; };
  const W = JSON.parse(await (await page(base)).evaluate(() => document.getElementById('works').textContent));
  ok(W.length === 16 && W.every((w) => /^https:\/\/www\.artic\.edu\/artworks\/\d+$/.test(w.link) && w.title && w.artist && w.date), '16 works, each with title, artist, date and an AIC link');

  for (const [name, picks] of [['all lefts (odd)', 'aaaaaaaaaaaaaaa'], ['all rights', 'bbbbbbbbbbbbbbb'], ['mixed', 'abbabaabbbaabab']]) {
    const p = await page(base + '?e2e=' + Date.now());
    for (let i = 0; i < 15; i++) {
      const r = logic.resolve(picks.slice(0, i)); const [x, y] = r.next.pair;
      const shown = await p.$$eval('.card .t', (e) => e.map((n) => n.textContent));
      if (shown[0] !== W[x].title || shown[1] !== W[y].title) { ok(false, `${name}: match ${i + 1} shows ${shown} not ${W[x].title} / ${W[y].title}`); }
      await p.click(`.pick[data-side="${picks[i] === 'a' ? 0 : 1}"]`); await p.waitForTimeout(300);
    }
    await p.waitForFunction(() => document.getElementById('card').naturalWidth === 1200, null, { timeout: 15000 });
    const exp = logic.resolve(picks), champ = W[exp.champion];
    const got = await p.evaluate(() => ({ t: document.getElementById('champ-t').textContent, hash: location.hash, w: document.getElementById('card').naturalWidth, h: document.getElementById('card').naturalHeight, alt: document.getElementById('card').alt, rounds: document.querySelectorAll('#path > li').length, from: !document.getElementById('from').hidden, link: document.querySelector('#champ-by a').href }));
    ok(got.t === champ.title, `${name}: champion is ${champ.title}`);
    ok(got.hash === '#r=' + picks, `${name}: address bar carries #r=${picks}`);
    ok(got.w === 1200 && got.h === 675 && got.alt.includes(champ.title) && logic.path(exp).every((i) => got.alt.includes(W[i].title)), `${name}: 1200x675 share image with an alt naming the champion and the four it beat`);
    ok(got.rounds === 4 && !got.from && got.link === champ.link, `${name}: 4 rounds listed, AIC link for the champion, no shared-link note`);
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#save')]);
    const fs = require('fs'); const fp = await dl.path(); const buf = fs.readFileSync(fp);
    ok(dl.suggestedFilename() === 'my-painting-bracket.png' && buf.slice(1, 4).toString() === 'PNG' && buf.readUInt32BE(16) === 1200 && buf.readUInt32BE(20) === 675, `${name}: Save image downloads a 1200x675 PNG`);
    await p.click('#copy'); await p.waitForTimeout(200);
    const clip = await p.evaluate(() => navigator.clipboard.readText()).catch(() => '');
    ok(clip === base + '#r=' + picks, `${name}: Copy link copies ${base}#r=${picks}`);
    const q = await page(clip || base + '#r=' + picks); await q.waitForFunction(() => document.body.dataset.result, null, { timeout: 15000 }).catch(() => {});
    const back = await q.evaluate(() => ({ t: document.getElementById('champ-t').textContent, from: !document.getElementById('from').hidden, duel: document.getElementById('duel').hidden }));
    ok(back.t === champ.title && back.from && back.duel, `${name}: the link opens the same result with the shared-link note`);
    await q.click('#again'); await q.waitForTimeout(200);
    ok(await q.evaluate(() => !document.getElementById('duel').hidden && location.hash === '' && document.getElementById('round').textContent === 'Round of 16, match 1 of 8'), `${name}: Play again starts a fresh bracket`);
    await p.close(); await q.close();
  }

  for (const h of ['#r=abc', '#r=aaaaaaaaaaaaaaaa', '#r=%3Cscript%3Ealert(1)%3C/script%3E', '#r=ccccccccccccccc', '#x']) {
    const p = await page(base + h);
    const s = await p.evaluate(() => ({ duel: !document.getElementById('duel').hidden, res: document.getElementById('result').hidden, round: document.getElementById('round').textContent, hash: location.hash }));
    ok(s.duel && s.res && s.round === 'Round of 16, match 1 of 8' && (h.startsWith('#r=') ? s.hash === '' : true), `malformed ${h}: fresh bracket, bad #r= cleared`);
    await p.close();
  }

  const p = await page(base);
  for (let i = 0; i < 3; i++) { await p.click('.pick[data-side="0"]'); await p.waitForTimeout(300); }
  await p.click('#undo'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => document.querySelectorAll('#dots li.on').length === 2 && document.getElementById('round').textContent === 'Round of 16, match 3 of 8'), 'Back undoes one pick');
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(350);
  ok(await p.evaluate(() => document.querySelectorAll('#dots li.on').length === 3), 'Arrow key picks');
  const meta = await p.evaluate(() => ({ robots: document.querySelector('meta[name=robots]')?.content, canon: document.querySelector('link[rel=canonical]')?.href, og: document.querySelector('meta[property="og:image"]')?.content, sale: [...document.querySelectorAll('.foot a')].some((a) => /afternic/.test(a.href)), all: document.querySelectorAll('#all li a').length }));
  ok((!meta.robots || !/noindex/.test(meta.robots)) && meta.canon === 'https://beautyexhibit.com/painting-bracket/' && meta.og === 'https://beautyexhibit.com/painting-bracket/og.jpg', 'live page is indexed, canonical and og:image point at /painting-bracket/');
  ok(meta.sale && meta.all === 16, 'for-sale footer and all 16 credits present');
  const ogr = await c.request.get(meta.og.replace('https://beautyexhibit.com', origin)); ok(ogr.ok() && /image\/jpeg/.test(ogr.headers()['content-type']), 'og:image resolves');
  const sm = await (await c.request.get(origin + '/sitemap.xml')).text(); ok(sm.includes('https://beautyexhibit.com/painting-bracket/') && /painting-bracket\/<\/loc><lastmod>/.test(sm) && !/painting-bracket-preview/.test(sm), 'sitemap lists /painting-bracket/ with lastmod and omits the preview');
  { const t = await (await c.request.get(origin + '/')).text(); const m = t.match(/<a [^>]*href="painting-bracket\/"[^>]*>([^<]*)<\/a>/g) || []; ok(m.length === 1 && />Pick a favorite painting</.test(m[0]) && /<footer[\s\S]*painting-bracket\/[\s\S]*This domain is for sale/.test(t), '/ links to the bracket once, in the footer, above the for-sale line'); }
  { const t = await (await c.request.get(origin + '/fashion-plates-by-decade/')).text(); ok(!/painting-bracket/.test(t), '/fashion-plates-by-decade/ does not link to the bracket'); }
    // Old preview #r= links must land on the live URL and restore the result.
  { const picks = 'abbabaabbbaabab'; const champ = W[logic.resolve(picks).champion];
    const p = await page(origin + '/painting-bracket-preview/#r=' + picks);
    await p.waitForFunction(() => /\/painting-bracket\/?$/.test(location.pathname) && !/preview/.test(location.pathname), null, { timeout: 10000 }).catch(() => {});
    await p.waitForFunction(() => document.body.dataset.result, null, { timeout: 15000 }).catch(() => {});
    const got = await p.evaluate(() => ({ path: location.pathname, hash: location.hash, t: document.getElementById('champ-t')?.textContent, from: document.getElementById('from') && !document.getElementById('from').hidden, robots: document.querySelector('meta[name=robots]')?.content }));
    ok(got.path.replace(/\/$/, '') === '/painting-bracket' && got.hash === '#r=' + picks && got.t === champ.title && got.from, 'preview #r= link redirects and restores the result ' + JSON.stringify(got));
    const prev = await (await c.request.get(origin + '/painting-bracket-preview/')).text();
    ok(/noindex/.test(prev) && /painting-bracket/.test(prev), 'preview document stays noindex and points at the live path');
    await p.close(); }
  ok(foreign.length === 0, `no runtime requests leave ${origin} ${foreign.slice(0, 3).join(' ')}`);
  ok(errs.length === 0, `no page errors ${errs.join(' | ')}`);
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
