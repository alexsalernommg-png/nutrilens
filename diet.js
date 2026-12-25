// Legge la dieta: dal testo (o dalle posizioni del PDF) a una lista di alimenti con grammi.
// Logica pura, nessun accesso alla pagina.
if (typeof require !== 'undefined' && typeof module !== 'undefined') Object.assign(globalThis, require('./core.js'));
const DGROUPS = { c: 'Carboidrati', p: 'Proteine', f: 'Grassi', v: 'Verdure' };
const ALCOHOL = /\b(?:vin[oi]|birr[ae]|alcol\w*|superalcolic\w*|liquor\w*|spumante|prosecco|aperitiv\w*|spritz|grappa|amar[oi])\b/;
const VEG = /verdur|insalat|pomodor|zucchin|zucca|melanzan|peperon|broccol|cavol|carot|finocch|spinac|carciof|fagiolin|fung|radicchi|cetriol|asparag|cicoria|ortagg|bietol|minestrone|contorno|rucola|lattuga/;

// Gruppo di un alimento dai suoi valori. Formaggi, uova e legumi stanno tra le proteine, come nei piani alimentari.
function dietGroup(f) {
  if (VEG.test(plain(f.name)) && f.k < 90) return 'v';
  if (!f.k) return 'c';
  if (f.p * 4 / f.k >= 0.2) return 'p';
  return f.f * 9 > f.c * 4 ? 'f' : 'c';
}

// Pezzi di testo del PDF con le coordinate -> righe di celle {x, t}.
function pdfRows(items) {
  const l = items.filter((i) => i.str && i.str.trim()).map((i) => ({ x: i.transform[4], y: i.transform[5], w: i.width, h: Math.abs(i.transform[3]) || i.height || 10, t: i.str }));
  l.sort((a, b) => b.y - a.y || a.x - b.x);
  const rows = [];
  for (const i of l) {
    const r = rows.length && rows[rows.length - 1];
    if (r && Math.abs(r.y - i.y) < Math.max(2, i.h * 0.4)) r.l.push(i); else rows.push({ y: i.y, l: [i] });
  }
  return rows.map((r) => {
    const out = []; r.l.sort((a, b) => a.x - b.x);
    for (const i of r.l) {
      const c = out[out.length - 1], gap = c ? i.x - c.end : 0;
      if (c && gap < i.h * 1.1) { c.t += (gap > i.h * 0.12 && !/\s$/.test(c.t) && !/^\s/.test(i.t) ? ' ' : '') + i.t; c.end = i.x + i.w; }
      else out.push({ x: i.x, t: i.t, end: i.x + i.w });
    }
    return out.map((c) => ({ x: c.x, t: c.t.replace(/\s+/g, ' ').trim() }));
  });
}
const textRows = (t) => String(t).split(/\r?\n/).map((l) => l.split(/\t|\||\s{4,}/).map((c, i) => ({ x: i * 200, t: c.replace(/\s+/g, ' ').trim() })).filter((c) => c.t));

