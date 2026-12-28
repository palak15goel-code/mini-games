# Memory Match
## Run locally
Needs Python. In the project's top folder run `python -m http.server 8000` (Mac: `python3`),
then open http://localhost:8000/games/memory-match/
Opening index.html by double-click will not work, because browsers block JavaScript modules from files.

## Test the rules
`node --test tests/memory-match.test.mjs` (needs Node.js)

## Rules
Easy 4×3, 60 s. Medium 4×4, 90 s. Hard 6×4 (4×6 on upright phones), 150 s. The clock starts on the first flip.
Score: 100 per pair; a win adds 10 per second left and 20 per move under 3 × pairs. Medium ×1.5, Hard ×2.
Best scores (wins only) are saved in this browser.

## Embed
`<iframe src="/games/memory-match/" title="Memory Match" width="100%" height="700"></iframe>`
Needs the `shared/services` folder.
