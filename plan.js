// Legge un piano organizzato per «Giorno N», con pasti e alternative separate da «oppure».
// Colonna sinistra: alimenti. Colonna destra: quantità, nello stesso ordine.
// nome riconosciuto | etichetta | kcal | proteine | carboidrati | grassi | g per pezzo/fetta/cucchiaio | stato
const PF = [
  [/^verdur/, 'Verdure', 28, 2, 3, 0.3, 200, ''],
  [/fette biscottate/, 'Fette biscottate integrali', 380, 12, 68, 6, 9, ''],
  [/wasa/, 'Wasa integrali', 335, 11, 61, 2, 12, ''],
  [/pane/, 'Pane integrale', 240, 9, 44, 3, 35, ''],
  [/patat/, 'Patate', 80, 2, 17, 0.1, 150, 'crudo'],
  [/pasta integrale|^pasta/, 'Pasta integrale', 345, 13, 66, 2.5, 0, 'crudo'],
  [/^riso/, 'Riso integrale', 355, 7.5, 74, 2.5, 0, 'crudo'],
  [/^orzo/, 'Orzo', 330, 10, 68, 1.4, 0, 'crudo'],
  [/^farro/, 'Farro', 335, 14.5, 62, 2.5, 0, 'crudo'],
  [/couscous/, 'Couscous integrale', 350, 12, 68, 2, 0, 'crudo'],
  [/quinoa/, 'Quinoa', 368, 14, 57, 6, 0, 'crudo'],
  [/^avena/, 'Avena', 375, 13, 60, 7, 0, 'crudo'],
  [/hummus/, 'Hummus di ceci', 240, 7.5, 12, 17, 0, ''],
  [/legumi/, 'Legumi (peso umido)', 115, 8, 17, 1, 0, 'cotto'],
  [/uova/, 'Uova', 143, 12.6, 0.7, 9.5, 55, ''],
  [/tonno/, 'Tonno al naturale', 116, 26, 0, 1, 0, ''],
  [/mollusch/, 'Molluschi', 75, 14, 2, 1.3, 0, 'crudo'],
  [/pesce/, 'Pesce', 105, 19, 0.5, 3, 0, 'crudo'],
  [/carne rossa/, 'Carne rossa magra', 130, 21, 0, 5, 0, 'crudo'],
  [/carne/, 'Carne bianca', 110, 23, 0, 1.5, 0, 'crudo'],
  [/olio/, 'Olio extravergine', 884, 0, 0, 100, 10, ''],
  [/mandorl[ae] o nocciol|crema/, 'Crema 100% mandorla o nocciola', 620, 21, 10, 53, 15, ''],
  [/mandorl/, 'Mandorle', 600, 21, 9, 51, 1.2, ''],
  [/noci/, 'Noci', 660, 15, 6, 64, 5, ''],
  [/frutta secca/, 'Frutta secca mista', 610, 18, 12, 53, 5, ''],
  [/disidratata/, 'Frutta disidratata', 270, 3, 62, 0.5, 8, ''],
  [/frutto|frutta/, 'Frutto di stagione', 52, 0.7, 12, 0.2, 150, ''],
  [/cioccolato fondente/, 'Cioccolato fondente 72-86%', 580, 9, 34, 43, 5, ''],
  [/marmellata/, 'Marmellata', 230, 0.5, 56, 0.1, 10, ''],
  [/miele/, 'Miele', 305, 0.5, 80, 0, 10, ''],
  [/dolce/, 'Dolce artigianale', 360, 5.5, 48, 16, 80, ''],
];
const PSLOTS = [['v', 'Verdure'], ['pr', 'Piatto principale'], ['c', 'Carboidrati'], ['p', 'Proteine'], ['g', 'Grassi'], ['fr', 'Frutta'], ['x', 'In più, se vuoi']];
const roleOf = (n) => /^Verdure/.test(n) ? 'v' : /^(?:Pane|Fette|Wasa|Patate|Pasta|Riso|Orzo|Farro|Couscous|Quinoa|Avena|Dolce)/.test(n) ? 'c' : /^(?:Hummus|Legumi|Uova|Tonno|Molluschi|Pesce|Carne|Farinata|Pizza)/.test(n) ? 'p' : /^(?:Olio|Crema|Mandorle|Noci|Frutta secca)/.test(n) ? 'g' : /^Frutt/.test(n) ? 'fr' : 'x';
const PMEALS = { col: 'Colazione', sp1: 'Spuntino 1', pra: 'Pranzo', sp2: 'Spuntino 2', cena: 'Cena' };
const opt = (label, g, k, p, c, f, state, note) => ({ n: label, g: Math.round(g), k, p, c, f, state, note: note || '', r: roleOf(label) });
const food = (name) => PF.find(([rx]) => rx.test(plain(name)));
const nn = (t) => parseFloat(t.replace(',', '.'));
const mid = (m) => m[2] ? (nn(m[1]) + nn(m[2])) / 2 : nn(m[1]);

