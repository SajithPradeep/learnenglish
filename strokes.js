// Stroke geometry for A-Z and a-z, drawn in a 100x100 box on "handwriting paper":
//   top line y=18, mid (x-height) line y=42, baseline y=72, descender y=94.
// Every stroke is an array of [x,y] points ~1 unit apart, in the order and direction a child should write it.
const STROKES = (() => {
  const T = 18, M = 45, B = 72, X = 42;
  const L = (x0, y0, x1, y1) => {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    return Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
  };
  // Elliptical arc. Angles in degrees, 0 = right, 90 = up; increasing angle = counter-clockwise on screen.
  const A = (cx, cy, rx, ry, a0, a1) => {
    const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * Math.PI / 180 * (rx + ry) / 2));
    return Array.from({ length: n + 1 }, (_, i) => {
      const t = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
      return [cx + rx * Math.cos(t), cy - ry * Math.sin(t)];
    });
  };
  const J = (...parts) => parts.flat().reduce((o, p) => {
    const q = o[o.length - 1];
    if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.3) o.push(p);
    return o;
  }, []);
  const dot = (x, y) => L(x, y, x, y + 3.5);

  const U = {
    A: [J(L(30, B, 50, T), L(50, T, 70, B)), L(37, 56, 63, 56)],   // up from bottom-left, down to bottom-right, then the bar
    B: [L(32, T, 32, B),
        J(L(32, T, 48, T), A(48, 31.5, 17, 13.5, 90, -90), L(48, M, 32, M)),
        J(L(32, M, 50, M), A(50, 58.5, 19, 13.5, 90, -90), L(50, B, 32, B))],
    C: [A(52, M, 22, 27, 40, 320)],
    D: [L(32, T, 32, B), J(L(32, T, 46, T), A(46, M, 26, 27, 90, -90), L(46, B, 32, B))],
    E: [L(32, T, 32, B), L(32, T, 68, T), L(32, M, 62, M), L(32, B, 68, B)],
    F: [L(32, T, 32, B), L(32, T, 68, T), L(32, M, 62, M)],
    G: [J(A(52, M, 22, 27, 40, 360), L(74, M, 54, M))],
    H: [L(32, T, 32, B), L(68, T, 68, B), L(32, M, 68, M)],
    I: [L(50, T, 50, B), L(40, T, 60, T), L(40, B, 60, B)],
    J: [J(L(56, T, 56, 56), A(44, 56, 12, 16, 0, -180))],
    K: [L(32, T, 32, B), L(68, T, 32, 48), L(46, 44, 70, B)],
    L: [L(32, T, 32, B), L(32, B, 68, B)],
    M: [L(28, T, 28, B), L(28, T, 50, 56), L(50, 56, 72, T), L(72, T, 72, B)],
    N: [L(30, T, 30, B), L(30, T, 70, B), L(70, B, 70, T)],
    O: [A(50, M, 22, 27, 90, 450)],
    P: [L(32, T, 32, B), J(L(32, T, 48, T), A(48, 32.5, 20, 14.5, 90, -90), L(48, 47, 32, 47))],
    Q: [A(50, M, 22, 27, 90, 450), L(54, 60, 72, 80)],
    R: [L(32, T, 32, B), J(L(32, T, 48, T), A(48, 32.5, 20, 14.5, 90, -90), L(48, 47, 32, 47)), L(46, 47, 70, B)],
    S: [J(A(50, 31.5, 18, 13.5, 40, 270), A(50, 58.5, 20, 13.5, 90, -140))],
    T: [L(30, T, 70, T), L(50, T, 50, B)],
    U: [J(L(32, T, 32, 52), A(50, 52, 18, 20, 180, 360), L(68, 52, 68, T))],
    V: [L(30, T, 50, B), L(50, B, 70, T)],
    W: [J(L(24, T, 37, B), L(37, B, 50, 36), L(50, 36, 63, B), L(63, B, 76, T))],
    X: [L(30, T, 70, B), L(70, T, 30, B)],
    Y: [J(L(30, T, 50, M), L(50, M, 50, B)), L(70, T, 50, M)],
    Z: [J(L(30, T, 70, T), L(70, T, 30, B), L(30, B, 70, B))],
  };

  const bowl = (cx, cy, r) => A(cx, cy, r, r, 150, -210);
  const lo = {
    a: [A(48, 57, 15, 15, 40, 400), L(63, X, 63, B)],
    b: [L(34, T, 34, B), bowl(49, 57, 15)],
    c: [A(52, 57, 15, 15, 45, 315)],
    d: [A(46, 57, 15, 15, 40, 400), L(61, T, 61, B)],
    e: [J(L(34, 57, 64, 57), A(49, 57, 15, 15, 0, 320))],
    f: [J(A(56, 30, 10, 12, 30, 180), L(46, 30, 46, B)), L(36, X, 62, X)],
    g: [A(48, 57, 15, 15, 40, 400), J(L(63, X, 63, 86), A(48, 86, 15, 8, 0, -180))],
    h: [L(34, T, 34, B), J(A(48, 56, 14, 14, 180, 0), L(62, 56, 62, B))],
    i: [L(50, X, 50, B), dot(50, 27)],
    j: [J(L(50, X, 50, 86), A(36, 86, 14, 8, 0, -180)), dot(50, 27)],
    k: [L(34, T, 34, B), L(64, X, 35, 58), L(46, 52, 66, B)],
    l: [L(50, T, 50, B)],
    m: [L(30, X, 30, B), J(A(41, 53, 11, 11, 180, 0), L(52, 53, 52, B)), J(A(63, 53, 11, 11, 180, 0), L(74, 53, 74, B))],
    n: [L(34, X, 34, B), J(A(48, 56, 14, 14, 180, 0), L(62, 56, 62, B))],
    o: [A(50, 57, 16, 15, 90, 450)],
    p: [L(34, X, 34, 94), bowl(49, 57, 15)],
    q: [A(48, 57, 15, 15, 40, 400), L(63, X, 63, 94)],
    r: [L(34, X, 34, B), A(46, 54, 12, 12, 180, 45)],
    s: [J(A(50, 49.5, 12, 7.5, 40, 270), A(50, 64.5, 14, 7.5, 90, -140))],
    t: [J(L(46, 28, 46, 64), A(54, 64, 8, 8, 180, 270)), L(36, X, 62, X)],
    u: [J(L(34, X, 34, 58), A(48, 58, 14, 14, 180, 360)), L(62, X, 62, B)],
    v: [J(L(32, X, 50, B), L(50, B, 68, X))],
    w: [J(L(26, X, 38, B), L(38, B, 50, 48), L(50, 48, 62, B), L(62, B, 74, X))],
    x: [L(34, X, 66, B), L(66, X, 34, B)],
    y: [L(34, X, 50, 68), L(66, X, 42, 94)],
    z: [J(L(34, X, 66, X), L(66, X, 34, B), L(34, B, 66, B))],
  };

  // Resample each stroke to evenly spaced points (1 unit apart) so tracing progress is uniform.
  const resample = pts => {
    const d = [0];
    for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = d[d.length - 1], n = Math.max(3, Math.round(total)), out = [];
    let j = 0;
    for (let k = 0; k <= n; k++) {
      const t = total * k / n;
      while (j < d.length - 2 && d[j + 1] < t) j++;
      const f = (t - d[j]) / ((d[j + 1] - d[j]) || 1);
      out.push([+(pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f).toFixed(1), +(pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f).toFixed(1)]);
    }
    return out;
  };
  const all = {};
  for (const k in U) all[k] = U[k].map(resample);
  for (const k in lo) all[k] = lo[k].map(resample);
  return all;
})();