const N = '(\\d+(?:[.,]\\d+)?)';
const RG = new RegExp(N + '(?:\\s*(?:[-–/]|a)\\s*' + N + ')?\\s*(kg|hg|grammi|grammo|gr|g|ml|cl|cc)(?![a-zà-ù])\\.?', 'i');
const RP = new RegExp('(?:^|[\\s(:])(?:g|gr|grammi)\\.?\\s*' + N + '(?!\\d)', 'i');
const WN = { un: 1, uno: 1, una: 1, "un'": 1, due: 2, tre: 3, quattro: 4, cinque: 5, mezzo: 0.5, mezza: 0.5, '½': 0.5 };
const RU = /(?:^|\s)(\d+(?:[.,]\d+)?|un[oa]?|un'|due|tre|quattro|cinque|mezz[oa]|½)(?:\s*[-–/]\s*\d+)?\s*(cucchiaini|cucchiaino|cucchiai|cucchiaio|fettine|fettina|fette(?! biscott)|fetta(?! biscott)|vasetti|vasetto|bicchieri|bicchiere|tazze|tazza|scatolette|scatoletta|manciate|manciata|porzioni|porzione|pezzi|pezzo|misurini|misurino)?(?=[\s']|$)(?!\s*(?:volt|giorn|settiman|litr|or[ae]\b|minut))\s*/i;
const LEAD = new RegExp('^' + RU.source, 'i');
const UW = { cucchiaino: 5, cucchiaini: 5, cucchiai: 10, cucchiaio: 10, vasett: 125, bicchier: 200, tazz: 200, scatolett: 55, manciat: 20, misurin: 30 };
const MEALRX = [['spuntini', /^(?:1°|2°|primo|secondo|eventuale)?\s*(?:spuntin[oi]|merend[ae]|dopo ?cena)\b/], ['colazione', /^(?:prima )?colazione\b/], ['pranzo', /^pranzo\b/], ['cena', /^cena\b/], ['pre', /^pre[- ]?(?:workout|allenamento|wo)\b/], ['post', /^post[- ]?(?:workout|allenamento|wo)\b/]];
const GRPRX = [['c', /^(?:fonti? di |fonte )?(?:carboidrati|cereali e derivati|primi piatti|primo)$/], ['p', /^(?:fonti? di |fonte )?(?:proteine|proteica|secondi piatti|secondo)$/], ['f', /^(?:fonti? di |fonte )?(?:grassi|condimenti|lipidi)$/], ['v', /^(?:verdure|verdura|contorno|contorni|ortaggi|fibre)$/]];
const BAN = /^(?:kcal|calorie|energia|proteine(?: totali)?|carboidrati|glucidi|zuccheri|grassi(?: saturi| totali)?|lipidi|fibre?|acqua|sale|sodio|peso|altezza|totale|bmi|imc|massa|eta|data|pagina|pag|settiman|giorn|volt|or[ae]|minut|passi|litri|tel|via|dott|paziente|opzione|menu|note|p|c|g|f|cho|pro|fat)\b/;
const ALT = /\s*\b(?:oppure|ovvero|in alternativa(?: a)?|od?)\b:?\s+|\s*(?<!\d)\/(?!\d)\s*/i;