// Quantità scritta accanto all'alimento -> grammi e spiegazione.
function amount(q, f) {
  const [, label, , , , , pz] = f, t = plain(q || '');
  let m;
  if ((m = t.match(/(\d+(?:[.,]\d+)?)(?:\s*-\s*(\d+(?:[.,]\d+)?))?\s*(?:g\b|gr\b)/))) return [mid(m), m[2] ? `piano: ${m[1]}-${m[2]} g` : ''];
  if ((m = t.match(/(\d+(?:[.,]\d+)?)(?:\s*-\s*(\d+))?\s*(fett[ae]|cucchia\w+|quadretti)?/)) && !/porzione/.test(t)) return [mid(m) * pz, `piano: ${m[1]}${m[2] ? '-' + m[2] : ''}${m[3] ? ' ' + m[3] : ' pezzi'}`];
  if (/due cucchiai/.test(t)) return [20, 'piano: 2 cucchiai'];
  const std = { Verdure: 200, Marmellata: 10, Miele: 10, 'Dolce artigianale': 80, 'Crema 100% mandorla o nocciola': 15, 'Pane integrale': 60, Patate: 200, Pesce: 200, 'Carne bianca': 200 }[label] || pz || 100;
  return [std, /piacere|verdur/.test(t) && label === 'Verdure' ? 'a piacere' : 'il piano non indica i grammi: stima'];
}
function lineOptions(left, right) {
  const l = plain(left);
  if (/^(?:caffe|infuso)/.test(l)) return [];
  if (/^un secondo di carne/.test(l)) return [['carne bianca', 180], ['carne rossa', 180], ['pesce', 220]].map(([n, g]) => { const f = food(n); return opt(f[1], g, f[2], f[3], f[4], f[5], f[7], 'porzione a piacere: stima'); })
    .concat(opt('Farinata (una)', 200, 215, 9, 25, 9, '', 'peso stimato'), opt('Pizza margherita (una)', 320, 255, 10, 34, 8.5, '', 'peso stimato'));
  const names = left.replace(/\([^)]*\)?/g, ' ').split(/\s+oppure\s+/i), qs = String(right || '').replace(/\([^)]*\)?/g, ' ').split(/\s*\boppure\b\s*/i);
  const out = [];
  names.forEach((n, i) => {
    const q = qs[i] ?? qs[qs.length - 1];
    let parts = n.includes('/') ? n.split('/') : [n];
    if (/carne bianca o rossa/i.test(n)) parts = ['carne bianca', 'carne rossa'];
    for (const part of parts) {
      const f = food(part.trim()); if (!f) continue;
      const [g, note] = amount(q, f); if (g) out.push(opt(f[1], g, f[2], f[3], f[4], f[5], f[7], note));
    }
  });
  return out;
}

function parsePlan(rows) {
  const days = []; let d = null, m = null, free = false, last = null;
  const slot = (opts, role) => { if (!opts.length || !d || !m) return; (d.meals[m] ||= []).push({ r: role || opts[0].r, o: opts }); };
  for (const r of rows) {
    const t = r.map((c) => c.t).join(' ').trim(), p = plain(t);
    let h;
    if ((h = p.match(/^giorno\s*(\d{1,2})/)) && r.length === 1) { d = { n: +h[1], train: /allena/.test(p), meals: {} }; days.push(d); m = null; free = false; continue; }
    if (/^se ti alleni|^note aggiuntive/.test(p)) break;
    if (!d) continue;
    if (r.length === 1 && /^(?:colazione|spuntino|pranzo|cena|dopo cena)\b/.test(p) && p.length < 60) {
      m = /^colazione/.test(p) ? 'col' : /^spuntino\s*1/.test(p) ? 'sp1' : /^spuntino\s*2/.test(p) ? 'sp2' : /^pranzo/.test(p) ? 'pra' : /^cena/.test(p) ? 'cena' : null; free = false; last = null; continue;
    }
    if (!m) continue;
    if (/una scelta tra/.test(p)) {
      free = true;
      slot([opt('Pasta o pasta ripiena, piatto colmo (cotta)', 350, 180, 7, 28, 4.5, 'cotto', 'senza pane né patate: stima'), opt('Secondo abbondante di carne', 220, 200, 27, 0, 10, 'cotto', 'con pane o patate: stima')], 'pr');
      slot([opt('Pane integrale', 140, 240, 9, 44, 3, '', 'solo se scegli il secondo'), opt('Patate', 250, 80, 2, 17, 0.1, 'crudo', 'solo se scegli il secondo')]);
      slot([opt('Olio extravergine', 15, 884, 0, 0, 100, '', 'piano: 1,5 cucchiai')]);
      continue;
    }
    if (free) continue;
    if (r.length < 2) continue;
    const left = r[0].t, right = r.slice(1).map((c) => c.t).join(' ');
    // Riga andata a capo dentro la stessa casella.
    if (last && (/\b(?:una|un|o|oppure|con)$/i.test(last.left) || (last.right.split('(').length > last.right.split(')').length))) { last.left += ' ' + left; last.right += ' ' + right; continue; }
    last = { left, right, d, m }; (d.lines ||= []).push(last);
  }
  for (const day of days) {
    for (const x of day.lines || []) { d = x.d; m = x.m; slot(lineOptions(x.left, x.right)); }
    delete day.lines;
    for (const k in day.meals) day.meals[k].sort((a, b) => PSLOTS.findIndex((s) => s[0] === a.r) - PSLOTS.findIndex((s) => s[0] === b.r));
  }
  return days.filter((x) => Object.keys(x.meals).length);
}
if (typeof module !== 'undefined') module.exports = { parsePlan, PSLOTS, PMEALS };
