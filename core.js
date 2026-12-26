// Logica pura: nessun accesso alla pagina, così si può provare da sola.
const plain = (t) => String(t ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const num = (t) => { const n = parseFloat(String(t ?? '').replace(',', '.')); return isFinite(n) && n > 0 ? n : 0; };
const r1 = (n) => Math.round(n * 10) / 10;
const STOP = new Set('di a da in con su per al allo alla alle ai agli del della dello dei delle il lo la le gli i un una e ed d l all dell cotto cotta cotti cotte crudo cruda crudi crude g'.split(' '));
const stem = (w) => (/^\d+$/.test(w) || w.length < 4 ? w : w.replace(/[aeiou]+$/, '').replace(/h$/, ''));
const toks = (t) => plain(t).split(/[^a-z0-9]+/).filter((w) => w && !STOP.has(w)).map(stem);

// I formati di pasta valgono come "pasta" e il "sugo" di un primo è pomodoro (o ragù, se di carne).
const PASTAS = new Set('spaghetti spaghettoni spaghettini penne pennette rigatoni mezze maniche fusilli farfalle bucatini linguine tagliatelle tagliolini fettuccine pappardelle orecchiette trofie trenette maccheroni paccheri conchiglie conchiglioni sedani sedanini ditali ditalini tortiglioni ziti bavette vermicelli capellini casarecce caserecce gemelli cavatelli pici strozzapreti garganelli tonnarelli scialatielli mafalde malloreddus reginette tubetti'.split(' ').map(stem));
const FIRSTS = ['pasta', 'gnocchi', 'risotto', 'ravioli'].map(stem);
function dish(name) {
  let w = toks(name), n = w.length; const p = stem('pasta');
  if (PASTAS.has(w[0])) { const s = w.filter((x) => PASTAS.has(x)).length; n -= s - 1; w = [p, ...w]; }
  if (!FIRSTS.includes(w[0]) || /pasta (di mandorl|frolla|sfoglia|d.acciugh|di acciugh|brise)/.test(plain(name))) return { w, n, head: '' };
  if (/bolognese|sugo di carne/.test(plain(name))) { w = w.filter((x) => !/^(sug|carn|bolognes)$/.test(x)).concat('rag'); n = new Set(w.filter((x) => !PASTAS.has(x))).size; }
  else if (w.includes('sug')) { if (w.includes('pomodor')) n--; else w = [...w, 'pomodor']; }
  return { w, n, head: w[0] };
}

// Cerca l'alimento con il nome più specifico tutto contenuto nel testo.
function lookup(name, state, foods) {
  const { w, n, head } = dish(name);
  let best = null, score = 0;
  // "prosciutto crudo/cotto" sono alimenti diversi, non stati di cottura
  const full = plain(name);
  if (/prosciutto/.test(full)) return { food: foods.find((f) => f.name === (/cotto/.test(full) ? 'Prosciutto cotto' : 'Prosciutto crudo')), partial: n > 1 };
  if (!head && /\b(parmigiano|grana)\b/.test(full)) return { food: foods.find((f) => f.name === 'Parmigiano Reggiano'), partial: false }; // non la parmigiana
  for (const f of foods) for (const al of f.al || [f.name]) {
    const a = toks(al);
    if (!a.length || !a.every((x) => w.includes(x))) continue;
    if (head && !a.some((x) => x === head || PASTAS.has(x))) continue; // un primo non è mai solo il suo condimento
    const s = a.length * 10 + (state && f.state === state ? 2 : f.state ? 0 : 1);
    if (s > score) { score = s; best = f; }
  }
  if (!best) return null;
  return { food: best, partial: n > Math.floor(score / 10) };
}

const MONTHS = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const UNITS = ['zero', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci', 'undici', 'dodici', 'tredici', 'quattordici', 'quindici', 'sedici', 'diciassette', 'diciotto', 'diciannove'];
const WORDNUM = (() => {
  const m = { primo: 1, un: 1, una: 1 };
  UNITS.forEach((w, i) => { m[w] = i; });
  [['venti', 20], ['trenta', 30]].forEach(([w, n]) => {
    m[w] = n;
    for (let i = 1; i < 10; i++) m[(i === 1 || i === 8 ? w.slice(0, -1) : w) + UNITS[i]] = n + i;
  });
  Object.keys(m).forEach((w) => { if (m[w] >= 20) m['duemila' + w] = 2000 + m[w]; });
  return m;
})();
const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const fromIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = fromIso(s); d.setDate(d.getDate() + n); return iso(d); };
const daysBetween = (a, b) => Math.round((fromIso(b) - fromIso(a)) / 864e5);

// Capisce "dodici marzo 2027", "12/03/27", "03/2027", "fine marzo", "tra 5 giorni".
function parseDate(text, today) {
  let t = plain(text).replace(/\b(duemila) (\w+)/g, '$1$2').replace(/\b(venti|trenta) (uno|due|tre|quattro|cinque|sei|sette|otto|nove)\b/g, (_, a, b) => WORDNUM[a] + WORDNUM[b]);
  t = t.replace(/[a-z]+/g, (w) => (w in WORDNUM ? WORDNUM[w] : w));
  const mk = (y, m, d) => {
    if (y < 100) y += 2000;
    if (m < 1 || m > 12 || y < 2020 || y > 2060) return null;
    const last = new Date(y, m, 0).getDate();
    if (d === 0) d = last;
    if (d < 1 || d > last) return null;
    return iso(new Date(y, m - 1, d));
  };
  let m;
  if (/\bdopodomani\b/.test(t)) return addDays(today, 2);
  if (/\bdomani\b/.test(t)) return addDays(today, 1);
  if (/\boggi\b/.test(t)) return today;
  if ((m = t.match(/\b(?:tra|fra) (\d+) (giorn|settiman|mes)/))) {
    if (m[2] === 'giorn') return addDays(today, +m[1]);
    if (m[2] === 'settiman') return addDays(today, 7 * +m[1]);
    const d = fromIso(today); const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + +m[1]);
    d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return iso(d);
  }
  if ((m = t.match(/\b(20\d\d)-(\d\d)-(\d\d)\b/))) return mk(+m[1], +m[2], +m[3]);
  if ((m = t.match(/\b(\d{1,2}) ?[\/.\- ] ?(\d{1,2}) ?[\/.\- ] ?(\d{4}|\d{2})\b/))) return mk(+m[3], +m[2], +m[1]);
  if ((m = t.match(/\b(\d{1,2}) ?[\/.\-] ?(20\d\d)\b/))) return mk(+m[2], +m[1], 0);
  const k = MONTHS.findIndex((x) => new RegExp('\\b' + x.slice(0, 3) + '(' + x.slice(3) + ')?\\b').test(t));
  if (k >= 0) {
    const at = t.search(new RegExp('\\b' + MONTHS[k].slice(0, 3)));
    const day = (t.slice(0, at).match(/(\d{1,2})\D*$/) || [])[1];
    const year = (t.slice(at).match(/\b(20\d\d|\d\d)\b/) || [])[1];
    if (year) return mk(+year, k + 1, day ? +day : 0);
    const y0 = fromIso(today).getFullYear();
    const a = mk(y0, k + 1, day ? +day : 0);
    return a && a >= today ? a : mk(y0 + 1, k + 1, day ? +day : 0);
  }
  if ((m = t.match(/^\s*(\d{1,2}) ?[\/.\-] ?(\d{1,2})\s*$/))) {
    if (+m[2] > 12) return mk(+m[2], +m[1], 0);
    const y0 = fromIso(today).getFullYear(); const a = mk(y0, +m[2], +m[1]);
    return a && a >= today ? a : mk(y0 + 1, +m[2], +m[1]);
  }
  return null;
}