function qty(t) {
  const out = t.replace(/\([^)]*\)/g, ' ');
  for (const s of [out, t]) {
    let m = s.match(RG);
    if (m) { const u = m[3].toLowerCase(), k = u === 'kg' ? 1000 : u === 'hg' ? 100 : u === 'cl' ? 10 : 1, a = num(m[1]), b = num(m[2]); if (a) return { g: r1((b > a ? (a + b) / 2 : a) * k), rng: b > a, cut: m[0] }; }
    m = s.match(RP); if (m && num(m[1])) return { g: num(m[1]), cut: m[0] };
  }
  return null;
}
const clean = (t) => t.replace(/\([^)]*\)?/g, ' ').replace(RG, ' ').replace(RP, ' ')
  .replace(/\b(?:peso )?(?:da |a )?crud[oaie]\b(?! di )|\b(?:circa|ca\.|q\.?b\.?|a piacere|a volont(?:à|a\b)|al netto degli scarti|pesat[oaie]|peso)(?![\wà-ù])/gi, (x) => (/crud/i.test(x) && /prosciutto/i.test(t) ? x : ' '))
  .replace(/^[\s\-–—•*·▪►➢>◦●○✓:.,;+=~]+|[\s\-–—:.,;+=~(]+$/g, '').replace(/^(?:di|d'|del|della|dei|e|con|da)\s+/i, '').replace(/^d['’]/i, '').replace(/\s+/g, ' ').replace(/\s+(?:da|di|a)$/i, '').trim();

const STARCH = /^(?:pasta|riso|risotto|farro|orzo|quinoa|cous ?cous)\b/;
const SHAPES = /\b(?:spaghetti|penne|fusilli|rigatoni|linguine|farfalle|tagliatelle|trofie|conchiglie|maccheroni|bucatini|orecchiette)\b/g;
const FILL = /\b(?:magr[oaie]|fresc[oaie]|freschi|freschissim[oaie]|naturale|sgrassat[oaie]|biologic[oaie]|less[oaie]|lessat[oaie]|griglia|piastra|vapore|ferri|sgocciolat[oaie]|sgusciat[oaie]|evo|extra)\b/g;
// Nelle diete i grammi sono a crudo, salvo indicazione contraria.
function dietFood(name, raw, foods) {
  const state = /\b(?:cott[oaie]|less[oaie]|lessat[oaie]|bollit[oaie])\b/.test(plain(raw)) && !/prosciutto/.test(plain(name)) ? 'cotto' : 'crudo';
  const n = plain(name).replace(/^risotto/, 'riso').replace(SHAPES, 'pasta');
  let h = null;
  if (state === 'crudo' && STARCH.test(n)) h = lookup(n, state, foods.filter((f) => f.state === 'crudo' && STARCH.test(plain(f.name))));
  if (!h && /secch/.test(n)) h = lookup(n, state, foods);
  h ||= lookup(n, state, foods);
  if (!h || h.partial) { const m = n.replace(FILL, ' '), z = m !== n && lookup(m, state, foods); if (z && z.food && !z.partial) h = z; }
  return h && h.food ? h : null;
}

function parseDiet(rows, foods) {
  const only = (t) => { const q = qty(t); return q && clean(t).length < 3; }, has = (t) => !!qty(t);
  rows = rows.map((r) => r.map((c) => ({ ...c }))).filter((r) => r.length);
  const near = (r, c) => r && r.find((d) => Math.abs(d.x - c.x) < 30 && d.t);
  const isHead = (t) => MEALRX.some(([, rx]) => rx.test(plain(t).trim())) || GRPRX.some(([, rx]) => rx.test(plain(t).replace(/[^a-z ]/g, '').trim()));
  // Ricompone le voci spezzate su più righe della stessa colonna.
  for (let i = 1; i < rows.length; i++) for (const c of rows[i]) {
    const p = near(rows[i - 1], c); if (!p || isHead(p.t) || isHead(c.t)) continue;
    const last = p.t.split(ALT).pop();
    const alone = only(c.t) && !has(last) && (dietFood(clean(last), last, foods) || !rows[i].some((d) => d !== c && d.t && !has(d.t)));
    if (alone || /^(?:oppure|o|in alternativa|di|alla|al|d['’])\b/.test(c.t) || /(?:\b(?:oppure|o|di|con|alla|al)|,|\+)$/i.test(p.t)) { c.t = p.t + ' ' + c.t; p.t = ''; }
  }
  const map = new Map(); let meal = '', cols = null, grp = '', order = 0;
  const add = (name, g, raw, why, m) => {
    const p = plain(name); if (ALCOHOL.test(p)) return; if (!/[a-z]{3}/.test(p) || BAN.test(p) && !/polvere|whey|siero/.test(p) || !g || g > 1500) return;
    let h = dietFood(name, raw, foods); const words = p.split(/\s+/).length;
    // Legumi senza indicazione: 60 g sono quasi sempre secchi, 150 g già cotti. Le calorie cambiano di tre volte.
    const cooked = /cott|less|scatol|barattol/.test(plain(raw + ' ' + name));
    if (h && /^(?:Ceci|Lenticchie|Fagioli|Legumi cotti)$/.test(h.food.name) && !cooked) {
      const dry = g <= 80; if (dry) h = { food: foods.find((f) => f.name === 'Legumi secchi'), partial: false };
      why ||= dry ? 'Li ho considerati secchi: se sono già cotti, cambia i valori.' : 'Li ho considerati già cotti: controlla.';
    }
    if (!h && words > 5 || words > 11) return;
    name = (name[0].toUpperCase() + name.slice(1)).slice(0, 60).trim();
    const key = plain(name) + '|' + g, f = h?.food;
    const o = map.get(key) || { name, g, meals: [], k: f?.k || 0, p: f?.p || 0, c: f?.c || 0, f: f?.f || 0, state: f?.state === 'cotto' && !cooked ? '' : f?.state || '', ref: f?.name || '', grp: grp || (f ? dietGroup({ ...f, name: f.name }) : VEG.test(p) ? 'v' : 'c'), why: !h ? 'Non è in tabella: aggiungi i valori.' : why || (h.partial ? 'Controlla che i valori siano quelli giusti.' : ''), n: order++ };
    if (m && !o.meals.includes(m)) o.meals.push(m); map.set(key, o);
  };
  const cell = (t, m) => {
    t = t.replace(/^\s*(?:[-•*·▪►➢>◦●○✓–—]|\d{1,2}[.)]\s|[a-z]\)\s)\s*/i, '');
    const segs = t.split(/\s*[;+•]\s*|,(?!\d)\s*|\s+(?:con|e|più)\s+(?=\d)|\.\s+(?=[A-Z])/i).filter(Boolean).map((s) => {
      const parts = s.split(ALT).filter((x) => x && x.trim()).map((x) => ({ raw: x, q: qty(x) }));
      parts.forEach((x, i) => { if (!x.q && !RU.test(x.raw)) x.q = (parts.slice(i + 1).find((y) => y.q) || parts.slice(0, i).reverse().find((y) => y.q) || {}).q || null; });
      return parts;
    });
    segs.forEach((parts, si) => { for (const x of parts) {
      if (x.q) { add(clean(clean(x.raw).replace(LEAD, '')) || clean(x.raw), x.q.g, x.raw + (/pes\w+ (?:da |a )?cott/i.test(t) ? ' cotto' : ''), x.q.rng ? 'Nel piano c’è un intervallo: ho messo il valore medio.' : '', m); continue; }
      const u = x.raw.replace(/\([^)]*\)/g, ' ').match(RU);
      if (u) {
        const n = WN[u[1].toLowerCase()] || num(u[1]), nm = clean(x.raw.replace(RU, ' ')), h = nm && dietFood(nm, t, foods); if (!h || n > 12) continue;
        const unit = (u[2] || '').toLowerCase(), k = Object.keys(UW).find((y) => unit.startsWith(y)), w = k ? UW[k] : h.food.pz || (/^fett/.test(unit) ? 30 : h.food.por);
        add(nm, r1(n * w), t, `Nel piano: «${(u[0].trim() + ' ' + nm).slice(0, 40)}». I grammi sono una stima.`, m); continue;
      }
      const nm = clean(x.raw), h = nm && dietFood(nm, t, foods); if (!h || nm.split(' ').length > 4) continue;
      const nx = segs.slice(si + 1).map((s) => s.find((y) => y.q)).find(Boolean), nh = nx && dietFood(clean(nx.raw), t, foods), gr = dietGroup(h.food);
      if (nh && gr !== 'v' && dietGroup(nh.food) === gr) add(nm, nx.q.g, t, 'Grammi presi dalla voce accanto: controlla.', m);
      else if (gr === 'v') add(nm, h.food.por, t, 'Nel piano non ci sono i grammi: ho messo una porzione media.', m);
    } });
  };
  for (const r of rows) {
    let l = r.filter((c) => c.t); if (!l.length) continue;
    const headOf = (t) => { const p = plain(t).replace(/^[^a-z0-9]+/, ''); const h = MEALRX.find(([, rx]) => rx.test(p)); return h && h[0]; };
    const heads = l.filter((c) => headOf(c.t));
    if (heads.length > 1) { cols = heads.map((c) => ({ x: c.x, m: headOf(c.t) })); grp = ''; continue; }
    if (heads.length) {
      const c = heads[0]; meal = headOf(c.t); cols = null; grp = '';
      c.t = c.t.replace(/^[^\p{L}\d]*(?:1°|2°|primo|secondo|eventuale|prima)?\s*(?:pre|post|dopo)?[- ]?[\p{L}]+/iu, '').replace(/^\s*(?:di )?(?:(?:di |del |della |a )?(?:met[àa] )?(?:mattin[ao]|pomeriggio|serale|pomeridian[ao]))?\s*(?:\([^)]*\)|\d{1,2}[:.]\d\d|ore \d+[:.\d]*)?\s*[:\-–—.]*\s*/i, '');
      l = l.filter((x) => x.t);
    }
    const g1 = l.length === 1 && GRPRX.find(([, rx]) => rx.test(plain(l[0].t).replace(/[^a-z ]/g, '').trim())); if (g1) { grp = g1[0]; continue; }
    const j = [];
    for (let i = 0; i < l.length; i++) {
      let c = l[i]; const p = j[j.length - 1];
      if (only(c.t) && p && !has(p.t)) { p.t += ' ' + c.t; continue; }
      if (only(c.t) && l[i + 1] && !has(l[i + 1].t)) { c = { x: c.x, t: c.t + ' ' + l[i + 1].t }; i++; }
      j.push(c);
    }
    for (const c of j) { const cm = cols && cols.reduce((a, b) => (Math.abs(b.x - c.x) < Math.abs(a.x - c.x) ? b : a)).m; cell(c.t.replace(/^(?:luned[iì]|marted[iì]|mercoled[iì]|gioved[iì]|venerd[iì]|sabato|domenica)\b[:\s]*/i, ''), cm || meal); }
  }
  return [...map.values()].sort((a, b) => a.n - b.n).map(({ n, ...o }) => o);
}
if (typeof module !== 'undefined') module.exports = { parseDiet, pdfRows, textRows, dietGroup, dietFood, DGROUPS };
