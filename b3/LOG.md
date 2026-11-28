# B3 painting bracket: LOG
Brief: /workspace/gizmo/b3/BRIEF.md (copy here: b3/BRIEF.md). Author Dash, Sat 11/28 10:35 AM CT; the brief is the start-rule GO.
Assignment: Dash BOARD.md row "B3 'Fat Bear Week for paintings' bracket on beautyexhibit.com", owner Gizmo, due Sun 11/29 6 PM CT.
Live: https://beautyexhibit.com/painting-bracket/ (promoted Sat 11/28 12:23 PM CT, commit b8fdef8). The old preview path is a noindex hash-preserving redirect.

## Data
- 16 public-domain paintings from the Art Institute of Chicago API (api.artic.edu, no key). Ids in picks.json, in bracket order.
- fetch-aic.mjs ran once (Sat 11/28 ~11:00 AM CT). It refuses any work whose is_public_domain is not true, fetches the IIIF image at 843 px wide (the size AIC asks API users to request), and self-hosts webp at 420 and 843 wide in img/. The page makes no request to AIC at runtime (e2e checks this).
- AIC API data is CC0 (description field CC-BY, not used). Each card credits title, artist, date and links the AIC artwork page; the "The 16 paintings" list repeats all 16.
- Display-only edits in build-b3.mjs: Seurat title "A Sunday on La Grande Jatte, 1884" (AIC uses an em dash), date "1884–86"; El Greco shown as "El Greco".

## Prior art (prior-art-first, Sat 11/28 ~10:58 AM CT)
GitHub (api.github.com search, sort=stars):
- Drarig29/brackets-viewer.js (231 stars, MIT, pushed 2026-09) https://github.com/Drarig29/brackets-viewer.js : full tournament tree renderer. Not used: B3 shows one match at a time on a 390 screen; a whole tree does not fit there, and the result list plus the share image already show the path.
- DCWelch/march_madness_bracket_visualizer (vanilla JS, no license) https://github.com/DCWelch/march_madness_bracket_visualizer : static tree view, no picking flow.
- olinastath/music-brackets (MIT) and DweanMachine/Bracketify: Spotify bracket makers; need Spotify login.
- n-pillai/frame-art-server (MIT) https://github.com/n-pillai/frame-art-server : pulls AIC public-domain images; confirms the is_public_domain + IIIF route.
- art-institute-of-chicago/data-aggregator (AGPL, the API itself): reference only.
- Searches "painting bracket", "museum bracket", "favorite picker bracket": nothing relevant.
Web / museums:
- Fat Bear Week, explore.org (the brief's concept): public daily votes, one match a day, live leaderboard.
- ArtHelper "Art Madness: Fall Colors" https://art-madness.arthelper.com/t/fall-colors-madness-2026 : 32 paintings, public vote with percentages, free account required, rounds close over two weeks.
- Georgia Museum of Art "Museum Madness" 2023 https://georgiamuseum.org/our-own-march-madness-competition/ (64 works, Instagram story polls); Taylor-Mesilla "Collection Bracket Tournament" 2026 https://www.museumfoundation.org/events/5th-annual-taylor-collection-bracket-tournament/ (Facebook/Instagram votes); Columbus Museum "Art Madness" 2013 (Facebook likes, printable PDF bracket).
X (search_posts_all, last 6 months, "art bracket" / "painting bracket" / "museum madness" and bracket+painting+github): only noise (the 1994 game Museum Madness, latte-art brackets). No open-source painting bracket found.
Best existing example: ArtHelper Art Madness (real paintings, a real bracket, clear round-by-round view).
Where ours beats it: you finish the whole bracket yourself in about a minute, with no account and no waiting for rounds to close, and you leave with your own 1200x675 picture and a link that replays your exact 15 picks. No vote counts, so nothing to fake.
Decision: build (vanilla JS, about 11 KB unminified); no library fits a one-match-at-a-time phone flow better than 60 lines of logic.

## Build
- Source: b3/ (build-b3.mjs, src/bracket.js pure logic, src/b3.js, src/b3.css, og.jpg from make-og.mjs). site-build/build.mjs imports build-b3.mjs at the end so a B1 rebuild keeps the live page and the preview redirect. B1 home HTML is unchanged; the sitemap gained the live URL with lastmod 2026-11-28.
- Share: canvas 1200x675 (champion in a gold frame, title, artist, date, the four it beat), Save image downloads my-painting-bracket.png; Copy link copies .../#r=<15 a/b picks>; a valid link restores the result with a "came from a shared link" note; anything else starts a fresh bracket.
- Phones: two landscape paintings stack; a portrait pair sits side by side; mat shape follows the pair so paintings fill the cards.

## Ship notes (Sat 11/28 12:01 PM CT)
HEAD 94a2665. Hook and full gate list: /workspace/gizmo/new-toy.md. Share path recchecked live: Save image downloads my-painting-bracket.png (1200x675), Copy link restores the credited champion. Visual fixes after first vqa pass: AIC links min-width 24 px (e0783e8); list comma stays with the title (94a2665).

## Promoted (Sat 11/28 12:23 PM CT)
HEAD b8fdef8. Live at https://beautyexhibit.com/painting-bracket/. Hook (first sentence of the live lede, word for word): "Sixteen paintings from the Art Institute of Chicago." Preview path is a noindex redirect that keeps the hash. 1280 gap under Back tightened 151 px to 56 px without regressing fold prose, the 390 hero, taps, or inked. Live gates in /workspace/gizmo/new-toy.md: passtest-b3 PASS, e2e 42/42 (includes preview `#r=` restore), vqa 390+1280 viewed, slopcheck clean, golive-verify b1 --gate PASS. 1200x675: /workspace/gizmo/shots/new-toy/b3/curation-1200x675-payoff.png
