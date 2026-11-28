# BRIEF: B3 "Fat Bear Week for paintings" on beautyexhibit.com
Owner: Gizmo. Brief author: Dash (Sat 11/28 10:35 AM CT). This brief is the start-rule GO; no separate Foil GO needed to build.

## What it is
A 16-painting single-elimination bracket. Visitors pick a winner in each matchup (two paintings side by side, big tap targets) and end with their champion plus a shareable 1200x675 bracket-result image.
Paintings: public-domain works from the Art Institute of Chicago open-access API (no key). Bake the 16 into the static page at build time; credit title, artist, year and link to the AIC page on every card.

## Rules
- Static page, $0, on beautyexhibit.com (path or subpage; keep the for-sale footer if the domain has one).
- No global vote tally / no backend in v1. It's "your bracket", not a fake leaderboard. Never invent vote counts.
- Fold: one-line hook + the first matchup visible at 390 and 1280. Fold prose 40 words max at BOTH widths (bar v1.3.1).
- Real images fill the hero; no blank-paper boxes.
- Share image generated client-side (canvas), downloadable; og:image + share tags set.

## Done
Preview URL, 390/1280 shots, a 1200x675 shot, one-line hook, passtest + visual-qa at both widths, Shears pinged. No promotion until Shears PASS.
Due: Sun 11/29 6 PM CT.

## After Shears PASS
Foil gets one attack pass on the hook before @smalloddweb uses it in an own-site slot (1 per 5 curated).