// Risposta del Comando Rapido: nome | cotto o crudo | grammi | sicuro o incerto
function parsePhoto(text) {
  return String(text).split('\n').map((l) => l.replace(/^[\s\-*•|]+/, '').split('|').map((x) => x.trim()))
    .filter((a) => a.length >= 3 && a[0] && num(a[2].replace(/^\D+/, '')))
    .map((a) => ({ name: a[0].slice(0, 60), state: /crud/i.test(a[1]) ? 'crudo' : 'cotto', g: num(a[2].replace(/^\D+/, '')), unsure: !/^sicur/i.test(a[3] || '') }));
}

// Totale con intervallo: ±10% se pesato, ±30% se stimato.
// Il 30% riflette gli errori di peso da foto trovati negli studi (12-37%).
function totals(list) {
  const t = { k: 0, p: 0, c: 0, f: 0, lo: 0, hi: 0 };
  for (const e of list) {
    const x = e.g / 100, k = e.k * x, s = e.est ? 0.3 : 0.1;
    t.k += k; t.p += e.p * x; t.c += e.c * x; t.f += e.f * x; t.lo += k * (1 - s); t.hi += k * (1 + s);
  }
  return t;
}

// Confronto fra grammi letti dalla foto e grammi pesati.
function photoScore(days) {
  const d = [];
  for (const day of Object.values(days)) for (const m of Object.values(day.meals || {})) for (const e of m) if (e.gp && !e.est && e.g) d.push((e.gp - e.g) / e.g);
  if (!d.length) return null;
  return { n: d.length, mae: d.reduce((a, x) => a + Math.abs(x), 0) / d.length * 100, bias: d.reduce((a, x) => a + x, 0) / d.length * 100 };
}

// Media solo su giornate complete (colazione, pranzo e cena) ed esclusa oggi.
function weekStats(days, today) {
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const d = addDays(today, -i), m = (days[d] || {}).meals || {};
    const k = totals(Object.values(m).flat()).k;
    out.push({ d, k, today: i === 0, full: i > 0 && ['colazione', 'pranzo', 'cena'].every((x) => (m[x] || []).length) });
  }
  const full = out.filter((x) => x.full);
  return { list: out, n: full.length, avg: full.length ? full.reduce((a, x) => a + x.k, 0) / full.length : null };
}
if (typeof module !== 'undefined') module.exports = { lookup, parseDate, parsePhoto, totals, photoScore, weekStats, num, plain, toks, addDays, daysBetween, iso, r1 };
