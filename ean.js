// Lettore di codici a barre EAN-13, EAN-8 e UPC-A scritto per questa app: nessuna libreria esterna.
const EAN = (() => {
  const L = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112'].map((s) => [...s].map(Number));
  const G = L.map((a) => [...a].reverse());
  const PAR = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
  const valid = (code) => {
    if (!/^(\d{8}|\d{12,13})$/.test(code)) return false;
    const d = [...code].reverse().map(Number);
    return d.reduce((s, x, i) => s + (i % 2 ? 3 * x : x), 0) % 10 === 0;
  };
  const digit = (r, i, both) => {
    const w = r[i] + r[i + 1] + r[i + 2] + r[i + 3];
    let best = 9, val = -1, set = 'L';
    for (let d = 0; d < 10; d++) for (const [name, T] of both ? [['L', L], ['G', G]] : [['L', L]]) {
      let e = 0;
      for (let k = 0; k < 4; k++) e += Math.abs(r[i + k] * 7 / w - T[d][k]);
      if (e < best) { best = e; val = d; set = name; }
    }
    return best < 1.7 ? { val, set } : null;
  };
  // runs: larghezze alternate; quelle di indice pari sono barre nere
  const decode = (r) => {
    for (let i = 0; i + 43 <= r.length; i += 2) {
      for (const [half, n, mods] of [[6, 59, 95], [4, 43, 67]]) {
        if (i + n > r.length) continue;
        let W = 0; for (let k = 0; k < n; k++) W += r[i + k];
        const m = W / mods, near = (k) => Math.abs(r[i + k] / m - 1) < 0.75;
        const mid = 3 + half * 4;
        if (![0, 1, 2, mid, mid + 1, mid + 2, mid + 3, mid + 4, n - 3, n - 2, n - 1].every(near)) continue;
        // margine chiaro ai lati, per non leggere un pezzo di un codice più lungo
        if ((i > 0 && r[i - 1] < 3 * m) || (i + n < r.length && r[i + n] < 3 * m)) continue;
        let s = '', par = '', ok = true;
        for (let k = 0; k < half && ok; k++) { const d = digit(r, i + 3 + k * 4, half === 6); if (!d) ok = false; else { s += d.val; par += d.set; } }
        for (let k = 0; k < half && ok; k++) { const d = digit(r, i + mid + 5 + k * 4, false); if (!d) ok = false; else s += d.val; }
        if (!ok) continue;
        if (half === 6) { const f = PAR.indexOf(par); if (f < 0) continue; s = f + s; }
        if (valid(s)) return s;
      }
    }
    return null;
  };
  const line = (v) => {
    const n = v.length, w = Math.max(12, n >> 4), sum = new Float64Array(n + 1);
    for (let i = 0; i < n; i++) sum[i + 1] = sum[i] + v[i];
    let min = 255, max = 0; for (let i = 0; i < n; i++) { if (v[i] < min) min = v[i]; if (v[i] > max) max = v[i]; }
    if (max - min < 30) return null;
    const runs = []; let cur = 0, len = 0;
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - w), b = Math.min(n, i + w + 1);
      const black = v[i] < (sum[b] - sum[a]) / (b - a) - 4 ? 1 : 0;
      if (black === cur) len++; else { runs.push(len); cur = black; len = 1; }
    }
    runs.push(len);
    const r = runs.slice(1); // la prima è sempre chiara
    const back = [...runs].reverse(); if (runs.length % 2 === 0) back.unshift(0);
    return decode(r) || decode(back.slice(1));
  };
  // Prova linee orizzontali, inclinate e verticali.
  const scan = (data, W, H) => {
    const g = (x, y) => { const i = (y * W + x) << 2; return (data[i] * 3 + data[i + 1] * 6 + data[i + 2]) / 10; };
    for (const vert of [false, true]) {
      const A = vert ? H : W, B = vert ? W : H;
      for (const tilt of [0, 0.12, -0.12, 0.27, -0.27]) for (let k = 0; k < 17; k++) {
        const off = B * (0.5 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.05);
        const v = new Float32Array(A);
        for (let x = 0; x < A; x++) {
          let s = 0;
          for (let o = -1; o <= 1; o++) { const y = Math.min(B - 1, Math.max(0, Math.round(off + (x - A / 2) * tilt + o))); s += vert ? g(y, x) : g(x, y); }
          v[x] = s / 3;
        }
        const c = line(v); if (c) return c;
      }
    }
    return null;
  };
  return { scan, valid };
})();
if (typeof module !== 'undefined') module.exports = { EAN };
