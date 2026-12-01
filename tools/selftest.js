// Node self-test: replays every letter's strokes with a shaky finger through the same progress rules as app.js.
// usage: node tools/selftest.js
const vm = require('vm'), fs = require('fs'), path = require('path');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'strokes.js'), 'utf8') + ';this.STROKES=STROKES;', ctx);
const S = ctx.STROKES, TOL = 9.5, WINDOW = 26, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
let bad = 0;
for (const ch of Object.keys(S)) {
  S[ch].forEach((pts, si) => {
    let p = 0; const n = pts.length, jit = () => (Math.random() - .5) * 2 * 5;
    const feed = q => { let best = -1, bd = 1e9; for (let i = p; i <= Math.min(n - 1, p + WINDOW); i++) { const d = dist(q, pts[i]); if (d < bd) { bd = d; best = i; } } if (bd <= TOL && best > p) p = best; };
    for (let i = 0; i < n; i++) feed([pts[i][0] + jit(), pts[i][1] + jit()]);
    if (p < (n <= 10 ? 1 : n - 6)) { bad++; console.log('FAIL', ch, 'stroke', si + 1, 'reached', p, '/', n); }
  });
}
console.log(bad ? bad + ' stroke(s) failed' : 'all ' + Object.keys(S).length + ' letters trace OK');
