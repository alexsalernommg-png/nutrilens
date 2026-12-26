// Scadenza dalla foto: riconosce il testo sul telefono (Tesseract, gratuito) e ne ricava la data.
// Alla prima foto scarica il lettore, poi resta nella memoria del browser.
const EXPIRY = (() => {
  const MON = [['gen', 'jan', 'janv'], ['feb', 'fev'], ['mar', 'mrz'], ['apr', 'avr'], ['mag', 'may', 'mai'], ['giu', 'jun', 'juin'], ['lug', 'jul', 'juil'], ['ago', 'aug', 'aou'], ['set', 'sep'], ['ott', 'oct', 'okt'], ['nov'], ['dic', 'dec', 'dez']];
  const KEY = /scad|consum|entro|prefer|best|before|\bexp|\bbbe?\b|t\.?m\.?c|use by|mindest/i, MADE = /prod(?:otto|uz|\.)|conf(?:ez|\.)|packed|\bmfg|\bpkd/i;
  // Lettere che il lettore scambia per cifre, solo dentro parole fatte quasi tutte di cifre.
  const fix = (t) => t.replace(/[0-9OoQDIl|SsBZ./,:\-]{4,}/g, (w) => ((w.match(/\d/g) || []).length >= w.replace(/[^0-9a-z|]/gi, '').length / 2 ? w.replace(/[OoQD]/g, '0').replace(/[Il|]/g, '1').replace(/[Ss]/g, '5').replace(/B/g, '8').replace(/Z/g, '2') : w));
  // Tutte le date plausibili, dalla più probabile. Quella di produzione è più vecchia o segnalata come tale.
  function dates(text, today) {
    const t = fix(String(text)), out = [], y0 = +today.slice(0, 4);
    const add = (y, m, d, i, sure) => {
      y = +y; m = +m; d = +d; if (y < 100) y += 2000;
      if (m < 1 || m > 12 || y < y0 - 1 || y > y0 + 8) return;
      const last = new Date(y, m, 0).getDate(); if (!d) d = last; if (d < 1 || d > last) return;
      const v = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, near = t.slice(Math.max(0, i - 45), i);
      const kp = near.search(KEY), mp = near.search(MADE);
      const score = sure + (v >= today ? 4 : 0) + (kp >= 0 ? 3 : 0) - (mp > kp ? 5 : 0), old = out.find((x) => x.v === v);
      if (old) old.score = Math.max(old.score, score) + 1; else out.push({ v, score });
    };
    const each = (re, fn) => { for (const m of t.matchAll(re)) fn(m, m.index); };
    each(/(?<!\d)(\d{1,2}) ?[./,:\- ] ?(\d{1,2}) ?[./,:\- ] ?(20\d\d|\d\d)(?![\d%])/g, (m, i) => add(m[3], m[2], m[1], i, 3));
    each(/(?<!\d)(20\d\d) ?[./\-] ?(\d\d) ?[./\-] ?(\d\d)(?!\d)/g, (m, i) => add(m[1], m[2], m[3], i, 3));
    each(new RegExp(`(?<!\\d)(?:(\\d{1,2})[ ./\\-]*)?(?<![A-Za-z])((?:${MON.flat().join('|')})[a-z]{0,7})[ ./\\-]*(20\\d\\d|\\d\\d)(?!\\d)`, 'gi'), (m, i) => { const w = m[2].toLowerCase(), k = MON.findIndex((l) => l.some((x) => w.startsWith(x))); if (k >= 0) add(m[3], k + 1, m[1] || 0, i, m[1] ? 3 : 2); });
    each(/(?<![\d./\-])(\d\d) ?[./\-] ?(20\d\d)(?!\d)/g, (m, i) => add(m[2], m[1], 0, i, 2));
    each(/(?<!\d)([0-3]\d)([01]\d)(20\d\d)(?!\d)/g, (m, i) => add(m[3], m[2], m[1], i, 1));
    return out.sort((a, b) => b.score - a.score || (a.v < b.v ? 1 : -1)).map((x) => x.v);
  }

  let lib = null, worker = null;
  const load = () => lib ||= new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'; e.onload = ok; e.onerror = () => { lib = null; e.remove(); no(new Error('rete')); }; document.head.append(e); });
  const limit = (p, ms) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error('rete')), ms); })]).finally(() => clearTimeout(t)); };
  const engine = () => worker ||= (async () => { await load(); const w = await Tesseract.createWorker('eng'); await w.setParameters({ tessedit_pageseg_mode: '11' }); return w; })().catch((e) => { worker = null; throw e; });

  // Ritaglio, ingrandimento, grigi con contrasto pieno; "soft" unisce i puntini delle stampe a getto.
  function shot(im, [x, y, w, h], width, soft, turn) {
    const W = im.naturalWidth, H = im.naturalHeight, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
    const cw = width, ch = Math.round(width * (h * H) / (w * W));
    c.width = turn ? ch : cw; c.height = turn ? cw : ch;
    if (turn) { g.translate(c.width / 2, c.height / 2); g.rotate(turn * Math.PI / 2); g.translate(-cw / 2, -ch / 2); }
    g.imageSmoothingQuality = 'high'; g.drawImage(im, x * W, y * H, w * W, h * H, 0, 0, cw, ch);
    if (soft) { const s = document.createElement('canvas'), k = soft; s.width = Math.round(c.width / k); s.height = Math.round(c.height / k); const sg = s.getContext('2d'); sg.imageSmoothingQuality = 'high'; sg.drawImage(c, 0, 0, s.width, s.height); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(s, 0, 0, c.width, c.height); }
    const d = g.getImageData(0, 0, c.width, c.height), p = d.data, hist = new Uint32Array(256);
    for (let i = 0; i < p.length; i += 4) { const v = (p[i] * 77 + p[i + 1] * 150 + p[i + 2] * 29) >> 8; p[i] = v; hist[v]++; }
    const n = p.length / 4; let lo = 0, hi = 255, a = 0; while ((a += hist[lo]) < n * .01) lo++; a = 0; while ((a += hist[hi]) < n * .01) hi--;
    const k = 255 / Math.max(20, hi - lo);
    for (let i = 0; i < p.length; i += 4) p[i] = p[i + 1] = p[i + 2] = Math.max(0, Math.min(255, (p[i] - lo) * k));
    g.putImageData(d, 0, 0); return c;
  }
  const MID = [.1, .25, .8, .5], ALL = [0, 0, 1, 1];
  const PASS = [[MID, 1400, 0, 0], [ALL, 1700, 0, 0], [MID, 1400, 4, 0], [MID, 1000, 5, 0], [ALL, 1700, 3, 0], [ALL, 1500, 0, 1], [ALL, 1500, 0, -1]];
  async function read(file, today, step, alive) {
    const u = URL.createObjectURL(file), im = new Image();
    try {
      im.src = u; await im.decode(); step('Preparo il lettore…'); const w = await limit(engine(), 60000);
      let all = '';
      for (let i = 0; i < PASS.length && alive(); i++) {
        step(`Leggo la data, tentativo ${i + 1} di ${PASS.length}…`);
        const c = shot(im, ...PASS[i]), r = await limit(w.recognize(c), 30000); c.width = c.height = 0;
        all += '\n\n' + (r.data.text || ''); const l = dates(all, today);
        if (l.some((x) => x >= today)) return l;
      }
      return dates(all, today);
    } finally { URL.revokeObjectURL(u); }
  }
  return { dates, read };
})();
if (typeof module !== 'undefined') module.exports = EXPIRY;
