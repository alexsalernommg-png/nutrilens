{
const OLD_KEY = 'nutrilens2', KEY = 'nutrilens2-q7vx3m';
const $ = (s, r = document) => r.querySelector(s);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const today = () => iso(new Date());
const R = Math.round;
const MEALS = { colazione: 'Colazione', pranzo: 'Pranzo', cena: 'Cena', spuntini: 'Spuntini', pre: 'Pre workout', post: 'Post workout' };
const DAYN = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'];
const wd = (d) => (fromIso(d).getDay() + 6) % 7;
const I = {
  day: '<path d="M4 5h16v15H4zM4 10h16M8 3v4M16 3v4"/>', pan: '<path d="M5 3h14v18H5zM5 11h14M9 7v1M9 14v3"/>',
  add: '<path d="M12 5v14M5 12h14"/>', diet: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>', more: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', bar: '<path d="M4 6v12M8 6v12M11 6v12M15 6v12M17 6v12M20 6v12"/>', mic: '<path d="M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3"/>'
};
Object.assign(I, {
  book: '<path d="M12 6c-2-1.500-5-2-8-1v13c3-1 6-.500 8 1 2-1.500 5-2 8-1V5c-3-1-6-.500-8 1zM12 6v13"/>',
  box: '<path d="M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10"/>', cart: '<path d="M3 4h2l2.500 11h10L20 7H6M9 20h.01M17 20h.01"/>',
  doc: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>', search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
  pot: '<path d="M5 10h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM3 10h18M9 6c0-2 2-1 2-3M14 6c0-2 2-1 2-3"/>', copy: '<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>',
  spark: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>', p: '<path d="M14 4c4 0 6 3 6 6 0 5-5 7-9 8-4 1-7-1-7-5s3-4 4-6 3-3 6-3z"/><circle cx="14" cy="10" r="2.500"/>',
  c: '<path d="M12 21V9M12 9c-3 0-4-2-4-5 3 0 4 2 4 5zm0 0c3 0 4-2 4-5-3 0-4 2-4 5zM12 15c-3 0-5-1-5-4 3 0 5 1 5 4zm0 0c3 0 5-1 5-4-3 0-5 1-5 4z"/>', f: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>', chev: '<path d="M9 5l7 7-7 7"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
});
const ic = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

// ---------- dati ----------
const G0 = { k: 2200, p: 140, c: 260, f: 66 };
const NODIET = () => ({ name: '', items: [], plan: [], week: [], sup: [], warns: [], water: 0, salt: 0, steps: 0, start: '', weeks: 0, from: '', pages: {} });
const fresh = () => ({ v: 1, goals: { base: { ...G0 }, on: { ...G0 }, off: { ...G0 }, alt: { ...G0 } }, days: {}, pantry: [], mine: [], saved: [], diet: NODIET(), draft: null, backup: null, warn: 7, theme: 'light', shop: [], usda: '', plate: 0 });
const cleanN = (o) => ({ k: num(o.k), p: num(o.p), c: num(o.c), f: num(o.f) });
const isDay = (d) => /^\d{4}-\d\d-\d\d$/.test(d) && iso(fromIso(d)) === d;
const isTime = (t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t || '');
const entry = (e) => ({ id: String(e.id || uid()), n: String(e.n || 'Alimento').slice(0, 80), g: num(e.g), ...cleanN(e), est: !!e.est, state: e.state === 'crudo' ? 'crudo' : e.state === 'cotto' ? 'cotto' : '', ...(e.pid ? { pid: String(e.pid), used: num(e.used) } : {}), ...(e.gp ? { gp: num(e.gp) } : {}), ...(isTime(e.t) ? { t: e.t } : {}) });
const ditem = (f) => ({ name: String(f.name || 'Alimento').slice(0, 60), g: num(f.g), meals: (Array.isArray(f.meals) ? f.meals : []).filter((m) => MEALS[m]), ...cleanN(f), state: f.state === 'crudo' ? 'crudo' : f.state === 'cotto' ? 'cotto' : '', ref: String(f.ref || '').slice(0, 60), grp: DGROUPS[f.grp] ? f.grp : 'c', why: String(f.why || '').slice(0, 160) });
const popt1 = (o) => ({ n: String(o.n || 'Alimento').slice(0, 70), g: num(o.g), ...cleanN(o), state: o.state === 'crudo' ? 'crudo' : o.state === 'cotto' ? 'cotto' : '', note: String(o.note || '').slice(0, 100), ...(num(o.lim) ? { lim: num(o.lim) } : {}), ...(o.chk ? { chk: 1 } : {}), ...(Array.isArray(o.plus) && o.plus.length ? { plus: o.plus.slice(0, 4).map(popt1) } : {}) });
const DTYPE = ['on', 'alt', 'off'];
const planDays = (l) => (Array.isArray(l) ? l : []).slice(0, 14).map((d) => {
  const keep = (f) => Object.fromEntries(Object.keys(PMEALS).filter((m) => d.meals?.[m]?.length).map((m) => [m, f(m)]));
  const out = { n: +d.n || 1, train: !!d.train, meals: keep((m) => d.meals[m].slice(0, 8).map((s) => ({ r: PSLOTS.some(([k]) => k === s.r) ? s.r : 'x', ...(num(s.q) ? { q: num(s.q) } : {}), o: (s.o || []).slice(0, 24).map(popt1) }))) };
  if (!DTYPE.includes(d.type)) return out;
  return { ...out, type: d.type, label: String(d.label || '').slice(0, 60), short: String(d.short || d.label || '').slice(0, 16), page: +d.page || 0, notes: keep((m) => (d.notes?.[m] || []).slice(0, 16).map((n) => String(n).slice(0, 300))), rules: keep((m) => (d.rules?.[m] || []).slice(0, 16).filter((r) => 'cpg'.includes(r.t)).map((r) => ({ t: r.t, txt: String(r.txt || '').slice(0, 300), ...(r.abs != null ? { abs: num(r.abs) } : { x: Math.min(1, num(r.x)) }), o: (r.o || []).map(String) }))) };
});
function dietOf(o) {
  const d = { ...NODIET(), name: String(o?.name || '').slice(0, 80), items: (o?.items || []).slice(0, 400).filter((f) => !ALCOHOL.test(plain(f.name || ''))).map(ditem), plan: planDays(o?.plan) };
  if (!d.plan.length || !Array.isArray(o.week) || o.week.length !== 7) return d;
  d.week = o.week.map((t) => (DTYPE.includes(t) ? t : 'off'));
  d.sup = (o.sup || []).slice(0, 20).map((x) => ({ n: String(x.n || '').slice(0, 60), when: (x.when || []).slice(0, 6).map((w) => String(w).slice(0, 30)), dose: String(x.dose || '').slice(0, 40), note: String(x.note || '').slice(0, 140) }));
  d.warns = (o.warns || []).slice(0, 20).map((x) => String(x).slice(0, 400)); d.water = num(o.water); d.salt = num(o.salt); d.steps = num(o.steps); d.weeks = num(o.weeks);
  d.start = isDay(o.start) ? o.start : ''; d.from = isDay(o.from) ? o.from : ''; d.pages = { week: num(o.pages?.week), sup: num(o.pages?.sup) };
  if (o.prev) d.prev = Object.fromEntries(['base', 'on', 'off'].map((t) => [t, cleanN(o.prev[t] || G0)]));
  return d;
}
// Ogni dato che entra (memoria o backup) passa da qui.
function normal(o) {
  const s = fresh();
  if (!o || typeof o !== 'object' || o.v !== 1) throw new Error('formato');
  for (const t of ['base', 'on', 'off', 'alt']) if (o.goals?.[t]) for (const k of 'kpcf') s.goals[t][k] = num(o.goals[t][k]) || G0[k];
  for (const [d, x] of Object.entries(o.days || {})) if (isDay(d)) {
    const meals = {};
    for (const m in MEALS) if (Array.isArray(x.meals?.[m]) && x.meals[m].length) meals[m] = x.meals[m].map(entry);
    s.days[d] = { type: ['base', 'on', 'off', 'alt'].includes(x.type) ? x.type : 'base', meals };
    for (const m in MEALS) if (meals[m] && isTime(x.time?.[m])) (s.days[d].time ||= {})[m] = x.time[m];
    if (x.chk && typeof x.chk === 'object') s.days[d].chk = { w: Math.min(9000, num(x.chk.w)), ...(x.chk.st ? { st: true } : {}), s: Object.fromEntries(Object.entries(x.chk.s || {}).filter(([, v]) => v).slice(0, 30).map(([k]) => [String(k).slice(0, 90), true])) };
    for (const m in MEALS) if (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x.photo?.[m] || '') && x.photo[m].length < 120000) (s.days[d].photo ||= {})[m] = x.photo[m];
  }
  const food = (f) => ({ id: String(f.id || uid()), name: String(f.name || 'Prodotto').slice(0, 80), code: /^\d{8,13}$/.test(f.code) ? f.code : '', ...cleanN(f), state: f.state === 'cotto' ? 'cotto' : f.state === 'crudo' ? 'crudo' : '', por: num(f.por), pz: num(f.pz) });
  s.pantry = (o.pantry || []).map((f) => ({ ...food(f), qty: num(f.qty), exp: isDay(f.exp) ? f.exp : '' }));
  s.mine = (o.mine || []).map(food);
  s.saved = (o.saved || []).map((m) => ({ id: String(m.id || uid()), name: String(m.name || 'Pasto').slice(0, 60), meal: MEALS[m.meal] ? m.meal : 'pranzo', days: (m.days || []).filter((d) => d >= 0 && d < 7), items: (m.items || []).map(entry) }));
  s.diet = dietOf(o.diet);
  if (o.draft?.list) s.draft = { d: isDay(o.draft.d) ? o.draft.d : today(), meal: MEALS[o.draft.meal] ? o.draft.meal : 'pranzo', oil: o.draft.oil == null ? null : num(o.draft.oil), list: o.draft.list.map((f) => ({ name: String(f.name || '').slice(0, 60), state: f.state === 'crudo' ? 'crudo' : 'cotto', g: num(f.g), gp: num(f.gp), unsure: !!f.unsure, weighed: !!f.weighed, k100: String(f.k100 || '').slice(0, 8), raw: num(f.raw), ...(f.sg != null ? { sg: num(f.sg) } : {}), ref: FOODS.some((x) => x.name === f.ref) ? f.ref : '' })) };
  s.theme = ['light', 'dark', 'auto'].includes(o.theme) ? o.theme : 'light';
  s.shop = (Array.isArray(o.shop) ? o.shop : []).slice(0, 300).map((x) => ({ id: String(x.id || uid()), name: String(x.name || 'Articolo').slice(0, 70), g: num(x.g), done: !!x.done, auto: !!x.auto }));
  s.plate = [0, 21, 24, 27, 30].includes(+o.plate) ? +o.plate : 0;
  s.usda = /^[A-Za-z0-9]{20,60}$/.test(o.usda) ? o.usda : '';
  s.backup = isDay(o.backup) ? o.backup : null;
  s.warn = [1, 3, 7, 14].includes(+o.warn) ? +o.warn : 7;
  return s;
}
let S = fresh(), broken = false, noStore = false;
try { const raw = localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY); if (raw) { try { S = normal(JSON.parse(raw)); } catch { broken = true; localStorage.setItem(KEY + '-danneggiato', raw); } } } catch { noStore = true; }
const save = () => { syncSoon(); try { localStorage.setItem(KEY, JSON.stringify(S)); noStore = false; } catch { noStore = true; } };
const ui = { tab: 'oggi', d: today(), now: today(), sheet: null, dietDay: wd(today()), q: '' };
const day = (d = ui.d) => (S.days[d] ||= { type: 'base', meals: {} });
const peek = (d) => S.days[d] || { type: 'base', meals: {} };
// Piano a tipi di giornata: la settimana dice quale vale oggi, il diario può cambiarlo per un giorno.
const protoOn = (d) => S.diet.week.length === 7 && d >= S.diet.from;
const gtype = (d) => { const t = peek(d).type; return protoOn(d) ? (DTYPE.includes(t) && S.diet.plan.some((x) => x.type === t) ? t : S.diet.week[wd(d)]) : t === 'alt' ? 'base' : t; };
const goalOf = (d) => (S.diet.prev && d < S.diet.from ? S.diet.prev : S.goals)[gtype(d)] || S.goals.base;
const planFor = (d) => (S.diet.week.length ? S.diet.plan.find((x) => x.type === (protoOn(d) ? gtype(d) : S.diet.week[wd(d)])) : S.diet.plan.find((x) => x.n === wd(d) % S.diet.plan.length + 1)) || S.diet.plan[0];
// Le note del piano che cambiano le dosi: date le scelte { gruppo: alimento }, dice cosa succede agli altri gruppi.
const planFx = (d, pm, ch) => Object.fromEntries((d.rules?.[pm] || []).filter((r) => r.o.some((k) => { const [j, i] = k.split('.'); return String(ch[j]) === i; })).map((r) => [r.t, r]));
const fxG = (o, r) => R(!r ? o.g : r.abs != null ? Math.min(o.g, o.f ? r.abs * 100 / o.f : o.g) : o.g * r.x);
const weekDays = (d) => Array.from({ length: 7 }, (_, i) => addDays(d, i - wd(d)));
// Quante volte, in questa settimana, hai già mangiato un alimento a frequenza limitata.
const usedWeek = (o, d) => weekDays(d).filter((x) => Object.values(peek(x).meals).flat().some((e) => plain(e.n) === plain(o.n) || (toks(e.n).length && PROTO.same(e.n, o.n) && !S.diet.plan.some((p) => Object.values(p.meals).flat().some((s) => s.o.some((y) => plain(y.n) === plain(e.n)))))));
const mealNow = () => { const h = new Date().getHours(); return h < 11 ? 'colazione' : h < 16 ? 'pranzo' : h < 19 ? 'spuntini' : 'cena'; };
const byExp = (a, b) => (a.exp || '9').localeCompare(b.exp || '9');
const stock = () => S.pantry.filter((p) => p.qty > 0).sort(byExp);

// Le scorte sono sempre derivate da ciò che scrivi: togliere una voce le ripristina.
const take = (e) => { const p = S.pantry.find((x) => x.id === e.pid); if (!p) return; e.used = r1(Math.min(p.qty, e.g)); p.qty = r1(p.qty - e.used); };
const give = (e) => { const p = S.pantry.find((x) => x.id === e.pid); if (p) p.qty = r1(p.qty + (e.used || 0)); e.used = 0; };
// Trova in dispensa lo stesso alimento. Crudo e cotto non si scambiano: il peso cambia.
function matchStock(name, state) {
  const hit = lookup(name, state, FOODS);
  return stock().find((p) => {
    if (plain(p.name) === plain(name) && (!p.state || !state || p.state === state)) return true;
    const h = lookup(p.name, p.state, FOODS);
    return hit && h && h.food.id === hit.food.id && !hit.partial;
  });
}

// ---------- viste ----------
const macro = (t) => `P ${R(t.p)} · C ${R(t.c)} · G ${R(t.f)} g`;
const range = (t) => `tra ${R(t.lo / 10) * 10} e ${R(t.hi / 10) * 10} kcal`;
const dlabel = (d) => d === today() ? 'Oggi' : d === addDays(today(), -1) ? 'Ieri' : fromIso(d).toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' });
const fmt = (d) => fromIso(d).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' });
function head() {
  const pill = `<button class="ib" data-a="tab" data-v="altro" aria-label="Andamento, obiettivi e dati">${ic('more')}</button>`;
  if (ui.tab !== 'oggi') { const t = { dispensa: 'Dispensa', spesa: 'La spesa', dieta: 'La mia dieta', altro: 'Andamento e dati' }[ui.tab]; return `<div class="bar"><h1>${t}</h1>${ui.tab === 'altro' ? `<button class="ib" data-a="tab" data-v="oggi" aria-label="Chiudi">✕</button>` : pill}</div>`; }
  const d = fromIso(ui.d);
  return `<div class="bar"><div><small>${esc(d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }))}</small><h1>${ui.d === today() ? 'Il tuo giorno' : esc(dlabel(ui.d))}</h1></div>
  <button class="ib" data-a="day" data-v="-1" aria-label="Giorno prima">‹</button><button class="ib" data-a="day" data-v="1" aria-label="Giorno dopo">›</button>${pill}</div>`;
}
const MK = [['p', 'Proteine'], ['c', 'Carboidrati'], ['f', 'Grassi']];
// Il pasto da proporre: il primo del piano, da ora in poi, non ancora registrato.
function suggestion() {
  if (!S.diet.plan.length || ui.d !== today()) return null;
  const d = planFor(ui.d), h = new Date().getHours(), x = peek(ui.d), turn = daysBetween('2026-01-01', ui.d);
  const order = ['col', 'sp1', 'pra', 'sp2', 'cena'], from = h < 10 ? 0 : h < 12 ? 1 : h < 15 ? 2 : h < 19 ? 3 : 4;
  const pm = order.slice(from).find((k) => d.meals[k] && (k.startsWith('sp') ? !(x.meals.spuntini || []).length || k === 'sp2' : !(x.meals[appMeal(k)] || []).length));
  if (!pm) return null;
  const gone = S.pantry.filter((p) => !(p.qty > 0)).map((p) => plain(p.name));
  let picks = d.meals[pm].map((s, j) => {
    if (s.r === 'x') return null;
    const l = s.o.map((o, i) => ({ o, i, j, stock: matchStock(o.n, o.state), t: d.type ? (i + s.o.length * 999 - turn) % s.o.length : i })).filter((c) => (c.stock || !gone.includes(plain(c.o.n))) && !(c.o.lim && usedWeek(c.o, ui.d).length >= c.o.lim));
    return l.sort((a, b) => (a.stock ? 0 : 1) - (b.stock ? 0 : 1) || byExp(a.stock || {}, b.stock || {}) || a.t - b.t)[0] || null;
  }).filter(Boolean);
  const fx = planFx(d, pm, Object.fromEntries(picks.map((c) => [c.j, c.i]))); picks = picks.map((c) => ({ ...c, g: fxG(c.o, fx[c.o.r] || fx[d.meals[pm][c.j].r]) })).filter((c) => c.g);
  if (!picks.length) return null;
  const main = picks.filter((c) => c.o.r !== 'v' && !/^(?:Olio|Verdura)/.test(c.o.n)), urgent = picks.find((c) => c.stock?.exp && daysBetween(today(), c.stock.exp) <= S.warn), have = picks.filter((c) => c.stock).length;
  const n = urgent && daysBetween(today(), urgent.stock.exp);
  return { day: d.n, pm, picks, title: (main.length ? main : picks).slice(0, 2).map((c) => c.o.n).join(' e '), sub: urgent ? `Usa ${urgent.stock.name}: ${n < 0 ? 'data superata, controlla' : n === 0 ? 'scade oggi' : n === 1 ? 'scade domani' : `scade tra ${n} giorni`}` : have ? `${have} ${have === 1 ? 'ingrediente è' : 'ingredienti sono'} in dispensa` : d.type ? d.label : `Dal tuo piano, giorno ${d.n}` };
}
// Testo per il nutrizionista: "Alimento 80 g, Alimento 20 g", un pasto per riga.
const nutriMeal = (l) => { const m = new Map(); for (const e of l) m.set(e.n, (m.get(e.n) || 0) + e.g); return [...m].map(([n, g]) => `${n} ${R(g)} g`).join(', '); };
// L'ora sta sul pasto; gli spuntini possono essere più d'uno al giorno, quindi lì sta su ogni voce.
const HOUR = { colazione: '08:00', pranzo: '13:00', spuntini: '16:30', pre: '17:30', post: '19:00', cena: '20:00' };
function nutriBlocks(d) {
  const x = peek(d), out = [];
  for (const m in MEALS) {
    const l = x.meals[m] || []; if (!l.length) continue;
    if (m !== 'spuntini') { out.push({ m, t: x.time?.[m] || '', l }); continue; }
    const g = new Map(); for (const e of l) g.set(e.t || '', [...(g.get(e.t || '') || []), e]);
    for (const [t, k] of g) out.push({ m, t, l: k });
  }
  return out.map((b, i) => ({ ...b, i })).sort((p, q) => (p.t || HOUR[p.m] || '16:30').localeCompare(q.t || HOUR[q.m] || '16:30') || p.i - q.i);
}
const nutriLine = (b) => `${b.m === 'spuntini' ? 'Spuntino' : MEALS[b.m]}${b.t ? `, ore ${b.t}` : ''}: ${nutriMeal(b.l)}`;
const nutriDay = (d) => nutriBlocks(d).map(nutriLine).join('\n');
const nowTime = () => new Date().toTimeString().slice(0, 5);
// Propone l'ora attuale solo se stai registrando il pasto di adesso; altrimenti la scegli tu.
function stampTime(d, m, added, first) {
  if (d !== today()) return;
  if (m === 'spuntini') { const t = nowTime(); for (const e of added) e.t ||= t; }
  else if (first && !S.days[d].time?.[m] && (m === mealNow() || m === 'pre' || m === 'post')) (S.days[d].time ||= {})[m] = nowTime();
}
function nutriText(s) {
  if (s.scope === 'meal') { const b = nutriBlocks(ui.d).filter((y) => y.m === s.meal); return b.some((y) => y.t) ? b.map(nutriLine).join('\n') : nutriMeal(peek(ui.d).meals[s.meal] || []); }
  if (s.scope === 'day') return nutriDay(ui.d);
  return Array.from({ length: 7 }, (_, i) => addDays(ui.d, i - 6)).filter((d) => nutriDay(d)).map((d) => `${fromIso(d).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })}\n${nutriDay(d)}`).join('\n\n');
}
function vOggi() {
  const x = peek(ui.d), ty = gtype(ui.d), g = goalOf(ui.d), t = totals(Object.values(x.meals).flat()), left = R(g.k - t.k);
  let h = '';
  if (S.draft) h += `<div class="alert"><span>Hai una foto da completare (${S.draft.list.length} alimenti).</span><button class="btn2" data-a="draft">Riprendi</button></div>`;
  const soon = stock().filter((p) => p.exp && daysBetween(today(), p.exp) <= S.warn);
  if (soon.length && ui.d === today()) { const n = daysBetween(today(), soon[0].exp); h += `<button class="alert" data-a="tab" data-v="dispensa">${ic('clock')}<span><b>${soon.length === 1 ? '1 prodotto in scadenza' : soon.length + ' prodotti in scadenza'}</b>${esc(soon[0].name)}, ${n < 0 ? 'data superata' : n === 0 ? 'scade oggi' : n === 1 ? 'scade domani' : `scade tra ${n} giorni`}</span>${ic('chev')}</button>`; }
  h += `<div class="seg" role="group" aria-label="Tipo di giornata">${(protoOn(ui.d) ? S.diet.plan.map((p) => [p.type, p.short]) : [['base', 'Base'], ['on', 'Allenamento'], ['off', 'Riposo']]).map(([k, n]) => `<button data-a="type" data-v="${k}" aria-pressed="${ty === k}">${n}</button>`).join('')}</div>`;
  const C = 2 * Math.PI * 52, frac = Math.min(1, t.k / g.k);
  h += `<section class="panel day"><div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="v${left < 0 ? ' over' : ''}" cx="60" cy="60" r="52" stroke-dasharray="${n2(frac * C)} ${n2(C)}" style="opacity:${frac ? 1 : 0}"/></svg><div><b>${Math.abs(left)}</b><small>kcal ${left < 0 ? 'oltre' : 'rimaste'}</small></div></div>
    <div class="macs">${MK.map(([k, n]) => `<div class="m ${k}"><span>${n}</span><b>${R(t[k])}<small> / ${g[k]} g</small></b><i><i style="width:${Math.min(100, t[k] / g[k] * 100)}%"></i></i></div>`).join('')}</div>
    <p>${R(t.k)} di ${g.k} kcal assunte${Object.values(x.meals).flat().some((e) => e.est) ? ', ' + range(t) : ''}</p></section>`;
  const sg = suggestion();
  if (sg) h += `<button class="hero" data-a="sugg">${ic('spark')}<span><small>${PMEALS[sg.pm]}: cosa mangio?</small><b>${esc(sg.title)}</b><small>${esc(sg.sub)}</small></span>${ic('chev')}</button>`;
  else if (!S.diet.plan.length) h += `<button class="hero" data-a="dload">${ic('doc')}<span><small>Parti dal tuo piano</small><b>Carica la dieta in PDF</b><small>Poi componi i pasti con un tocco</small></span>${ic('chev')}</button>`;
  const y = peek(addDays(ui.d, -1)), rm = mealNow(), ym = y.meals[rm]?.length ? rm : Object.keys(MEALS).find((m) => y.meals[m]?.length && !x.meals[m]?.length);
  h += `<div class="quick"><button data-a="comp" data-v="">${ic('pot')}Componi</button><button data-a="add" data-v="">${ic('search')}Cerca</button><button data-a="again" data-v="${ym || ''}" ${ym ? '' : 'disabled'}>${ic('copy')}Ripeti ${ui.d === today() ? 'ieri' : ''}</button></div>`;
  if (SYNC.state?.err && SYNC.state.err !== 'rete') h += `<div class="alert"><span><b>Sincronizzazione ferma</b>${esc(SERR[SYNC.state.err] || SERR.server)}</span><button class="btn2" data-a="tab" data-v="altro">Apri</button></div>`;
  const old = !SYNC.state && Object.keys(S.days).length >= 3 && (!S.backup || daysBetween(S.backup, today()) >= 7);
  if (old) h += `<div class="alert"><span>I dati sono solo su questo telefono. Fai una copia.</span><button class="btn2" data-a="export">Copia</button></div>`;
  h += `<h2 class="sect">I tuoi pasti</h2><div class="grid">`;
  for (const m in MEALS) {
    const l = x.meals[m] || [];
    if ((m === 'pre' || m === 'post') && ty === 'off' && !l.length) continue;
    const s = totals(l), tot = s.p * 4 + s.c * 4 + s.f * 9 || 1;
    h += `<article class="mealc"><button class="open" data-a="meal" data-v="${m}" aria-label="Apri ${MEALS[m]}">${x.photo?.[m] ? `<img class="cover" src="${x.photo[m]}" alt="">` : ART(m)}
      <span class="body"><span class="kc"><b>${R(s.k)}</b> kcal${l.length && (m === 'spuntini' ? [...new Set(l.map((e) => e.t).filter(Boolean))].sort()[0] : x.time?.[m]) ? `, ${m === 'spuntini' ? [...new Set(l.map((e) => e.t).filter(Boolean))].sort().join(' e ') : x.time[m]}` : ''}</span><span class="split">${l.length ? MK.map(([k]) => `<i class="${k}" style="width:${s[k] * (k === 'f' ? 9 : 4) / tot * 100}%"></i>`).join('') : ''}</span><span class="leg"><em class="p">P ${R(s.p)}</em><em class="c">C ${R(s.c)}</em><em class="f">G ${R(s.f)}</em></span><span class="names">${l.length ? esc(l.map((e) => e.n).join(', ')) : 'Da aggiungere'}</span></span></button>
      <span class="name">${MEALS[m]}</span><button class="add" data-a="add" data-v="${m}" aria-label="Aggiungi a ${MEALS[m]}">+</button></article>`;
  }
  h += '</div>' + extras();
  return t.k ? h + `<button class="btn2" data-a="nutri" data-v="">${ic('doc')}Testo per il nutrizionista</button>` : h;
}
// Integratori, acqua e passi del piano, da spuntare nel giorno.
const supToday = () => S.diet.sup.flatMap((x) => x.when.filter((w) => !/workout|allenament/i.test(w) || (/pesi/i.test(x.note) ? gtype(ui.d) === 'on' : gtype(ui.d) !== 'off')).map((w) => ({ ...x, w, key: plain(x.n + '|' + w) })));
function extras() {
  if (!protoOn(ui.d)) return ''; const c = peek(ui.d).chk || {}, l = supToday(), D = S.diet, tk = (a, v, on, t, b) => `<div class="tick${on ? ' done' : ''}"><button data-a="${a}" data-v="${esc(v)}" aria-pressed="${!!on}"><span>${t}</span><b>${esc(b)}</b></button></div>`;
  if (!l.length && !D.water && !D.steps) return '';
  return `<h2 class="sect">Oltre ai pasti</h2><section class="panel">${D.water ? `<div class="wat"><div class="row"><span><b>Acqua</b><br><small>${String(r1((c.w || 0) / 100) / 10).replace('.', ',')} di ${String(D.water).replace('.', ',')} litri</small></span><button class="btn2" data-a="wat" data-v="-250" aria-label="Togli un bicchiere">−</button><button class="btn2" data-a="wat" data-v="250">+ 250 ml</button></div><i><i style="width:${Math.min(100, (c.w || 0) / D.water / 10)}%"></i></i></div>` : ''}
    ${l.map((x) => tk('sup', x.key, c.s?.[x.key], `${esc(x.n)}<br><small>${esc(x.w)}</small>`, x.dose)).join('')}${D.steps ? tk('stp', '', c.st, 'Passi', `almeno ${D.steps}`) : ''}</section>`;
}
const n2 = (v) => Math.round(v * 100) / 100;
function shopFromPlan(days) {
  const need = new Map();
  if (S.diet.week.length) {
    // Poche alternative a rotazione, prima ciò che hai già o mangi di solito, rispettando frequenze e note.
    const eaten = Object.values(S.days).flatMap((x) => Object.values(x.meals).flat()).map((e) => plain(e.n)), seen = new Map(), turn = new Map();
    for (let i = 0; i < days; i++) {
      const dd = addDays(today(), i), d = planFor(dd);
      for (const [pm, slots] of Object.entries(d.meals)) {
        const ch = {};
        slots.forEach((s, j) => {
          const key = appMeal(pm) + s.r + (pm === 'sp2'), wk = weekDays(dd)[0];
          const ok = s.o.map((o, x) => ({ o, x, w: (matchStock(o.n, o.state) ? 100 : 0) + Math.min(50, eaten.filter((n) => n === plain(o.n)).length * 5) })).filter((c) => !c.o.lim || usedWeek(c.o, dd).length + (seen.get(plain(c.o.n) + wk) || 0) < c.o.lim).sort((a, b) => b.w - a.w || a.x - b.x);
          const k = Math.min(ok.length, s.r === 'p' && /pra|cena/.test(pm) ? 5 : /pra|cena/.test(pm) ? 3 : 2), t = turn.get(key) || 0; turn.set(key, t + 1); if (!k) return;
          ch[j] = ok[t % k].x; const o = s.o[ch[j]]; if (o.lim) seen.set(plain(o.n) + wk, (seen.get(plain(o.n) + wk) || 0) + 1);
        });
        const fx = planFx(d, pm, ch);
        slots.forEach((s, j) => { const o = s.o[ch[j]]; if (!o) return; const g = fxG(o, fx[s.r]); if (!g) return; for (const y of [o, ...(o.plus || [])]) need.set(y.n, { g: (need.get(y.n)?.g || 0) + (y === o ? g : y.g), state: y.state }); });
      }
    }
  } else
  for (let i = 0; i < days; i++) {
    const d = planFor(addDays(today(), i));
    for (const slots of Object.values(d.meals)) for (const s of slots) {
      if (s.r === 'x' || s.r === 'pr') continue;
      const o = s.o[i % s.o.length];
      need.set(o.n, { g: (need.get(o.n)?.g || 0) + o.g, state: o.state });
    }
  }
  const out = [];
  for (const [name, x] of need) {
    const have = S.pantry.filter((p) => p.qty > 0 && matchStock(name, x.state) && plain(p.name) === plain(matchStock(name, x.state).name)).reduce((a, p) => a + p.qty, 0);
    if (x.g - have > 0) out.push({ id: uid(), name, g: R(x.g - have), done: false, auto: true });
  }
  return out;
}
const qtyTxt = (g) => (g >= 1000 ? `${r1(g / 1000)} kg` : `${R(g)} g`);
function vSpesa() {
  const row = (x) => `<div class="tick${x.done ? ' done' : ''}"><button data-a="stick" data-v="${esc(x.id)}" aria-pressed="${x.done}"><span>${esc(x.name)}</span><b>${x.g ? qtyTxt(x.g) : ''}</b></button>${x.done ? `<button class="btn2" data-a="sstore" data-v="${esc(x.id)}">In dispensa</button>` : `<button class="ib" data-a="sdel" data-v="${esc(x.id)}" aria-label="Togli ${esc(x.name)}">✕</button>`}</div>`;
  const todo = S.shop.filter((x) => !x.done), done = S.shop.filter((x) => x.done);
  return `<div class="stack">${S.diet.plan.length ? `<div class="panel stack"><h3>Dal tuo piano</h3><p class="dim">Somma le porzioni, alterna le scelte e toglie ciò che hai già in dispensa.</p><div class="duo"><button class="btn" data-a="sgen" data-v="3">Per 3 giorni</button><button class="btn" data-a="sgen" data-v="7">Per 7 giorni</button></div></div>` : ''}
  <div class="row"><input id="sn" data-i="sn" aria-label="Nuovo articolo" placeholder="Aggiungi un articolo" autocomplete="off" style="flex:1"><button class="ib" data-a="sadd" aria-label="Aggiungi">+</button></div>
  ${todo.length ? `<div class="panel">${todo.map(row).join('')}</div>` : done.length ? '' : '<p class="dim">La lista è vuota.</p>'}
  ${done.length ? `<h3>Presi</h3><div class="panel">${done.map(row).join('')}</div>` : ''}
  ${S.diet.plan.length ? '<small>Carne, pesce, pasta e riso sono pesi a crudo.</small>' : ''}</div>`;
}
function vDispensa() {
  const left = (p) => (p.exp ? daysBetween(today(), p.exp) : null);
  const live = stock(), soon = live.filter((p) => p.exp && left(p) <= S.warn), rest = live.filter((p) => !soon.includes(p)), done = S.pantry.filter((p) => !(p.qty > 0));
  const when = (p) => { const n = left(p); if (p.qty <= 0) return ['off', 'finito']; if (n === null) return ['off', 'senza data']; if (n < 0) return ['bad', 'scaduto']; if (n === 0) return ['bad', 'oggi']; if (n === 1) return ['mid', 'domani']; if (n <= S.warn) return ['mid', `${n} giorni`]; return ['ok', n < 60 ? `${n} giorni` : fromIso(p.exp).toLocaleDateString('it-IT', { month: 'short', year: '2-digit' })]; };
  const row = (p) => { const [k, t] = when(p); return `<button class="item meal" data-a="pedit" data-v="${esc(p.id)}"><span>${esc(p.name)}<br><small>${r1(p.qty)} g${p.exp ? ', scadenza ' + fmt(p.exp) : ''}</small></span><em class="tag ${k}">${t}</em></button>`; };
  const group = (t, l) => (l.length ? `<div><h3>${t} (${l.length})</h3>${l.map(row).join('')}</div>` : '');
  return `<div class="stack"><button class="btn" data-a="scan" data-v="pantry">${ic('bar')}Scansiona una confezione</button><button class="btn2" data-a="pnew">Aggiungi a mano</button>
  ${S.pantry.length ? '' : '<p class="dim">Scansiona il codice a barre, di’ la scadenza e il prodotto entra qui. Quando lo usi in un pasto, la quantità scende da sola.</p>'}
  ${group('Da consumare presto', soon)}${group('In dispensa', rest)}${group('Finiti', done)}</div>`;
}
const mealCard = (s, extra = '') => { const t = totals(s.items); const inS = s.items.filter((e) => matchStock(e.n, e.state)).length;
  return `<div class="card"><div class="row"><div><h3>${esc(s.name)}</h3><small>${MEALS[s.meal]}, ${R(t.k)} kcal, ${macro(t)}</small></div><button class="plus" data-a="sedit" data-v="${esc(s.id)}" aria-label="Modifica ${esc(s.name)}">⋯</button></div><small>${esc(s.items.map((e) => `${e.n} ${r1(e.g)} g`).join(', '))}</small><small>${inS} di ${s.items.length} ingredienti in dispensa</small><div class="duo"><button class="btn2" data-a="use" data-v="${esc(s.id)}">Metti in oggi</button>${extra}</div></div>`; };
function vDieta() {
  const l = S.saved.filter((s) => s.days.includes(ui.dietDay)), o = S.saved.filter((s) => !s.days.includes(ui.dietDay));
  const D = S.diet.items, nb = D.filter((f) => !f.k).length;
  const X = S.diet, wn = X.start && X.weeks ? Math.floor(daysBetween(X.start, today()) / 7) + 1 : 0, wkd = weekDays(today());
  const lims = X.week.length ? [...new Map(X.plan.flatMap((d) => Object.values(d.meals).flat().flatMap((s) => s.o)).filter((o) => o.lim).map((o) => [plain(o.n), o])).values()] : [];
  const plan = X.week.length ? `<section class="panel stack"><div><h2>Il mio piano</h2><small>${wn ? (wn > X.weeks ? `Terminato il ${fmt(addDays(X.start, X.weeks * 7 - 1))}: chiedi l’aggiornamento` : `Settimana ${Math.max(1, wn)} di ${X.weeks}, fino al ${fmt(addDays(X.start, X.weeks * 7 - 1))}`) : esc(X.name)}</small></div>
      <div class="wk">${wkd.map((d, i) => { const t = protoOn(d) ? gtype(d) : X.week[i], p = X.plan.find((y) => y.type === t); return `<button class="${t}${d === today() ? ' now' : ''}" data-a="wk" data-v="${i}" aria-label="${DAYN[i]}, ${esc(p?.short || '')}"><b>${DAYN[i]}</b><i></i><span>${esc(p?.short || '')}</span><small style="font-size:11px">${S.goals[t].k}</small></button>`; }).join('')}</div><small>Ti alleni in un altro giorno? Tocca il giorno e cambialo.</small>
      <button class="btn" data-a="comp" data-v="">Componi un pasto</button><div class="duo"><button class="btn2" data-a="dview">Vedi il piano</button>${ui.hasPdf ? `<button class="btn2" data-a="pdf" data-v="${planFor(today()).page || 1}">${ic('doc')}Il PDF</button>` : ''}</div></section>
    ${lims.length ? `<section class="panel"><h3>Una volta a settimana</h3>${lims.map((o) => { const u = usedWeek(o, today()); return `<div class="item line"><span>${esc(o.n)}</span><em class="tag ${u.length > o.lim ? 'bad' : u.length ? 'mid' : 'ok'}">${u.length ? u.map((d) => DAYN[wd(d)]).join(', ') : 'libero'}</em></div>`; }).join('')}</section>` : ''}
    ${X.warns.length ? `<section class="panel stack"><h3>Da chiarire</h3>${X.warns.map((w) => `<p>${esc(w)}</p>`).join('')}</section>` : ''}
    <section class="panel stack"><h3>Indicazioni</h3><p>${[X.water && `Acqua ${String(X.water).replace('.', ',')} litri al giorno`, X.salt && `sale ${String(X.salt).replace('.', ',')} g`, X.steps && `almeno ${X.steps} passi`].filter(Boolean).join(', ')}.</p>${X.sup.map((x) => `<div><b>${esc(x.n)}</b><br><small>${esc(x.dose)}, ${esc(x.when.join(' e ').toLowerCase())}${x.note ? '. ' + esc(x.note) : ''}</small></div>`).join('')}<div class="duo"><button class="btn2" data-a="dload">Cambia dieta</button><button class="btn2" data-a="dwipe">Elimina</button></div></section>`
    : S.diet.plan.length ? `<div class="card"><h3>Il mio piano</h3><small>${S.diet.plan.length} giorni, con le tue alternative</small><button class="btn" data-a="comp" data-v="">Componi un pasto</button><button class="btn2" data-a="dview">Vedi il piano</button><div class="duo"><button class="btn2" data-a="dload">Cambia dieta</button><button class="btn2" data-a="dwipe">Elimina</button></div></div>`
    : D.length ? `<div class="card"><h3>${esc(S.diet.name || 'Il mio piano')}</h3><small>${D.length} alimenti: ${Object.entries(DGROUPS).map(([g, n]) => [n.toLowerCase(), D.filter((f) => f.grp === g).length]).filter(([, c]) => c).map(([n, c]) => `${c} ${n}`).join(', ')}</small>${nb ? `<small class="exp">${nb === 1 ? 'Un alimento è' : nb + ' alimenti sono'} senza calorie: aprilo per completarlo.</small>` : ''}<button class="btn" data-a="comp" data-v="">Componi un piatto</button><div class="duo"><button class="btn2" data-a="dlist">Vedi alimenti</button><button class="btn2" data-a="dload">Cambia dieta</button></div></div>`
    : `<div class="card"><h3>Parti dalla tua dieta</h3><p>Carica il PDF del nutrizionista: l’app ne ricava alimenti e grammi, e componi i piatti scegliendo carboidrati, proteine e grassi solo da lì.</p><button class="btn" data-a="dload">Carica la dieta</button></div>`;
  return `<div class="stack">${plan}<h2>Pasti salvati</h2><div class="chips">${DAYN.map((n, i) => `<button data-a="dday" data-v="${i}" aria-pressed="${i === ui.dietDay}" style="flex:1;padding:0">${n}</button>`).join('')}</div>
  ${!S.saved.length ? '<p class="dim">Registra un pasto del tuo piano nel diario, tocca «Salva» e scegli i giorni. Da lì lo rimetti con un tocco e trovi alternative con calorie simili.</p>' : ''}
  ${Object.keys(MEALS).flatMap((m) => l.filter((s) => s.meal === m)).map((s) => mealCard(s, `<button class="btn2" data-a="alt" data-v="${esc(s.id)}">Voglio altro</button>`)).join('')}
  ${S.saved.length && !l.length ? '<p class="dim">Nessun pasto assegnato a questo giorno.</p>' : ''}
  ${o.length ? `<h2>Altri pasti salvati</h2>${o.map((s) => mealCard(s)).join('')}` : ''}</div>`;
}
const SERR = { rete: 'Sei senza rete: riprovo da solo appena torna.', chiave: 'La chiave non è valida o è scaduta: creane una nuova e ricollega.', permesso: 'La chiave non ha i permessi giusti: servono Contents e Workflows in scrittura.', archivio: 'Non trovo l’archivio «nutrilens-dati». Crealo al passo 1 e controlla che la chiave possa usarlo.', pubblico: 'L’archivio è pubblico: rendilo privato prima di collegarlo.', formato: 'Questa non sembra una chiave GitHub: inizia con github_pat_.', nopush: 'Qui le notifiche non sono disponibili. Apri l’app dall’icona nella schermata Home.', negato: 'Notifiche non permesse. Attivale in Impostazioni, Notifiche, NutriLens 2.', conflitto: 'Due dispositivi hanno scritto insieme. Riprova.', server: 'GitHub non risponde come previsto. Riprova più tardi.' };
const REPO_URL = 'https://github.com/new?name=nutrilens-dati&visibility=private&description=Dati%20di%20NutriLens';
const TOK_URL = 'https://github.com/settings/personal-access-tokens/new?name=NutriLens&description=Dati%20e%20avvisi%20di%20NutriLens&expires_in=366&contents=write&workflows=write';
function vSync() {
  const s = SYNC.state;
  if (window.claude) return '<h2>Salvataggio e dispositivi</h2><p class="dim">Funziona solo dall’app aperta dal tuo indirizzo GitHub, non dentro Claude.</p>';
  if (!s) return `<h2>Salvataggio e dispositivi</h2><div class="panel stack"><p>I dati ora stanno solo qui. Collegando un archivio privato si salvano fuori dall’app, con una copia al giorno, e restano uguali su tutti i tuoi dispositivi.</p>
    <a class="btn2" href="${REPO_URL}" target="_blank" rel="noopener">1. Crea l’archivio privato</a><a class="btn2" href="${esc(TOK_URL)}" target="_blank" rel="noopener">2. Crea la chiave</a>
    <label>3. Incolla la chiave<input id="tok" type="password" autocomplete="off" placeholder="github_pat_…"></label><button class="btn" data-a="sconn" ${ui.sbusy ? 'disabled' : ''}>${ui.sbusy ? 'Collego…' : 'Collega'}</button>${ui.smsg ? `<p class="warn" role="alert">${esc(ui.smsg)}</p>` : ''}</div>`;
  const at = s.at ? new Date(s.at).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  return `<h2>Salvataggio e dispositivi</h2><div class="panel stack"><p id="sst"><b>${s.busy ? 'Sincronizzo…' : s.err ? 'Non sincronizzato' : 'Tutto salvato'}</b><br><small>${s.err ? esc(SERR[s.err] || SERR.server) + ' ' : ''}${at ? 'Ultima volta: ' + at : ''}</small></p>
    <div class="duo"><button class="btn2" data-a="snow">Sincronizza ora</button><button class="btn2" data-a="scopies">Torna a un giorno</button></div>
    <h3>Notifiche di scadenza</h3><p class="dim">${s.push ? 'Attive su questo dispositivo: 7, 3 e 1 giorno prima, di mattina.' : 'Un avviso 7, 3 e 1 giorno prima di ogni scadenza.'}</p>
    ${s.push ? '<div class="duo"><button class="btn2" data-a="ptest">Invia una prova</button><button class="btn2" data-a="poff">Disattiva</button></div>' : `<button class="btn" data-a="pon" ${ui.sbusy ? 'disabled' : ''}>${ui.sbusy ? 'Attivo…' : 'Attiva le notifiche'}</button>`}
    ${ui.smsg ? `<p class="warn" role="status">${esc(ui.smsg)}</p>` : ''}<button class="btn2" data-a="sdis">Scollega questo dispositivo</button></div>`;
}
function vAltro() {
  const w = weekStats(S.days, today()), mx = Math.max(1, ...w.list.map((x) => x.k)), ps = photoScore(S.days);
  const gs = (t, n) => `<div class="card"><h3>${n}</h3><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${[['k', 'kcal'], ['p', 'Prot.'], ['c', 'Carb.'], ['f', 'Grassi']].map(([k, l]) => `<label>${l}<input id="g-${t}-${k}" inputmode="numeric" data-c="goal" data-t="${t}" data-k="${k}" value="${S.goals[t][k]}"></label>`).join('')}</div></div>`;
  return `<div class="stack">${vSync()}<h2>${w.avg === null ? 'Servono giornate complete per una media' : `${R(w.avg)} kcal in media`}</h2><p class="dim">${w.n} giornate complete su 6. Oggi e i giorni senza colazione, pranzo o cena sono in chiaro e non contano.</p>
  <div class="bars">${w.list.map((x) => `<div class="${x.full ? '' : 'no'}"><span>${R(x.k) || ''}</span><i style="height:${R(x.k / mx * 115)}px"></i><span>${DAYN[wd(x.d)]}</span></div>`).join('')}</div>
  <h2>Quanto ci prende la foto</h2><p>${ps ? `Su <b>${ps.n}</b> ${ps.n === 1 ? 'alimento pesato' : 'alimenti pesati'}, i grammi letti dalla foto sbagliano in media del <b>${R(ps.mae)}%</b> (${ps.bias < 0 ? 'di solito per difetto' : 'di solito per eccesso'}).` : 'Dopo una foto, correggi i grammi con la bilancia e tocca «Pesato»: qui vedrai l’errore reale.'}</p>
  <h2>Obiettivi</h2>${S.diet.week.length ? S.diet.plan.map((p) => gs(p.type, esc(p.label))).join('') : gs('base', 'Base') + gs('on', 'Giornata ON') + gs('off', 'Giornata OFF')}
  <h2>Ricerca online</h2><label>Chiave gratuita USDA (facoltativa)<input id="usda" data-c="usda" autocomplete="off" value="${esc(S.usda)}"></label><small>Senza chiave le ricerche USDA sono poche ogni ora. <a href="https://fdc.nal.usda.gov/api-key-signup" target="_blank" rel="noopener">Richiedi la chiave</a></small>
  <h2>Aspetto</h2><div class="chips">${[['light', 'Chiaro'], ['dark', 'Scuro'], ['auto', 'Come il telefono']].map(([k, n]) => `<button data-a="theme" data-v="${k}" aria-pressed="${S.theme === k}">${n}</button>`).join('')}</div>
  <h2>Avviso scadenze</h2><div class="chips">${[1, 3, 7, 14].map((n) => `<button data-a="warn" data-v="${n}" aria-pressed="${S.warn === n}">${n} ${n === 1 ? 'giorno' : 'giorni'}</button>`).join('')}</div>
  <h2>Copia su file</h2><p class="dim">Un file da tenere dove vuoi, comprese le foto dei pasti. ${S.backup ? 'Ultima: ' + fmt(S.backup) + '.' : ''}</p>
  <div class="duo"><button class="btn2" data-a="export">Crea copia</button><button class="btn2" data-a="importask">Ripristina copia</button></div><input id="imp" type="file" accept="application/json,.json" hidden data-c="import">
  <h2>Foto del piatto</h2><button class="btn2" data-a="howto">Istruzioni per il Comando Rapido</button>
  <p class="dim">Valori nutrizionali medi indicativi; quelli dei prodotti confezionati arrivano da Open Food Facts (licenza ODbL) e possono contenere errori: confrontali con l’etichetta. Versione 17.</p></div>`;
}
function render() {
  $('#head>div').innerHTML = head();
  $('#main').innerHTML = (noStore ? '<div class="warn" style="margin-bottom:12px">Questo browser non salva i dati: tutto andrà perso alla chiusura.</div>' : '') + (broken ? '<div class="warn" style="margin-bottom:12px">I dati salvati erano illeggibili. Ne ho tenuto una copia e sono ripartito da zero: usa «Ripristina copia».</div>' : '') + { oggi: vOggi, spesa: vSpesa, dispensa: vDispensa, dieta: vDieta, altro: vAltro }[ui.tab]();
  const n = (t, i, l, badge) => `<button data-a="tab" data-v="${t}" ${ui.tab === t ? 'aria-current="page"' : ''}><span>${ic(i)}${badge ? `<em>${badge}</em>` : ''}</span>${l}</button>`;
  $('#nav').innerHTML = n('oggi', 'book', 'Diario') + n('dispensa', 'box', 'Dispensa', stock().filter((p) => p.exp && daysBetween(today(), p.exp) <= S.warn).length) + `<button class="go" data-a="add" data-v="" aria-label="Aggiungi un alimento">${ic('add')}</button>` + n('spesa', 'cart', 'Spesa', S.shop.filter((x) => !x.done).length) + n('dieta', 'doc', 'Dieta');
  document.documentElement.dataset.theme = S.theme === 'auto' ? '' : S.theme;
}
let tm;
function toast(t, undo) {
  const e = $('#toast'); e.innerHTML = `<span>${esc(t)}</span>${undo ? '<button>Annulla</button>' : ''}`; e.hidden = false;
  const b = $('button', e); if (b) b.onclick = () => { S = normal(JSON.parse(undo)); save(); render(); e.hidden = true; };
  clearTimeout(tm); tm = setTimeout(() => { e.hidden = true; }, undo ? 7000 : 4500);
}
const snap = () => JSON.stringify(S);

// ---------- finestre ----------
const dlg = $('#dlg');
let stream = null, loop = 0;
const stopCam = () => { clearTimeout(loop); stream?.getTracks().forEach((t) => t.stop()); stream = null; const v = $('#vid'); if (v) { v.pause(); v.srcObject = null; } };
function close() { stopCam(); stopRec(); ui.sheet = null; if (ui.pnew) { ui.pnew = null; ui.pdoc = null; ui.imp = null; pdfCheck(); } if (dlg.open) dlg.close(); if (SYNC.state) setTimeout(() => SYNC.settle(HOST), 0); }
function sheet(s) { stopCam(); ui.sheet = s; draw(); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
const top = (t) => `<div class="row"><h2>${esc(t)}</h2><button class="x" data-a="close" aria-label="Chiudi">✕</button></div>`;
const msg = (m) => m ? `<div class="warn" role="alert">${esc(m)}</div>` : '';
function draw() { const s = ui.sheet; if (s) dlg.innerHTML = `<div class="sh">${V[s.t](s)}</div>`; }
const nutFields = (f) => `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${[['k', 'kcal'], ['p', 'Prot.'], ['c', 'Carb.'], ['f', 'Grassi']].map(([k, l]) => `<label>${l}<input id="n-${k}" inputmode="decimal" data-i="${k}" value="${esc(f[k])}"></label>`).join('')}</div>`;

function results(q) {
  const w = toks(q);
  const mk = (o, src, sub) => ({ o, src, sub });
  const P = stock().map((p) => mk({ ...p, pid: p.id, por: p.por || 100 }, 'p', `in dispensa, restano ${r1(p.qty)} g`));
  if (!w.length) {
    const seen = new Set(), rec = [];
    for (const d of Object.keys(S.days).sort().reverse().slice(0, 21)) for (const m of Object.values(S.days[d].meals)) for (const e of m) {
      const k = plain(e.n) + e.state; if (seen.has(k) || rec.length >= 12) continue; seen.add(k); rec.push(mk({ name: e.n, k: e.k, p: e.p, c: e.c, f: e.f, state: e.state, por: e.g }, 'r', `ultima volta ${r1(e.g)} g`));
    }
    return [...P.slice(0, 6), ...rec];
  }
  const raw = plain(q).split(/[^a-z0-9]+/).filter((x) => x && !STOP.has(x)).map(stem);
  const ok = (t) => { const n = plain(t).split(/[^a-z0-9]+/); return raw.every((x) => n.some((y) => y.startsWith(x))); };
  // Prima chi si chiama proprio così, poi chi contiene la parola intera, poi chi comincia soltanto allo stesso modo.
  const pq = plain(q).trim(), sc = (f) => { const n = plain(f.name), l = n.split(/[^a-z0-9]+/).map(stem), all = (t) => raw.every((x) => t.includes(x)); return n === pq ? 0 : all(l) && l[0] === raw[0] ? 1 : all(l) ? 2 : f.al?.some((x) => plain(x) === pq) ? 3 : ok(f.name) ? 4 : 5; };
  const rank = (l) => l.map((f, i) => [sc(f), i, f]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map((x) => x[2]);
  return [...P.filter((x) => ok(x.o.name)), ...rank(S.mine.filter((f) => ok(f.name))).map((f) => mk(f, 'm', 'tuo prodotto')), ...rank(FOODS.filter((f) => ok(f.name + ' ' + f.al.join(' ')))).map((f) => mk(f, 't', `${f.k} kcal per 100 g`))].slice(0, 40);
}
let found = [];
const rlist = () => {
  const q = String(ui.sheet.q || '').trim(), o = ui.sheet.online?.q === q ? ui.sheet.online : null;
  found = [...results(q), ...(o?.list || [])];
  const row = (x, i) => `<button class="item line" data-a="pick" data-v="${i}"><span>${esc(x.o.name)}<br><small>${esc(x.sub)}</small></span><b>+</b></button>`;
  const local = found.filter((x) => x.src !== 'w'), n = local.length;
  let h = local.map(row).join('') || `<p class="dim">${q ? 'Non è nell’elenco del telefono.' : 'Scrivi cosa hai mangiato.'}</p>`;
  if (q.length < 2) return h;
  h += `<div class="stack" style="margin-top:12px">`;
  if (!o) h += `<button class="btn" data-a="online">${ic('search')}Cerca online</button>`;
  else if (o.busy) h += '<p class="dim" role="status">Sto cercando…</p>';
  else {
    if (o.list.length) h += `<div><h3>Dalla rete</h3>${o.list.map((x, i) => row(x, n + i)).join('')}<small>Dati da confrontare con l’etichetta.</small></div>`;
    else h += `<p class="warn" role="status">${o.down.length === 2 ? 'Qui non riesco a collegarmi alle banche dati. Apri una fonte, copia i valori e incollali qui.' : 'Nessun risultato. Prova con meno parole.'}</p>`;
    if (o.list.length && o.down.length) h += `<small>${esc(o.down.join(' e '))} non ha risposto.</small>`;
  }
  return h + `<div><small>Apri una fonte</small><div class="duo">${ONLINE.links(q).map(([t, u]) => `<a class="btn2" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`).join('')}</div></div><small>Copia i valori dalla pagina, torna qui e tocca:</small><button class="btn2" data-a="nupaste">${ic('copy')}Incolla i valori trovati</button></div>`;
};
let lastOnline = 0;
async function searchOnline() {
  const s = ui.sheet, q = String(s?.q || '').trim();
  if (s?.t !== 'add' || q.length < 2 || (s.online?.q === q && (s.online.busy || s.online.list.length))) return;
  const wait = 6000 - (Date.now() - lastOnline);
  if (wait > 0) return toast(`Aspetta ${Math.ceil(wait / 1000)} secondi: le banche dati limitano le richieste.`);
  lastOnline = Date.now();
  s.online = { q, busy: true, list: [], down: [] }; $('#res').innerHTML = rlist();
  const out = await ONLINE.search(q, S.usda);
  s.online = { q, ...out }; if (ui.sheet === s) $('#res').innerHTML = rlist();
}
const mealSel = (m) => `<label>Pasto<select id="meal" data-c="meal">${Object.entries(MEALS).map(([k, n]) => `<option value="${k}" ${k === m ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;

// Calcola una porzione aperta, sempre a partire da ciò che è scritto nel campo.
// Il peso scritto è quello dell'intero piatto. Si mangia la parte indicata (porzioni mangiate su porzioni fatte), il resto va in dispensa.
const pcalc = (s) => { const tot = r1(s.unit === 'pz' ? num(s.qty) * s.f.pz : num(s.qty)), np = Math.max(1, num(s.np) || 1), mp = Math.max(0, num(s.mp)); const g = r1(tot * mp / np); return { tot, g, rest: r1(Math.max(0, tot - g)), t: totals([{ ...s.f, g, est: s.est }]) }; };
// Il resto di un piatto torna in dispensa: stesso alimento se c'è già, altrimenti una voce nuova senza scadenza.
function toPantry(f, qty) {
  const name = String(f.name || f.n || 'Alimento').slice(0, 80), st = f.state === 'crudo' || f.state === 'cotto' ? f.state : '';
  const hit = S.pantry.find((p) => plain(p.name) === plain(name) && (p.state || '') === st && !p.exp);
  if (hit) { hit.qty = r1(hit.qty + qty); return; }
  S.pantry.push({ id: uid(), name, code: '', ...cleanN(f), state: st, por: 0, pz: 0, qty: r1(qty), exp: '' });
}
function pout(s) {
  const { g, tot, rest, t } = pcalc(s), p = s.f.pid && S.pantry.find((x) => x.id === s.f.pid), have = p ? r1(p.qty + (s.old?.pid === p.id ? s.old.used || 0 : 0)) : 0;
  const made = rest > 0 && (!p || tot > have);
  return `<p style="font-size:20px"><b>${R(t.k)} kcal</b>${s.unit === 'pz' ? ` <span class="dim">(${g} g)</span>` : ''}<br><small>${macro(t)}${s.est ? ', ' + range(t) : ''}</small></p>
  ${made ? `<small>Ne mangi ${g} g su ${tot} g: ${rest} g vanno in dispensa.</small>` : ''}
  ${p && !made ? `<small>${g > have ? `In dispensa ne risultano solo ${have} g.` : `In dispensa ne resteranno ${r1(have - g)} g.`}</small>` : ''}
  ${g && (g < 3 || g > 900) ? '<div class="warn">Quantità insolita: controlla se intendevi pezzi o grammi.</div>' : ''}`;
}
// Un solo comando: prende l'immagine dagli appunti, dove la mette l'app. Testo fisso e senza variabili, l'unica forma che si è dimostrata affidabile.
const CMD = 'Analizza piatto';
const MAKE = `Crea un comando chiamato "${CMD}" che:
1. ottiene il contenuto degli appunti, che è un'immagine
2. la ridimensiona a 1024 pixel di larghezza
3. passa l'immagine ridimensionata all'azione "Usa modello", con il modello cloud, e questa richiesta:
"${PLATE.fixed}"
4. copia la risposta negli appunti`;
const RUN = `shortcuts://run-shortcut?name=${encodeURIComponent(CMD)}`;
// Unisce le foto dello stesso pasto e scrive sotto le misure utili a stimare i pesi.
async function buildShot(files, note) {
  const ims = [];
  for (const f of [...files].slice(0, 4)) { const u = URL.createObjectURL(f), im = new Image(); im.src = u; await im.decode(); ims.push(im); URL.revokeObjectURL(u); }
  const n = ims.length, cols = n > 1 ? 2 : 1, w = 1024 / cols, hs = ims.map((im) => R(w * im.naturalHeight / im.naturalWidth)), rows = [];
  for (let i = 0; i < n; i += cols) rows.push(Math.max(...hs.slice(i, i + cols)));
  const c = document.createElement('canvas'), top = rows.reduce((x, y) => x + y, 0); c.width = 1024; c.height = top + 56;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  ims.forEach((im, i) => g.drawImage(im, (i % cols) * w, rows.slice(0, Math.floor(i / cols)).reduce((x, y) => x + y, 0), w, hs[i]));
  g.fillStyle = '#000'; g.font = 'bold 30px sans-serif'; g.fillText(note, 16, top + 38, 992);
  return { url: c.toDataURL('image/jpeg', 0.7), blob: await new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('png'))), 'image/png')) };
}
const shotNote = (n) => `${MEALS[ui.pm || mealNow()]}. ${S.plate ? `Piatto largo ${S.plate} cm. ` : ''}Forchetta 20 cm.${n > 1 ? ` ${n} foto dello stesso pasto.` : ''}`;
async function makeShot(s) {
  s.busy = true; s.msg = ''; redraw();
  try { s.shot = await buildShot(s.files, shotNote(s.files.length)); } catch { s.shot = null; s.files = null; s.msg = 'Non riesco ad aprire questa foto. Prova con un’altra.'; }
  s.busy = false; if (ui.sheet === s) redraw();
}
const dfood = (f) => { const own = !f.ref && S.mine.find((x) => x.k && plain(x.name) === plain(f.name)); if (own) return { ...own, partial: false }; const h = f.ref ? { food: FOODS.find((x) => x.name === f.ref) } : lookup(f.name, f.state, FOODS); return h?.food ? { ...h.food, partial: h.partial } : num(f.k100) ? { name: '', k: num(f.k100), p: 0, c: 0, f: 0, own: true } : null; };
// Voci di diario di un alimento della foto: intero, oppure base a crudo più condimento.
function dparts(f) {
  const l = PLATE.split(f, FOODS);
  if (l) return l.map((x) => { const p = matchStock(x.n, x.state); return { ...cleanN(p || x.food), n: p ? p.name : x.n, g: x.g, state: x.state, est: x.est, pid: p?.id, gp: 0 }; });
  const h = dfood(f); if (!h || !f.g) return [];
  const st = h.state || f.state, p = h.partial ? null : matchStock(f.name, st);
  return [{ ...cleanN(p || h), n: f.name, g: f.g, state: st, est: !f.weighed, pid: p?.id, gp: f.gp }];
}
const dents = () => S.draft.list.flatMap(dparts).concat(S.draft.oil ? [{ k: 884, p: 0, c: 0, f: 100, g: S.draft.oil, est: true }] : []);
// Quanta pasta pesi di solito, a crudo: dall'ultima volta che l'hai scritta.
function usualRaw(name) {
  const head = dish(name).head;
  for (const d of Object.keys(S.days).sort().reverse().slice(0, 60)) for (const m of Object.values(S.days[d].meals)) for (const e of m) {
    if (e.k < 300 || e.g < 30 || e.g > 250) continue;
    if (head === 'past' ? dish(e.n).head === 'past' && lookup(e.n, 'crudo', FOODS)?.food.name.startsWith('Pasta') : /^riso\b/.test(plain(e.n))) return R(e.g);
  }
  return 0;
}
function dportion(f, i) {
  const p = f.weighed ? null : PLATE.primo(f.name, FOODS); if (!p) return '';
  const u = usualRaw(f.name), l = [...new Set([u, 60, 80, 100, 120].filter(Boolean))].slice(0, 5), sg = f.sg ?? p.usual;
  return `<h3>Quanto pesava a crudo?</h3><div class="chips">${l.map((g) => `<button data-a="draw0" data-n="${i}" data-v="${g}" aria-pressed="${f.raw === g}">${g === u ? `Come al solito, ${g} g` : g + ' g'}</button>`).join('')}<button data-a="draw0" data-n="${i}" data-v="0" aria-pressed="${!f.raw}">Non so</button></div>
  ${f.raw ? `<div class="duo"><label>A crudo, g<input id="dr${i}" inputmode="decimal" data-i="dr" data-n="${i}" value="${f.raw}"></label>${p.sauce ? `<label>${esc(p.sauce.name)}, g<input id="ds${i}" inputmode="decimal" data-i="ds" data-n="${i}" value="${sg}"></label>` : ''}</div>${p.missing ? `<small class="exp">Condimento non contato: ${esc(p.missing)}. Aggiungilo come alimento.</small>` : ''}` : ''}`;
}
const dtot = () => { const t = totals(dents()); return `<b style="font-size:30px">${R(t.k)} kcal</b><br><small>${range(t)}<br>${macro(t)}</small>`; };
const dinfo = (f) => { const l = f.raw && PLATE.primo(f.name, FOODS) ? dparts(f) : null; if (l) return l.map((x) => `${x.n} ${r1(x.g)} g${x.pid ? ' (dispensa)' : ''}, ${R(x.k * x.g / 100)} kcal`).join(' + '); const h = dfood(f); return !h ? 'Non è in tabella: scrivi le kcal per 100 g o cambia nome.' : h.own ? 'Solo calorie: macro non disponibili.' : `${R(h.k * f.g / 100)} kcal con i valori di: ${h.name}`; };
const dalt = (f, i) => { const h = f.raw ? null : dfood(f); if (!h?.partial) return ''; const l = PLATE.near(f.name, h.name, FOODS); return `<p class="warn">Uso i valori di <b>${esc(h.name)}</b>. È giusto?</p><div class="chips"><button data-a="dref" data-n="${i}" data-v="${esc(h.name)}">Sì</button>${l.map((n) => `<button data-a="dref" data-n="${i}" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</div>`; };
const dfrom = (f) => { const h = !f.raw && dfood(f); return h && h.por && !f.weighed && f.gp && (f.g < h.por * .7 || f.g > h.por * 1.6) ? `<small>Porzione abituale: ${h.por} g. <button data-a="dpor" data-n="${S.draft.list.indexOf(f)}" data-v="${h.por}" style="text-decoration:underline">Usa questa</button></small>` : ''; };

// ---------- dieta ----------
const dsrc = (s) => s.src === 'imp' ? ui.imp.items : S.diet.items;
const planDay = () => planFor(ui.d).n;
const appMeal = (pm) => ({ col: 'colazione', pra: 'pranzo', cena: 'cena' })[pm] || 'spuntini';
const pDayOf = (s) => S.diet.plan.find((d) => d.n === s.day) || S.diet.plan[0];
const pslots = (s) => pDayOf(s).meals[s.pm] || [];
function planOpen(day, pm) {
  const d = S.diet.plan.find((x) => x.n === day) || S.diet.plan[0], h = new Date().getHours();
  if (!pm || !d.meals[pm]) pm = [pm, h < 10 ? 'col' : h < 12 ? 'sp1' : h < 15 ? 'pra' : h < 19 ? 'sp2' : 'cena', ...Object.keys(PMEALS)].find((k) => d.meals[k]);
  const sel = {}; d.meals[pm].forEach((s, j) => { if (s.o.length === 1) sel[j] = { 0: String(s.o[0].g) }; });
  sheet({ t: 'plan', day: d.n, pm, sel, est: false });
}
const pitems = (s) => Object.entries(s.sel).flatMap(([j, m]) => Object.entries(m).map(([i, g]) => { const o = pslots(s)[j].o[i]; return [o, ...(o.plus || [])].map((y) => ({ n: y.n, k: y.k, p: y.p, c: y.c, f: y.f, state: y.state, g: y === o ? num(g) : r1(y.g * num(g) / o.g), est: !!s.est })); })).flat().filter((f) => f.g);
function ptot(s) {
  const t = totals(pitems(s)), x = peek(ui.d), left = R(goalOf(ui.d).k - totals(Object.values(x.meals).flat()).k - t.k);
  return `<b style="font-size:24px">${R(t.k)} kcal</b> <small>${macro(t)}<br>${left < 0 ? `Supera l’obiettivo di ${-left} kcal` : `Poi ti restano ${left} kcal`}</small>`;
}
const citems = (s) => Object.entries(s.sel).map(([i, g]) => ({ ...S.diet.items[i], g: num(g), est: !!s.est })).filter((f) => f.g);
function ctot(s) {
  const t = totals(citems(s)), x = peek(ui.d), left = R(goalOf(ui.d).k - totals(Object.values(x.meals).flat()).k - t.k);
  return `<b style="font-size:28px">${R(t.k)} kcal</b><br><small>${macro(t)}. ${left < 0 ? `Supera l’obiettivo di ${-left} kcal` : `Poi restano ${left} kcal`}</small>`;
}
// Il PDF resta solo su questo dispositivo: non entra nell'archivio sincronizzato né nelle copie.
const PDB = {
  open: () => new Promise((ok, no) => { const r = indexedDB.open('nutrilens2-pdf', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }),
  async run(mode, f) { const db = await PDB.open(); try { return await new Promise((ok, no) => { const t = db.transaction('f', mode), q = f(t.objectStore('f')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); } finally { db.close(); } },
  get: () => PDB.run('readonly', (s) => s.get('dieta')), put: (b) => PDB.run('readwrite', (s) => s.put(b, 'dieta')), del: () => PDB.run('readwrite', (s) => s.delete('dieta')),
};
const pdfCheck = async () => { try { ui.hasPdf = !!(await PDB.get()); } catch { ui.hasPdf = false; } };
async function paintPdf() {
  const s = ui.sheet; if (s?.t !== 'pdf') return; const id = s.job = (s.job || 0) + 1, live = () => ui.sheet === s && s.job === id;
  try {
    if (!ui.pdoc) { await loadPdf(); const b = ui.pnew || await PDB.get(); if (!b) throw new Error('vuoto'); ui.pdoc = await window.PDFOPEN(new Uint8Array(b).slice()); }
    s.n = ui.pdoc.numPages; if (!live()) return;
    const pg = await ui.pdoc.getPage(Math.min(s.p, s.n)), w = ($('#pv').clientWidth || 340) * s.z, v0 = pg.getViewport({ scale: 1 }), dpr = Math.min(3, devicePixelRatio || 1, 2600 / w), vp = pg.getViewport({ scale: w / v0.width * dpr }), c = document.createElement('canvas');
    c.width = R(vp.width); c.height = R(vp.height); c.style.width = w + 'px'; c.style.height = R(w * v0.height / v0.width) + 'px';
    await pg.render({ canvas: c, canvasContext: c.getContext('2d'), viewport: vp }).promise; if (!live()) return;
    draw(); $('#pv').replaceChildren(c);
  } catch (e) { if (live()) { s.msg = e.message === 'vuoto' ? 'Il PDF non è su questo dispositivo: ricaricalo da «Cambia dieta».' : 'Non riesco a mostrare questa pagina.'; draw(); } }
}
const pdfList = (o) => [...(o.pages?.week ? [['Settimana', o.pages.week]] : []), ...o.plan.filter((d) => d.page).map((d) => [d.short, d.page]), ...(o.pages?.sup ? [['Integratori', o.pages.sup]] : [])];
let pdfLib = null;
const loadPdf = () => pdfLib ||= new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'pdf.js'; e.onload = ok; e.onerror = () => { pdfLib = null; e.remove(); no(new Error('lib')); }; document.head.append(e); });
async function readDiet(file, s) {
  const fail = (m) => { if (ui.sheet === s) { s.busy = false; s.msg = m; draw(); } };
  s.busy = true; s.msg = ''; draw();
  try {
    let rows, pages;
    if (/\.txt$/i.test(file.name) || file.type === 'text/plain') rows = textRows(await file.text());
    else {
      const data = new Uint8Array(await file.arrayBuffer());
      if (String.fromCharCode(...data.slice(0, 1024)).indexOf('%PDF') < 0) return fail('Questo file non è un PDF. Se è un Word o una pagina web, esportalo come PDF.');
      await loadPdf(); const keep = data.slice(); pages = await window.PDFREAD(data); rows = pages.flatMap(pdfRows); if (ui.sheet === s) { ui.pnew = keep; ui.pdoc = null; ui.hasPdf = true; }
    }
    if (ui.sheet !== s) return;
    if (rows.flat().reduce((n, c) => n + c.t.length, 0) < 30) return fail('Questo PDF è una scansione, senza testo. Fai uno screenshot della pagina, aprilo in Foto, tieni premuto sul testo, copia tutto e incollalo qui sotto.');
    showDiet(rows, file.name.replace(/\.[^.]+$/, ''), s, pages);
  } catch (e) { fail(e?.name === 'PasswordException' ? 'Il PDF è protetto da password: salvane una copia senza password.' : e?.message === 'lib' ? 'Non riesco a caricare il lettore PDF: controlla la connessione e riprova.' : 'Non riesco a leggere questo PDF. Prova a copiarne il testo e incollarlo qui sotto.'); }
}
function showDiet(rows, name, s, pages) {
  const P = pages && PROTO.parse(pages);
  if (P) { ui.imp = { name, ...P, warns: P.warn, plan: planDays(P.days) }; return sheet({ t: 'dprev', src: 'imp', i: 0 }); }
  const days = parsePlan(rows);
  if (days.length > 1) { ui.imp = { name, plan: planDays(days) }; return sheet({ t: 'dprev', src: 'imp', i: 0 }); }
  const items = parseDiet(rows, FOODS).map(ditem);
  if (!items.length) { s.busy = false; s.msg = 'Non trovo alimenti con i grammi. Servono righe come «Pasta integrale 80 g».'; return draw(); }
  ui.imp = { name, items }; sheet({ t: 'dlist', src: 'imp' });
}

const V = {
  sdis: () => `${top('Scollegare?')}<p>Questo dispositivo smette di sincronizzarsi e di ricevere avvisi. I dati restano qui e nell’archivio.</p><button class="btn" data-a="sdisgo">Scollega</button><button class="btn2" data-a="close">Annulla</button>`,
  copies: (s) => `${top('Torna a un giorno')}${msg(s.msg)}<p class="dim">Una copia al giorno. Sceglierne una sostituisce i dati di oggi su tutti i dispositivi.</p>${!s.list && !s.msg ? '<p role="status">Carico…</p>' : ''}${(s.list || []).map((d) => `<button class="item line" data-a="scopy" data-v="${d}"><span>${fmt(d)}</span>${ic('chev')}</button>`).join('')}`,
  nutri: (s) => { const t = nutriText(s); return `${top('Per il nutrizionista')}<div class="chips">${[...(s.meal ? [['meal', MEALS[s.meal]]] : []), ['day', ui.d === today() ? 'Oggi' : dlabel(ui.d)], ['week', 'Ultimi 7 giorni']].map(([k, n]) => `<button data-a="nscope" data-v="${k}" aria-pressed="${s.scope === k}">${esc(n)}</button>`).join('')}</div>
    <textarea id="nt" rows="9" readonly aria-label="Testo per il nutrizionista">${esc(t || 'Ancora niente da scrivere.')}</textarea><div class="duo"><button class="btn" data-a="ncopy" ${t ? '' : 'disabled'}>Copia</button>${navigator.share ? `<button class="btn2" data-a="nshare" ${t ? '' : 'disabled'}>Invia</button>` : ''}</div>`; },
  meal: (s) => { const x = peek(ui.d), l = x.meals[s.meal] || [], t = totals(l), y = peek(addDays(ui.d, -1)).meals[s.meal];
    return `${top(MEALS[s.meal])}${x.photo?.[s.meal] ? `<img class="cover big" src="${x.photo[s.meal]}" alt="Foto di ${MEALS[s.meal]}">` : ART(s.meal, 'big')}
    <p><b class="num">${R(t.k)} kcal</b><br><small>${macro(t)}${l.some((e) => e.est) ? ', ' + range(t) : ''}</small></p>
    ${l.length && s.meal !== 'spuntini' ? `<div class="row when"><label for="mt">Ora del pasto</label><input id="mt" type="time" data-c="mtime" value="${x.time?.[s.meal] || ''}"><button class="btn2" data-a="tnow">Adesso</button></div>` : ''}
    <div>${l.map((e) => `${s.meal === 'spuntini' ? `<div class="row when"><label for="t${esc(e.id)}">Ora</label><input id="t${esc(e.id)}" type="time" data-c="etime" data-v="${esc(e.id)}" value="${e.t || ''}"></div>` : ''}<button class="item line" data-a="edit" data-m="${s.meal}" data-v="${esc(e.id)}"><span>${esc(e.n)}<br><small>${r1(e.g)} g${e.est ? ' stimati' : ''}${e.pid ? ', dalla dispensa' : ''}</small></span><span class="r">${R(e.k * e.g / 100)} kcal</span></button>`).join('') || '<p class="dim">Ancora niente.</p>'}</div>
    <button class="btn" data-a="add" data-v="${s.meal}">Aggiungi</button>${l.length ? `<button class="btn2" data-a="nutri" data-v="${s.meal}">Testo per il nutrizionista</button>` : ''}
    <div class="duo">${l.length ? `<button class="btn2" data-a="keep" data-v="${s.meal}">Salva nella dieta</button>` : y?.length ? `<button class="btn2" data-a="again" data-v="${s.meal}">Ripeti, ${R(totals(y).k)} kcal</button>` : ''}<label class="btn2 file">${x.photo?.[s.meal] ? 'Cambia foto' : 'Metti una tua foto'}<input type="file" accept="image/*" data-c="cover" hidden></label>${x.photo?.[s.meal] ? `<button class="btn2" data-a="nophoto">Togli la foto</button>` : ''}</div>`; },
  dload: (s) => `${top('Carica la dieta')}${msg(s.msg)}<label class="btn" style="font-size:16px;color:var(--onact)">${s.busy ? 'Leggo il PDF…' : 'Scegli il PDF'}<input type="file" accept="application/pdf,.pdf,.txt" data-c="dietfile" hidden></label>
    <p class="dim">Il file viene letto sul telefono e non viene inviato a nessuno.</p><label>Oppure incolla il testo della dieta<textarea id="lt" rows="7" data-i="lt" placeholder="Pranzo&#10;Pasta integrale 80 g oppure riso 80 g&#10;Petto di pollo 150 g&#10;Olio extravergine 10 g">${esc(s.lt || '')}</textarea></label><button class="btn2" data-a="dparse">Leggi il testo</button>`,
  dlist: (s) => { const L = dsrc(s), row = (f, i) => `<button class="item" data-a="ditem" data-v="${i}" style="border-bottom:1px solid var(--line);padding:10px 0"><span>${esc(f.name)}<br><small>${f.meals.map((m) => MEALS[m]).join(', ') || 'Tutti i pasti'}${f.state ? ', peso a ' + f.state : ''}</small>${f.why || !f.k ? `<br><small class="exp">${esc(f.why || 'Mancano le calorie.')}</small>` : ''}</span><span class="r"><b>${r1(f.g)} g</b><br><small>${f.k ? R(f.k * f.g / 100) + ' kcal' : '–'}</small></span></button>`;
    const bad = L.filter((f) => f.why || !f.k).length;
    return `${top(s.src === 'imp' ? `Trovati ${L.length} alimenti` : 'Alimenti della dieta')}${s.src === 'imp' ? `<p>${bad ? `<b>${bad} da controllare</b>, segnati in rosso. ` : ''}Confronta i grammi con il tuo piano e tocca una voce per correggerla. Senza altra indicazione considero i pesi a crudo.</p>` : ''}
    ${Object.entries(DGROUPS).map(([g, n]) => { const l = L.map((f, i) => [f, i]).filter(([f]) => f.grp === g); return l.length ? `<div><h3>${n}</h3>${l.map(([f, i]) => row(f, i)).join('')}</div>` : ''; }).join('')}
    <button class="btn2" data-a="ditem" data-v="-1">Aggiungi un alimento</button>${ui.hasPdf ? `<button class="btn2" data-a="pdf" data-v="1">${ic('doc')}Vedi il PDF</button>` : ''}${s.src === 'imp' ? `<button class="btn" data-a="dkeep" data-v="">${S.diet.items.length ? 'Sostituisci la dieta attuale' : 'Salva la dieta'}</button>${S.diet.items.length ? '<button class="btn2" data-a="dkeep" data-v="1">Aggiungi a quella attuale</button>' : ''}` : '<button class="btn2" data-a="dwipe">Elimina la dieta</button>'}`; },
  ditem: (s) => `${top(s.i < 0 ? 'Nuovo alimento' : 'Modifica alimento')}${msg(s.msg || s.f.why)}<label>Nome<input id="fn" data-i="name" value="${esc(s.f.name)}"></label><label>Grammi nel piano<input id="ig" class="gr" inputmode="decimal" data-i="ig" value="${esc(s.f.g)}"></label>
    <div class="chips">${Object.entries(DGROUPS).map(([g, n]) => `<button data-a="digrp" data-v="${g}" aria-pressed="${s.f.grp === g}">${n}</button>`).join('')}</div>
    <div class="chips">${[['crudo', 'Peso da crudo'], ['cotto', 'Da cotto'], ['', 'Non conta']].map(([v, n]) => `<button data-a="dist" data-v="${v}" aria-pressed="${s.f.state === v}">${n}</button>`).join('')}</div>
    <div><small>Valori per 100 g${s.f.ref ? ': ' + esc(s.f.ref) : ''}</small>${nutFields(s.f)}</div><h3>In quali pasti?</h3><div class="chips">${Object.entries(MEALS).map(([m, n]) => `<button data-a="dimeal" data-v="${m}" aria-pressed="${s.f.meals.includes(m)}">${n}</button>`).join('')}</div>
    <button class="btn" data-a="disave">Va bene così</button>${s.i < 0 ? '' : '<button class="btn2" data-a="didel">Togli dalla dieta</button>'}<button class="btn2" data-a="diback">Indietro</button>`,
  plan: (s) => { const d = pDayOf(s), P = !!d.type, fx = P ? planFx(d, s.pm, Object.fromEntries(Object.entries(s.sel).map(([a, b]) => [a, Object.keys(b)[0]]))) : {};
    const sub = (o) => { const u = o.lim ? usedWeek(o, ui.d) : []; return `${(o.plus || []).map((y) => `<small>+ ${esc(y.n)} ${r1(y.g)} g</small>`).join('')}${o.note ? `<small>${esc(o.note)}</small>` : ''}${o.lim ? `<small class="${u.length >= o.lim ? 'exp' : ''}">${o.lim === 1 ? '1 volta' : o.lim + ' volte'} a settimana${u.length ? `, già mangiato ${u.map((x) => (x === today() ? 'oggi' : fromIso(x).toLocaleDateString('it-IT', { weekday: 'long' }))).join(' e ')}` : ''}</small>` : ''}`; };
    return `${top('Componi il pasto')}
    ${P ? `<div class="seg" role="group" aria-label="Tipo di giornata">${S.diet.plan.map((x) => `<button data-a="pday" data-v="${x.n}" aria-pressed="${x.n === d.n}">${esc(x.short)}</button>`).join('')}</div>${protoOn(ui.d) && gtype(ui.d) !== d.type ? `<p class="warn">Nel diario questo giorno è «${esc(S.diet.plan.find((x) => x.type === gtype(ui.d))?.short || '')}»: le dosi qui sono diverse.</p>` : ''}` : `<div class="days">${S.diet.plan.map((x) => `<button data-a="pday" data-v="${x.n}" aria-pressed="${x.n === d.n}">${x.n}${x.train ? '<i>allen.</i>' : ''}</button>`).join('')}</div>`}
    <div class="chips">${Object.entries(PMEALS).filter(([k]) => d.meals[k]).map(([k, n]) => `<button data-a="pmeal" data-v="${k}" aria-pressed="${k === s.pm}">${n}</button>`).join('')}</div>
    <p class="dim">${P ? 'Scegli una voce per ogni fonte. Le dosi si adattano da sole alle note del piano.' : `Giorno ${d.n}${d.train ? ', di allenamento' : ''}. Per ogni gruppo tocca cosa mangi. Se ne tocchi due, i grammi si dividono.`}</p>
    ${pslots(s).map((sl, j) => { const r = fx[sl.r], off = r && r.x === 0; return `<section><div class="slot ${sl.r}"><h3>${PSLOTS.find(([k]) => k === sl.r)[1]}</h3>${sl.q ? `<small>quota ${r1(sl.q)} g</small>` : ''}</div>${r ? `<p class="warn" style="margin-top:8px">${esc(r.txt)}</p>` : ''}${off ? '' : sl.o.map((o, i) => { const g = s.sel[j]?.[i], on = g != null; return `<div class="opt${on ? ' on' : ''}"><button data-a="popt" data-v="${j}.${i}" aria-pressed="${on}"><span>${esc(o.n)}${sub(o)}</span>${on ? '' : `<b>${fxG(o, r)} g</b>`}</button>${on ? `<input aria-label="Grammi di ${esc(o.n)}" id="pg${j}-${i}" inputmode="decimal" data-i="pg" data-n="${j}.${i}" value="${esc(g)}"><span>g</span>` : ''}</div>`; }).join('')}</section>`; }).join('')}
    ${P && d.notes[s.pm]?.length ? `<details><summary>Note del nutrizionista</summary><ul class="notes">${d.notes[s.pm].map((n) => `<li>${esc(n)}</li>`).join('')}</ul></details>` : ''}
    <div class="chips"><button data-a="est" data-v="" aria-pressed="${!s.est}">Pesato</button><button data-a="est" data-v="1" aria-pressed="${!!s.est}">A occhio</button></div>
    <div class="tot"><div id="ct">${ptot(s)}</div><button class="btn" data-a="psv">Aggiungi a ${MEALS[appMeal(s.pm)].toLowerCase()}</button></div>`; },
  dprev: (s) => { const I = s.src === 'imp', days = I ? ui.imp.plan : S.diet.plan, d = days[s.i] || days[0], G = I ? ui.imp.goals : S.goals, W = I ? ui.imp.warns : S.diet.warns, g = d.type && G?.[d.type], est = days.some((x) => Object.values(x.meals).flat().some((y) => y.o.some((o) => o.chk)));
    const nm = (o) => `${esc(o.n)}${o.lim ? ` <small>(${o.lim} a sett.)</small>` : ''}${o.chk ? ' <small class="exp">*</small>' : ''}`;
    return `${top(I ? 'Controlla la dieta' : 'Il mio piano')}${I && ui.imp.chk ? `<p><b>${ui.imp.chk.read} quantità lette su ${ui.imp.chk.seen}</b>, in ${days.length} giornate. Confrontale con il PDF, poi conferma.</p>` : ''}
    ${W?.length ? `<div class="warn stack">${W.map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
    ${ui.hasPdf ? `<button class="btn2" data-a="pdf" data-v="${d.page || 1}">${ic('doc')}Vedi questa pagina nel PDF</button>` : ''}
    <div class="${d.type ? 'seg' : 'days'}" role="group" aria-label="Giornata">${days.map((x, i) => `<button data-a="dpi" data-v="${i}" aria-pressed="${i === (days[s.i] ? s.i : 0)}">${esc(x.short || x.n)}</button>`).join('')}</div>
    ${g ? `<p><b>${esc(d.label)}</b><br><small>${g.k} kcal, P ${g.p} · C ${g.c} · G ${g.f} g. ${I && ui.imp.week ? 'Giorni: ' + ui.imp.week.map((t, i) => (t === d.type ? DAYN[i] : '')).filter(Boolean).join(', ') : ''}</small></p>` : ''}
    ${Object.entries(PMEALS).filter(([k]) => d.meals[k]).map(([k, n]) => `<details class="card" ${k === 'col' ? 'open' : ''}><summary style="color:var(--ink);font-weight:700">${n}</summary>${d.meals[k].map((sl) => `<div class="slot ${sl.r}"><h3>${PSLOTS.find(([r]) => r === sl.r)[1]}</h3>${sl.q ? `<b>${r1(sl.q)} g</b>` : ''}</div><div class="pt">${sl.o.map((o) => `<span>${nm(o)}</span><b>${o.note && /pezz/.test(o.note) ? esc(o.note.split(' ').slice(0, 2).join(' ')) : r1(o.g) + ' g'}</b>${(o.plus || []).map((y) => `<span class="pl">+ ${nm(y)}</span><b>${r1(y.g)} g</b>`).join('')}`).join('')}</div>`).join('')}${d.notes?.[k]?.length ? `<ul class="notes">${d.notes[k].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</details>`).join('')}
    ${est ? '<small><span class="exp">*</span> Calorie e macro stimati: i grammi sono quelli del piano, per i valori fa fede l’etichetta.</small>' : ''}
    ${I ? `<div class="tot"><button class="btn" data-a="dpk">Usa questa dieta</button></div>` : ''}`; },
  pdf: (s) => { const L = [...(s.list || [])]; return `<div class="row"><h2>${esc(s.back ? 'Il PDF' : 'PDF della dieta')}</h2><button class="x" data-a="${s.back ? 'pback' : 'close'}" aria-label="${s.back ? 'Torna indietro' : 'Chiudi'}">${s.back ? '‹' : '✕'}</button></div>${msg(s.msg)}
    ${L.length ? `<div class="chips">${L.map(([n, p]) => `<button data-a="pgo" data-v="${p}" aria-pressed="${s.p === p}">${esc(n)}</button>`).join('')}</div>` : ''}
    <div id="pv" role="img" aria-label="Pagina ${s.p} del PDF">${s.msg ? '' : '<p class="dim" style="padding:16px;color:#555">Apro la pagina…</p>'}</div>
    <div class="pnav"><button class="btn2" data-a="pgo" data-v="${s.p - 1}" ${s.p < 2 ? 'disabled' : ''} aria-label="Pagina prima">‹</button><span>Pagina ${s.p}${s.n ? ' di ' + s.n : ''}</span><button class="btn2" data-a="pgo" data-v="${s.p + 1}" ${s.n && s.p >= s.n ? 'disabled' : ''} aria-label="Pagina dopo">›</button></div>
    <button class="btn2" data-a="pzoom">${s.z > 1 ? 'Riduci' : 'Ingrandisci'}</button>`; },
  wk: (s) => `${top(fromIso(addDays(today(), s.d - wd(today()))).toLocaleDateString('it-IT', { weekday: 'long' }).replace(/^./, (c) => c.toUpperCase()))}<p class="dim">Vale per tutte le settimane. Per cambiare solo un giorno usa i tasti in alto nel diario.</p>${S.diet.plan.map((p) => `<button class="item line" data-a="wks" data-v="${p.type}"><span><b>${esc(p.short)}</b><br><small>${S.goals[p.type].k} kcal, C ${S.goals[p.type].c} g</small></span>${S.diet.week[s.d] === p.type ? '<b>✓</b>' : ''}</button>`).join('')}`,
  comp: (s) => { const D = S.diet.items, on = (f) => !f.meals.length || f.meals.includes(s.meal), some = D.some(on);
    const show = D.map((f, i) => [f, i]).filter(([f, i]) => s.sel[i] != null || ((s.all || !some || on(f)) && (!s.home || s.have.has(i))));
    return `${top('Componi il piatto')}<p class="dim">Tocca un alimento per gruppo. I grammi sono quelli del tuo piano: puoi cambiarli.</p>${mealSel(s.meal)}<div class="chips">${some ? `<button data-a="ctog" data-v="all" aria-pressed="${!!s.all}">Anche da altri pasti</button>` : ''}${s.have.size ? `<button data-a="ctog" data-v="home" aria-pressed="${!!s.home}">Solo in dispensa</button>` : ''}</div>
    ${(s.meal === 'spuntini' ? [['*', 'Scegli lo spuntino']] : Object.entries(DGROUPS)).map(([g, n]) => { const l = show.filter(([f]) => g === '*' || f.grp === g), se = l.filter(([, i]) => s.sel[i] != null); if (!l.length && g === 'v') return '';
      return `<section class="card"><h3>${n}</h3>${l.length ? `<div class="chips">${l.map(([f, i]) => `<button data-a="cpick" data-v="${i}" aria-pressed="${s.sel[i] != null}">${esc(f.name)} ${r1(f.g)} g${f.k ? '' : ', senza kcal'}</button>`).join('')}</div>` : `<small>Il piano non ha ${g === '*' ? 'alimenti' : n.toLowerCase()} per ${MEALS[s.meal].toLowerCase()}.</small>`}
      ${se.map(([f, i]) => `<div class="row"><span>${esc(f.name)}<br><small>${f.state ? 'grammi da ' + f.state : 'grammi'}${s.have.has(i) ? ', in dispensa' : ''}</small></span><input aria-label="Grammi di ${esc(f.name)}" id="cg${i}" inputmode="decimal" data-i="cg" data-n="${i}" value="${esc(s.sel[i])}" style="flex:0 0 92px;font-weight:700"><span>g</span></div>`).join('')}
      ${se.length > 1 && g !== 'v' ? `<button class="btn2" data-a="csplit" data-v="${g}">Dividi i grammi fra questi ${se.length}</button>` : ''}</section>`; }).join('')}
    <h3>Come li hai misurati?</h3><div class="chips"><button data-a="est" data-v="" aria-pressed="${!s.est}">Pesato</button><button data-a="est" data-v="1" aria-pressed="${!!s.est}">A occhio</button></div>
    <div class="tot"><div id="ct">${ctot(s)}</div><button class="btn" data-a="csave">Aggiungi a ${MEALS[s.meal].toLowerCase()}</button></div>`; },
  add: (s) => `${top('Aggiungi')}${mealSel(s.meal)}<div class="duo"><button class="btn2" data-a="photo">${ic('cam')}Foto</button><button class="btn2" data-a="scan" data-v="meal">${ic('bar')}Scanner</button></div>${S.diet.items.length || S.diet.plan.length ? '<button class="btn2" data-a="comp" data-v="add">Componi dalla dieta</button>' : ''}
    <input id="q" type="search" placeholder="Cerca, per esempio lasagne" aria-label="Cerca un alimento" data-i="q" value="${esc(s.q || '')}" autocomplete="off"><div id="res">${rlist()}</div><button class="btn2" data-a="manual">Inserisci a mano</button>`,
  portion: (s) => `${top(s.f.name)}${msg(s.msg)}
    ${s.f.pz ? `<div class="chips"><button data-a="unit" data-v="g" aria-pressed="${s.unit === 'g'}">Grammi</button><button data-a="unit" data-v="pz" aria-pressed="${s.unit === 'pz'}">Pezzi da ${s.f.pz} g</button></div>` : ''}
    <label>${s.unit === 'pz' ? 'Pezzi' : 'Grammi'} del piatto intero<input id="qty" class="gr" inputmode="decimal" data-i="qty" value="${esc(s.qty)}"></label>
    <div class="duo"><label>In quante porzioni è diviso<input id="np" class="gr" inputmode="decimal" data-i="np" value="${esc(s.np)}"></label><label>Quante ne mangi<input id="mp" class="gr" inputmode="decimal" data-i="mp" value="${esc(s.mp)}"></label></div>
    ${s.unit === 'g' && s.f.por ? `<div class="chips">${[['Piccola', .6], ['Media', 1], ['Grande', 1.5]].map(([n, x]) => `<button data-a="por" data-v="${x}">${n}, ${R(s.f.por * x)} g</button>`).join('')}</div>` : ''}
    <div class="chips"><button data-a="est" data-v="1" aria-pressed="${s.est}">A occhio</button><button data-a="est" data-v="" aria-pressed="${!s.est}">Pesato</button></div>
    <div id="out">${pout(s)}</div><button class="btn" data-a="psave">${s.old ? 'Salva' : 'Aggiungi a ' + MEALS[s.meal].toLowerCase()}</button>${s.old ? '<button class="btn2" data-a="del">Togli dal pasto</button>' : ''}`,
  scan: (s) => `${top('Inquadra il codice')}${s.err ? msg(s.err) : '<video id="vid" playsinline muted autoplay></video><p class="dim" id="st">Tieni il codice orizzontale, a circa 15 cm.</p>'}
    <label class="btn2" style="font-size:16px">${ic('cam')}Usa una foto del codice<input type="file" accept="image/*" data-c="codepic" hidden></label>
    <label>Oppure scrivi il numero<input id="code" inputmode="numeric" data-i="code" value="${esc(s.code || '')}"></label><button class="btn2" data-a="codego">Cerca il numero</button>`,
  wait: (s) => `${top('Cerco il prodotto')}<p>Codice ${esc(s.code)}…</p>`,
  food: (s) => `${top(s.to === 'pantry' ? (s.old ? 'Modifica prodotto' : 'Nuovo in dispensa') : 'Nuovo alimento')}${msg(s.msg)}
    <label>Nome<input id="fn" data-i="name" value="${esc(s.f.name)}"></label><div><small>Valori per 100 g</small>${nutFields(s.f)}</div>
    ${s.ptxt != null ? `<label>Incolla qui il testo copiato<textarea id="ptxt" rows="4" data-i="ptxt">${esc(s.ptxt)}</textarea></label><button class="btn2" data-a="nuread">Leggi i valori</button>` : `<button class="btn2" data-a="nupaste">${ic('copy')}Incolla valori copiati da internet</button>`}
    <div class="chips"><button data-a="fst" data-v="crudo" aria-pressed="${s.f.state === 'crudo'}">Peso da crudo</button><button data-a="fst" data-v="cotto" aria-pressed="${s.f.state === 'cotto'}">Da cotto</button><button data-a="fst" data-v="" aria-pressed="${!s.f.state}">Non conta</button></div>
    ${s.to === 'pantry' ? `<label>Quantità in grammi o ml<input id="fq" inputmode="decimal" data-i="fqty" value="${esc(s.f.qty)}"></label>
    <div class="card"><h3>Scadenza</h3>${s.reading ? `<p role="status" id="rd" class="warn">${esc(s.reading)}</p><button class="btn2" data-a="rdstop">Annulla</button>` : `<div class="duo"><label class="btn file" style="color:var(--onact)">${ic('cam')}Fotografa<input type="file" accept="image/*" capture="environment" data-c="exppic" hidden></label><button class="btn" data-a="voice">${ic('mic')}<span>${esc(s.hear || 'Dilla a voce')}</span></button></div><label class="btn2 file">Scegli una foto già fatta<input type="file" accept="image/*" data-c="exppic" hidden></label>`}
    ${s.emsg ? `<p class="warn" role="status">${esc(s.emsg)}</p>` : ''}${s.alts?.length ? `<div class="chips">${s.alts.map((d) => `<button data-a="expalt" data-v="${d}">${fmt(d)}</button>`).join('')}</div>` : ''}
    <label>Oppure scrivila<input id="ex" data-i="extext" value="${esc(s.ext || '')}" placeholder="dodici marzo 2027" autocomplete="off"></label><div class="chips">${[[3, '3 giorni'], [7, '1 settimana'], [30, '1 mese'], [180, '6 mesi']].map(([n, t]) => `<button data-a="exq" data-v="${n}">Tra ${t}</button>`).join('')}</div><div id="exo">${exout(s)}</div></div>` : ''}
    <button class="btn" data-a="fsave">${s.to === 'pantry' ? (s.old ? 'Salva' : 'Metti in dispensa') : 'Continua'}</button>${s.old ? '<button class="btn2" data-a="pdel">Elimina dalla dispensa</button>' : ''}`,
  photo: (s) => `${top('Pasto da foto')}${msg(s.msg)}
    ${s.busy ? '<p class="warn" role="status">Preparo la foto…</p>' : s.shot ? `<img class="shot" src="${s.shot.url}" alt="Foto da analizzare"><button class="btn" data-a="analyze">${ic('spark')}${s.sent ? 'Analizza di nuovo' : 'Analizza'}</button>${s.sent ? '<p>Quando il comando ha finito, torna qui e incolla.</p>' : ''}`
      : `<div class="duo"><label class="btn file" style="color:var(--onact)">${ic('cam')}Scatta<input type="file" accept="image/*" capture="environment" data-c="platepic" hidden></label><label class="btn file" style="color:var(--onact)">${ic('copy')}Dalla galleria<input type="file" accept="image/*" multiple data-c="platepic" hidden></label></div>`}
    <button class="${s.sent ? 'btn' : 'btn2'}" data-a="paste">Incolla il risultato</button>${s.shot ? '<button class="btn2" data-a="photo">Cambia foto</button>' : ''}<h3>Quanto è largo il piatto?</h3><div class="chips">${[0, 21, 24, 27, 30].map((n) => `<button data-a="plate" data-v="${n}" aria-pressed="${S.plate === n}">${n ? n + ' cm' : 'Non so'}</button>`).join('')}</div>
    <details${s.raw ? ' open' : ''}><summary>Incolla o correggi il testo a mano</summary><label>Risposta del comando<textarea id="raw" rows="5" data-i="raw" placeholder="lasagne al forno | cotto | 280 | sicuro">${esc(s.raw || '')}</textarea></label><button class="btn2" data-a="read">Leggi gli alimenti</button></details>
    <button class="btn2" data-a="howto">Crea il comando «${CMD}»</button>`,
  review: (s) => `${top('Controlla il piatto')}${msg(s.msg)}${mealSel(S.draft.meal)}${(() => { const l = peek(S.draft.d).meals[S.draft.meal] || []; return l.length ? `<p class="warn">In ${MEALS[S.draft.meal].toLowerCase()} ci sono già ${l.length} ${l.length === 1 ? 'voce' : 'voci'}, ${R(totals(l).k)} kcal. Se è lo stesso piatto, non aggiungerlo di nuovo.</p>` : ''; })()}
    ${S.draft.list.map((f, i) => `<div class="card"><div class="row"><input id="dn${i}" aria-label="Alimento ${i + 1}" data-i="dn" data-n="${i}" value="${esc(f.name)}"><button class="plus" data-a="drm" data-v="${i}" aria-label="Togli ${esc(f.name)}">✕</button></div>
      ${f.unsure ? '<small class="exp">Alimento incerto: controlla il nome.</small>' : ''}${f.raw && PLATE.primo(f.name, FOODS) ? '' : `<div class="row"><input id="dg${i}" aria-label="Grammi" inputmode="decimal" data-i="dg" data-n="${i}" value="${f.g}" style="flex:0 0 92px;font-weight:700"><span>g</span><div class="chips"><button data-a="dst" data-v="${i}">${f.state}</button><button data-a="dwe" data-v="${i}" aria-pressed="${f.weighed}">Pesato</button></div></div>`}
      <small id="di${i}">${esc(dinfo(f))}</small>${dfrom(f)}${dalt(f, i)}${dportion(f, i)}${!dfood(f) || dfood(f).own ? `<label>kcal per 100 g<input id="dk${i}" inputmode="decimal" data-i="dk" data-n="${i}" value="${esc(f.k100)}"></label>` : ''}</div>`).join('')}
    <div class="duo"><button class="btn2" data-a="photo">Altra foto</button><button class="btn2" data-a="dadd">Aggiungi alimento</button></div>
    <h3>Olio e condimenti non visibili?</h3><div class="chips">${[0, 5, 10, 20].map((n) => `<button data-a="oil" data-v="${n}" aria-pressed="${S.draft.oil === n}">${n ? n + ' g' : 'Niente'}</button>`).join('')}</div>
    <div id="dt">${dtot()}</div><button class="btn" data-a="dsave">Aggiungi al diario</button><button class="btn2" data-a="ddrop">Scarta la foto</button>`,
  keep: (s) => `${top(s.id ? 'Modifica pasto salvato' : 'Salva nella dieta')}${msg(s.msg)}<label>Nome<input id="kn" data-i="kname" value="${esc(s.name)}"></label><h3>In quali giorni?</h3><div class="chips">${DAYN.map((n, i) => `<button data-a="kday" data-v="${i}" aria-pressed="${s.days.includes(i)}">${n}</button>`).join('')}</div><button class="btn" data-a="ksave">Salva</button>${s.id ? '<button class="btn2" data-a="kdel">Elimina pasto salvato</button>' : ''}`,
  alt: (s) => { const b = S.saved.find((x) => x.id === s.id), k = totals(b.items).k; const l = S.saved.filter((x) => x.id !== b.id).map((x) => ({ x, d: totals(x.items).k - k })).filter((o) => Math.abs(o.d) <= k * .15).sort((a, c) => Math.abs(a.d) - Math.abs(c.d)); return `${top('Al posto di ' + b.name)}<p class="dim">Pasti salvati entro il 15% di ${R(k)} kcal.</p>${l.map((o) => mealCard(o.x)).join('') || '<p>Nessuna alternativa simile: salva altri pasti che ti piacciono dal diario.</p>'}`; },
how: () => `${top('Comando «' + CMD + '»')}<p>Si crea una volta sola. In Comandi Rapidi tocca <b>+</b>, incolla questa descrizione e controlla che il nome sia identico.</p><textarea id="ht" rows="10" readonly aria-label="Descrizione del comando">${esc(MAKE)}</textarea><button class="btn" data-a="hcopy">Copia la descrizione</button>`,
  imp: (s) => `${top('Ripristinare la copia?')}<p>Contiene ${Object.keys(s.o.days).length} giorni e ${s.o.pantry.length} prodotti. Sostituisce i dati attuali (${Object.keys(S.days).length} giorni, ${S.pantry.length} prodotti).</p><button class="btn" data-a="impgo">Ripristina</button><button class="btn2" data-a="close">Lascia tutto com’è</button>`
};
function exout(s) { return s.f.exp ? `<p>Scade il <b>${fmt(s.f.exp)}</b>${s.f.exp < today() ? ' <span class="exp">(già passata: controlla)</span>' : ''}</p>` : s.ext ? '<small class="exp">Data non capita. Prova «12 marzo 2027» o «03/2027».</small>' : '<small>Puoi anche lasciarla vuota.</small>'; }

// ---------- scanner e prodotti ----------
async function openScan(to, meal) {
  sheet({ t: 'scan', to, meal }); const me = ui.sheet;
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error();
    const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
    if (ui.sheet !== me) { st.getTracks().forEach((t) => t.stop()); return; }
    stream = st; const v = $('#vid'); v.srcObject = st; await v.play().catch(() => {});
    const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); let last = '';
    const tick = () => {
      if (ui.sheet !== me || !stream) return;
      if (v.videoWidth) {
        c.width = Math.min(960, v.videoWidth); c.height = R(c.width * v.videoHeight / v.videoWidth); x.drawImage(v, 0, 0, c.width, c.height);
        const code = EAN.scan(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
        if (code && code === last) { navigator.vibrate?.(60); gotCode(code, me); return; } // due letture uguali
        if (code) last = code;
      }
      loop = setTimeout(tick, 90);
    };
    tick();
  } catch { if (ui.sheet === me) { me.err = 'Fotocamera non disponibile qui. Usa una foto del codice o scrivi il numero.'; draw(); } }
}
async function readPic(file, me) {
  try {
    const u = URL.createObjectURL(file), im = new Image(); im.src = u; await im.decode(); URL.revokeObjectURL(u);
    const c = document.createElement('canvas'), x = c.getContext('2d');
    for (const w of [1000, 1600, 640]) {
      c.width = Math.min(w, im.naturalWidth); c.height = R(c.width * im.naturalHeight / im.naturalWidth); x.drawImage(im, 0, 0, c.width, c.height);
      const code = EAN.scan(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); if (code) return gotCode(code, me);
    }
  } catch { /* immagine illeggibile: stesso messaggio */ }
  toast('Codice non trovato nella foto. Avvicinati o scrivi il numero.');
}
async function off(code) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 9000);
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,product_name_it,brands,nutriments,product_quantity,product_quantity_unit,serving_quantity`, { signal: ac.signal });
    if (r.status === 404) return { miss: true };
    if (!r.ok) throw new Error(); const j = await r.json(); if (!j.product) return { miss: true };
    const p = j.product, n = p.nutriments || {}, name = [p.product_name_it || p.product_name, String(p.brands || '').split(',')[0]].filter(Boolean).join(' ').replace(/^[^\p{L}\d]+/u, '').trim();
    const v = (k) => r1(num(n[k + '_100g']));
    return { f: { name: name.slice(0, 80), code, k: v('energy-kcal') || r1(num(n['energy_100g']) / 4.184), p: v('proteins'), c: v('carbohydrates'), f: v('fat'), state: '', por: num(p.serving_quantity), pz: 0, qty: num(p.product_quantity) || '' } };
  } catch { return { net: true }; } finally { clearTimeout(t); }
}
async function gotCode(code, s) {
  if (code.length === 12) code = '0' + code;
  const inP = S.pantry.filter((p) => p.code === code).sort(byExp), live = inP.find((p) => p.qty > 0);
  if (s.to === 'meal' && live) return portion({ ...live, pid: live.id }, s.meal);
  const known = S.mine.find((f) => f.code === code) || inP[0];
  if (known) return s.to === 'meal' ? portion(known, s.meal) : sheet({ t: 'food', to: 'pantry', f: { ...known, id: '', qty: '', exp: '' }, msg: 'Prodotto già noto: indica quantità e scadenza.' });
  sheet({ t: 'wait', code }); const me = ui.sheet, r = await off(code); if (ui.sheet !== me) return;
  const f = r.f || { name: '', code, k: '', p: '', c: '', f: '', state: '', qty: '' };
  sheet({ t: 'food', to: s.to, meal: s.meal, f: { exp: '', ...f }, msg: r.miss ? 'Prodotto non in archivio: copia i valori dall’etichetta. Lo ricorderò.' : r.net ? 'Archivio prodotti non raggiungibile qui: copia i valori dall’etichetta. Lo ricorderò.' : f.k ? 'Trovato. Confronta i valori con l’etichetta.' : 'Trovato, ma senza calorie: aggiungile dall’etichetta.' });
}
function portion(f, meal, old, m) {
  sheet({ t: 'portion', f: { ...f, name: f.name || f.n }, meal, old, m, unit: 'g', qty: String(old ? old.g : R(f.por || 100)), np: '1', mp: '1', est: old ? old.est : true });
}
// Dettatura. Su iPhone il riconoscimento può restare appeso senza dare né testo né errore:
// ogni ascolto parte da zero, si chiude da solo e ha un tempo massimo.
let rec = null, recT = 0, recMiss = 0;
function stopRec() { clearTimeout(recT); const x = rec; rec = null; if (x) { x.onresult = x.onerror = x.onend = null; try { x.abort(); } catch { /* già chiuso */ } } }
const redraw = () => { const y = dlg.scrollTop; draw(); dlg.scrollTop = y; };
function voice() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, s = ui.sheet;
  if (rec) { stopRec(); s.hear = ''; return redraw(); }
  const fail = (why) => {
    stopRec(); if (ui.sheet !== s) return; s.hear = ''; recMiss++;
    s.emsg = why === 'not-allowed' ? 'Il microfono non è permesso per questa app. Usa la foto o scrivi la data.' : recMiss > 1 ? 'Il microfono dell’iPhone si è bloccato. Usa la foto della scadenza, oppure chiudi del tutto l’app e riaprila.' : 'Non ti ho sentito. Tocca di nuovo e parla subito, o usa la foto.';
    redraw();
  };
  stopRec(); stopCam();
  if (!SR) return fail('not-allowed');
  let text = '';
  const done = () => { stopRec(); if (ui.sheet !== s) return; recMiss = 0; s.hear = ''; s.emsg = ''; s.alts = []; s.ext = text; s.f.exp = parseDate(text, today()) || ''; redraw(); };
  try {
    const x = rec = new SR(); x.lang = 'it-IT'; x.interimResults = true; x.continuous = false;
    x.onresult = (e) => {
      text = [...e.results].map((y) => y[0].transcript).join(' ').trim(); if (!text) return;
      clearTimeout(recT); if (e.results[e.results.length - 1].isFinal) return done();
      const b = $('[data-a=voice] span'); if (b) b.textContent = text; recT = setTimeout(done, 1600);
    };
    x.onerror = (e) => (text ? done() : fail(e.error === 'service-not-allowed' ? 'not-allowed' : e.error)); x.onend = () => (text ? done() : fail());
    s.hear = 'Ti ascolto… (tocca per fermare)'; s.emsg = ''; recT = setTimeout(() => fail(), 8000); x.start(); redraw();
  } catch { fail(); }
}
async function readExp(file, s) {
  stopRec(); s.hear = ''; s.emsg = ''; s.alts = []; s.reading = 'Apro la foto…'; redraw();
  const step = (t) => { s.reading = t; const e = $('#rd'); if (e && ui.sheet === s) e.textContent = t; };
  try {
    const l = await EXPIRY.read(file, today(), step, () => ui.sheet === s && !!s.reading); if (ui.sheet !== s || !s.reading) return;
    s.reading = '';
    if (l.length) { s.f.exp = l[0]; s.ext = fmt(l[0]); s.alts = l.slice(1, 4); s.emsg = 'Letta dalla foto: confrontala con la confezione.'; }
    else s.emsg = 'Data non riconosciuta: non ho cambiato nulla. Riprova più da vicino, con la data al centro e senza riflessi, oppure scrivila.';
  } catch (e) { s.reading = ''; s.emsg = e.message === 'rete' ? 'Il lettore non si è scaricato: serve internet la prima volta. Scrivi la data o riprova.' : 'Non riesco ad aprire questa foto. Riprova o scrivi la data.'; }
  if (ui.sheet === s) redraw();
}

// Ritaglia e riduce la tua foto per la copertina del pasto.
async function setCover(file, s) {
  try {
    const u = URL.createObjectURL(file), im = new Image(); im.src = u; await im.decode(); URL.revokeObjectURL(u);
    const c = document.createElement('canvas'); c.width = 600; c.height = 360;
    const k = Math.max(600 / im.naturalWidth, 360 / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
    c.getContext('2d').drawImage(im, (600 - w) / 2, (360 - h) / 2, w, h);
    (day().photo ||= {})[s.meal] = c.toDataURL('image/jpeg', 0.72);
    Object.keys(S.days).filter((d) => S.days[d].photo).sort().slice(0, -12).forEach((d) => delete S.days[d].photo);
    save(); render(); if (ui.sheet === s) draw(); if (noStore) toast('Spazio pieno: la foto non resterà salvata.');
  } catch { toast('Non riesco a leggere questa foto.'); }
}

// ---------- copia dei dati ----------
async function exportData() {
  const name = `nutrilens2-${today()}.json`, data = JSON.stringify({ ...S, backup: today() }, null, 1); let ok = false;
  try {
    const file = new File([data], name, { type: 'application/json' });
    if (window.claude?.use) { const d = await Promise.race([window.claude.use('downloads'), new Promise((r) => setTimeout(r, 8000, null))]); if (!d) throw new Error(); await d.save({ filename: name, data }); ok = true; }
    else if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); ok = true; }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); ok = true; }
  } catch { /* annullato o non permesso */ }
  if (ok) { S.backup = today(); save(); render(); toast('Copia creata. Tienila in iCloud Drive.'); } else toast('Copia non creata.');
}
const copyItems = (items, m) => {
  const l = (day().meals[m] ||= []), first = !l.length, added = [];
  for (const e of items) { const p = matchStock(e.n, e.state), n = entry({ ...e, id: uid(), pid: p?.id, used: 0, gp: 0, t: '' }); if (p) take(n); l.push(n); added.push(n); }
  stampTime(ui.d, m, added, first);
};

// ---------- azioni ----------
const A = {
  dload() { sheet({ t: 'dload' }); }, dparse() { const s = ui.sheet; showDiet(textRows(s.lt || ''), 'La mia dieta', s); }, dlist() { sheet({ t: 'dlist', src: 'diet' }); },
  ditem(v) { const s = ui.sheet, i = +v, f = i < 0 ? { name: '', g: '', meals: [], k: '', p: '', c: '', f: '', state: '', ref: '', grp: 'c', why: '' } : { ...dsrc(s)[i], meals: [...dsrc(s)[i].meals] }; if (!f.k) f.k = f.p = f.c = f.f = ''; sheet({ t: 'ditem', src: s.src || 'diet', i, f, back: s, y: dlg.scrollTop }); },
  digrp(v) { ui.sheet.f.grp = v; draw(); }, dist(v) { ui.sheet.f.state = v; dfill(ui.sheet.f, true); draw(); }, dimeal(v) { const f = ui.sheet.f; f.meals = f.meals.includes(v) ? f.meals.filter((m) => m !== v) : [...f.meals, v]; draw(); },
  diback() { const s = ui.sheet; sheet(s.back); dlg.scrollTop = s.y; },
  disave() {
    const s = ui.sheet, f = s.f; f.name = f.name.trim(); if (!f.name || !num(f.g)) { s.msg = 'Servono nome e grammi.'; return draw(); }
    if (f.k === '') dfill(f); if (!num(f.k)) { s.msg = 'Scrivi le kcal per 100 g, dall’etichetta.'; return draw(); } if (num(f.k) > 900) { s.msg = 'Più di 900 kcal per 100 g non è possibile: controlla.'; return draw(); }
    f.why = ''; const L = dsrc(s); s.i < 0 ? L.push(ditem(f)) : L[s.i] = ditem(f); save(); render();
    if (s.back.t === 'comp') s.back.sel[s.i] = String(num(f.g)); A.diback();
  },
  didel() { const s = ui.sheet; dsrc(s).splice(s.i, 1); save(); render(); if (s.back.t === 'comp') return A.comp(s.back.meal); A.diback(); },
  dkeep(v) { const u = snap(), I = ui.imp.items; if (!v) S.diet = { ...NODIET(), name: ui.imp.name, items: I }; else { const k = (f) => plain(f.name) + f.g; for (const f of I) { const o = S.diet.items.find((x) => k(x) === k(f)); if (o) o.meals = [...new Set([...o.meals, ...f.meals])]; else S.diet.items.push(f); } } ui.imp = null; if (ui.pnew) { PDB.put(ui.pnew).catch(() => {}); ui.pnew = null; } ui.tab = 'dieta'; toastAfter('Dieta salvata. Ora puoi comporre i piatti.', u); },
  dpi(v) { ui.sheet.i = +v; draw(); }, dview() { sheet({ t: 'dprev', src: 'diet', i: Math.max(0, S.diet.plan.indexOf(planFor(today()))) }); },
  async dpk() {
    const u = snap(), I = ui.imp, old = S.diet; S.diet = { ...NODIET(), name: I.name, plan: I.plan };
    if (I.week) {
      const prev = old.prev && old.from === today() ? old.prev : JSON.parse(JSON.stringify(S.goals));
      S.diet = dietOf({ ...I, items: [], from: today(), prev }); for (const t in I.goals) S.goals[t] = { ...I.goals[t] };
    }
    const b = ui.pnew; ui.pnew = null; ui.imp = null; ui.tab = 'dieta'; ui.d = today(); toastAfter('Dieta caricata: da oggi il diario segue questo piano.', u); scrollTo(0, 0);
    if (b) { try { await PDB.put(b); } catch { ui.hasPdf = false; render(); toast('Dieta salvata, ma il PDF non si può conservare qui.'); } }
  },
  pdf(v) { const b = ui.sheet; sheet({ t: 'pdf', p: +v || 1, z: 1, back: b, y: dlg.scrollTop, list: pdfList(ui.pnew && ui.imp?.plan ? ui.imp : S.diet) }); paintPdf(); },
  pgo(v) { const s = ui.sheet; s.p = +v; draw(); paintPdf(); }, pzoom() { const s = ui.sheet; s.z = s.z > 1 ? 1 : 2.2; draw(); paintPdf(); }, pback() { const s = ui.sheet; sheet(s.back); dlg.scrollTop = s.y; },
  wk(v) { sheet({ t: 'wk', d: +v }); }, wks(v) { const u = snap(); S.diet.week[ui.sheet.d] = v; toastAfter('Settimana aggiornata.', u); },
  wat(v) { const c = (day().chk ||= { w: 0, s: {} }); c.w = Math.max(0, (c.w || 0) + +v); save(); render(); }, sup(v) { const c = (day().chk ||= { w: 0, s: {} }); c.s ||= {}; if (c.s[v]) delete c.s[v]; else c.s[v] = true; save(); render(); }, stp() { const c = (day().chk ||= { w: 0, s: {} }); c.st = !c.st; save(); render(); },
  dwipe() { const u = snap(); if (S.diet.prev) S.goals = { ...S.goals, ...S.diet.prev }; S.diet = NODIET(); ui.hasPdf = false; PDB.del().catch(() => {}); toastAfter('Dieta eliminata.', u); },
  comp(v) { const s0 = ui.sheet; if (!s0 && ui.tab !== 'oggi') ui.d = today(); if (S.diet.plan.length) return planOpen(planDay(), MEALS[v] || s0?.meal ? ({ colazione: 'col', pranzo: 'pra', cena: 'cena', spuntini: new Date().getHours() < 14 ? 'sp1' : 'sp2' })[v || s0.meal] : null); const meal = MEALS[v] ? v : s0?.meal || mealNow(); sheet({ t: 'comp', meal, sel: {}, est: false, have: new Set(S.diet.items.flatMap((f, i) => stock().length && matchStock(f.name, f.state) ? [i] : [])) }); },
  pday(v) { planOpen(+v, ui.sheet.pm); }, pmeal(v) { planOpen(ui.sheet.day, v); },
  popt(v) {
    const s = ui.sheet, [j, i] = v.split('.').map(Number), l = pslots(s)[j].o, sel = (s.sel[j] ||= {}), y = dlg.scrollTop;
    const d = pDayOf(s), ch = () => Object.fromEntries(Object.entries(s.sel).map(([a, b]) => [a, Object.keys(b)[0]])), f0 = planFx(d, s.pm, ch());
    if (d.type || pslots(s)[j].r === 'pr') for (const k in sel) if (+k !== i) delete sel[k];
    if (sel[i] != null) delete sel[i]; else sel[i] = '';
    const n = Object.keys(sel).length; for (const k in sel) sel[k] = String(R(l[k].g / n));
    if (d.type) { const f1 = planFx(d, s.pm, ch()); pslots(s).forEach((sl, a) => { if (a !== j && f0[sl.r]?.txt === f1[sl.r]?.txt) return; const r = f1[sl.r]; if (!s.sel[a] || !Object.keys(s.sel[a]).length) { if (f0[sl.r]?.x === 0 && !(r?.x === 0) && sl.o.length === 1) s.sel[a] = { 0: String(fxG(sl.o[0], r)) }; return; } for (const k in s.sel[a]) { const g = fxG(sl.o[k], r); if (g) s.sel[a][k] = String(g); else delete s.sel[a][k]; } }); }
    draw(); dlg.scrollTop = y;
  },
  psv() { const s = ui.sheet, l = pitems(s); if (!l.length) return toast('Scegli almeno un alimento.'); const u = snap(), meal = appMeal(s.pm); copyItems(l, meal); ui.tab = 'oggi'; toastAfter(`Aggiunto a ${MEALS[meal].toLowerCase()}.`, u); },
  ctog(v) { ui.sheet[v] = !ui.sheet[v]; draw(); },
  cpick(v) { const s = ui.sheet; if (!S.diet.items[v].k) return A.ditem(v); if (s.sel[v] != null) delete s.sel[v]; else s.sel[v] = String(r1(S.diet.items[v].g)); draw(); },
  csplit(v) { const s = ui.sheet, l = Object.keys(s.sel).filter((i) => v === '*' || S.diet.items[i].grp === v); l.forEach((i) => { s.sel[i] = String(R(S.diet.items[i].g / l.length)); }); draw(); },
  csave() { const s = ui.sheet, l = citems(s); if (!l.length) return toast('Scegli almeno un alimento.'); const u = snap(); copyItems(l.map((f) => ({ ...f, n: f.name })), s.meal); ui.tab = 'oggi'; toastAfter(`Piatto aggiunto a ${MEALS[s.meal].toLowerCase()}.`, u); },
  meal(v) { sheet({ t: 'meal', meal: v }); }, nophoto() { delete day().photo?.[ui.sheet.meal]; save(); render(); draw(); },
  sugg() { const g = suggestion(); if (!g) return; planOpen(g.day, g.pm); const s = ui.sheet; s.sel = {}; for (const c of g.picks) s.sel[c.j] = { [c.i]: String(c.g) }; draw(); },
  sgen(v) { const u = snap(); S.shop = [...S.shop.filter((x) => !x.auto || x.done), ...shopFromPlan(+v)]; save(); render(); toast(`Lista per ${v} giorni pronta.`, u); },
  sadd() { const i = $('#sn'), t = i.value.trim(); if (!t) return i.focus(); S.shop.unshift({ id: uid(), name: t.slice(0, 70), g: 0, done: false, auto: false }); save(); render(); },
  stick(v) { const x = S.shop.find((y) => y.id === v); x.done = !x.done; save(); render(); }, sdel(v) { const u = snap(); S.shop = S.shop.filter((x) => x.id !== v); save(); render(); toast('Tolto dalla lista.', u); },
  sstore(v) { const x = S.shop.find((y) => y.id === v), h = dietFood(x.name, x.name, FOODS); sheet({ t: 'food', to: 'pantry', shop: v, f: { name: x.name, ...(h ? cleanN(h.food) : { k: '', p: '', c: '', f: '' }), state: h?.food.state || '', qty: x.g || '', exp: '' } }); },
  theme(v) { S.theme = v; save(); render(); },
  online() { searchOnline(); },
  sconn() { const v = $('#tok').value; guard(async () => { await SYNC.connect(v); await SYNC.run(HOST); }); },
  snow() { SYNC.run(HOST); }, sdis() { sheet({ t: 'sdis' }); },
  async sdisgo() { if (SYNC.state.push) await SYNC.pushOff().catch(() => {}); SYNC.disconnect(); close(); ui.smsg = ''; render(); toast('Dispositivo scollegato. I dati restano qui e nell’archivio.'); },
  pon() { guard(async () => { await SYNC.pushOn(); ui.smsg = 'Fatto. Entro qualche minuto arriva una notifica di prova.'; }); },
  ptest() { guard(async () => { await SYNC.test(); ui.smsg = 'Prova richiesta: arriva entro qualche minuto.'; }); }, poff() { guard(() => SYNC.pushOff()); },
  async scopies() { const s = { t: 'copies' }; sheet(s); try { s.list = await SYNC.copies(); } catch (e) { s.msg = SERR[e.code] || SERR.server; } if (ui.sheet === s) draw(); },
  async scopy(v) { const s = ui.sheet; try { const o = normal(await SYNC.copy(v)); o.theme = S.theme; o.usda = S.usda; o.backup = S.backup; if (ui.sheet === s) sheet({ t: 'imp', o }); } catch (e) { s.msg = SERR[e.code] || SERR.server; draw(); } },
  close, tab(v) { ui.smsg = ''; ui.tab = v; render(); scrollTo(0, 0); }, day(v) { ui.d = addDays(ui.d, +v); render(); }, type(v) { day().type = v; save(); render(); },
  add(v) { if (ui.tab !== 'oggi') { ui.d = today(); } sheet({ t: 'add', meal: v || mealNow(), q: '' }); },
  async nupaste() {
    if (ui.sheet.t === 'add') A.manual(); const s = ui.sheet; let t = '';
    try { t = await navigator.clipboard.readText(); } catch { /* si incolla a mano */ }
    if (ui.sheet !== s) return; s.ptxt = t; if (t) A.nuread(); else { redraw(); $('#ptxt').focus(); }
  },
  nuread() {
    const s = ui.sheet, v = ONLINE.parseValues(s.ptxt); if (!v) { s.msg = 'Non trovo le calorie in questo testo. Copia la riga con kcal, proteine, carboidrati e grassi.'; draw(); dlg.scrollTop = 0; return; }
    for (const k of 'kpcf') s.f[k] = v[k] ?? ''; s.msg = v.note; s.ptxt = null; draw(); dlg.scrollTop = 0;
  },
  pick(v) { const x = found[+v]; portion(x.o, ui.sheet.meal); }, manual() { sheet({ t: 'food', to: 'meal', meal: ui.sheet.meal, f: { name: ui.sheet.q || '', k: '', p: '', c: '', f: '', state: '' } }); },
  edit(v, b) { const e = peek(ui.d).meals[b.dataset.m].find((x) => x.id === v), t = lookup(e.n, e.state, FOODS); portion({ ...e, name: e.n, por: 0, pz: t && !t.partial ? t.food.pz : 0 }, b.dataset.m, e, b.dataset.m); },
  unit(v) { const s = ui.sheet, g = pcalc(s).tot; s.unit = v; s.qty = String(v === 'pz' ? r1(g / s.f.pz) || 1 : g); draw(); },
  por(v) { const s = ui.sheet; s.qty = String(R(s.f.por * v)); s.est = true; draw(); }, est(v) { ui.sheet.est = !!v; draw(); },
  psave() {
    const s = ui.sheet, { g, rest, tot } = pcalc(s); if (!g) { s.msg = 'Scrivi una quantità.'; return draw(); }
    if (num(s.mp) > (num(s.np) || 1)) { s.msg = 'Non puoi mangiarne più porzioni di quante ne hai fatte.'; return draw(); }
    const u = snap();
    // Un piatto diviso in porzioni che supera la scorta è stato preparato ora: non si scala la dispensa, ci si mette il resto.
    const stow = (e) => { const p = e.pid && S.pantry.find((x) => x.id === e.pid), made = rest > 0 && (!p || tot > p.qty); if (made) { delete e.pid; delete e.used; toPantry(e, rest); } else if (e.pid) take(e); return made; };
    if (s.old) { const e = s.old; give(e); e.g = g; e.est = s.est; toastAfter(stow(e) ? `Porzione aggiornata, ${rest} g in dispensa.` : 'Porzione aggiornata.', u); }
    else { const e = entry({ ...s.f, id: uid(), n: s.f.name, g, est: s.est, used: 0 }), made = stow(e), l = (day().meals[s.meal] ||= []); l.push(e); stampTime(ui.d, s.meal, [e], l.length === 1); ui.tab = 'oggi'; toastAfter(made ? `${s.f.name}: ${g} g mangiati, ${rest} g in dispensa.` : `${s.f.name}: aggiunto.`, u); }
  },
  del() { const s = ui.sheet, u = snap(); give(s.old); const l = day().meals; l[s.m] = l[s.m].filter((x) => x !== s.old); toastAfter('Tolto dal pasto.', u); },
  again(v) { const u = snap(); copyItems(peek(addDays(ui.d, -1)).meals[v], v); toastAfter('Pasto ripetuto.', u); },
  scan(v) { openScan(v, ui.sheet?.meal || mealNow()); }, codego() { const s = ui.sheet, c = String(s.code || '').replace(/\D/g, ''); EAN.valid(c) ? gotCode(c, s) : toast('Numero non valido: controlla le cifre.'); },
  pnew() { sheet({ t: 'food', to: 'pantry', f: { name: '', k: '', p: '', c: '', f: '', state: '', qty: '', exp: '' } }); },
  pedit(v) { const p = S.pantry.find((x) => x.id === v); sheet({ t: 'food', to: 'pantry', old: p, f: { ...p }, ext: '' }); },
  pdel() { const u = snap(), s = ui.sheet; S.pantry = S.pantry.filter((p) => p !== s.old); toastAfter('Eliminato dalla dispensa.', u); },
  rdstop() { ui.sheet.reading = ''; redraw(); }, expalt(v) { const s = ui.sheet; s.alts = [s.f.exp, ...s.alts.filter((x) => x !== v)].filter(Boolean); s.f.exp = v; s.ext = fmt(v); redraw(); },
  exq(v) { const s = ui.sheet, y = dlg.scrollTop; s.emsg = ''; s.alts = []; s.f.exp = addDays(today(), +v); s.ext = fmt(s.f.exp); draw(); dlg.scrollTop = y; },
  fst(v) { ui.sheet.f.state = v; draw(); }, voice,
  fsave() {
    const s = ui.sheet, f = s.f, u = snap(); f.name = String(f.name).trim();
    if (!f.name) { s.msg = 'Scrivi il nome.'; return draw(); }
    if (s.to === 'pantry' && s.ext && !f.exp) { s.msg = 'Correggi la scadenza o svuota il campo.'; return draw(); }
    if (s.to === 'pantry' && !num(f.qty) && !s.old) { s.msg = 'Scrivi la quantità della confezione.'; return draw(); }
    if (f.k === '' || f.k == null) { const h = lookup(f.name, f.state, FOODS); if (!h || h.partial) { s.msg = 'Scrivi almeno le kcal per 100 g.'; return draw(); } Object.assign(f, cleanN(h.food)); if (!f.state) f.state = h.food.state; }
    if (num(f.k) > 900) { s.msg = 'Più di 900 kcal per 100 g non è possibile: controlla.'; return draw(); }
    const base = { ...f, ...cleanN(f), por: num(f.por), pz: num(f.pz) };
    if (s.to === 'meal') { const { qty, exp, ...m } = base; m.id = uid(); S.mine = S.mine.filter((x) => !(m.code && x.code === m.code) && plain(x.name) !== plain(m.name)); S.mine.push(m); save(); return portion(m, s.meal); }
    if (s.shop) S.shop = S.shop.filter((x) => x.id !== s.shop);
    if (s.old) Object.assign(s.old, base, { id: s.old.id, qty: num(f.qty) }); else S.pantry.push({ ...base, id: uid(), qty: num(f.qty) });
    ui.tab = s.shop ? 'spesa' : 'dispensa'; toastAfter(s.old ? 'Prodotto aggiornato.' : `${f.name}: in dispensa.`, u);
  },
  tnow() { (day().time ||= {})[ui.sheet.meal] = nowTime(); save(); render(); redraw(); },
  nutri(v) { sheet({ t: 'nutri', meal: v, scope: v ? 'meal' : 'day' }); }, nscope(v) { ui.sheet.scope = v; draw(); },
  async ncopy() { try { await navigator.clipboard.writeText(nutriText(ui.sheet)); toast('Testo copiato.'); } catch { $('#nt').select(); toast('Copia il testo selezionato.'); } },
  nshare() { navigator.share({ text: nutriText(ui.sheet) }).catch(() => {}); },
  plate(v) { S.plate = +v; save(); const s = ui.sheet; if (s.files) makeShot(s); else redraw(); },
  async analyze() {
    const s = ui.sheet;
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': s.shot.blob })]); } catch { s.msg = 'Non riesco a copiare la foto. Riprova.'; return redraw(); }
    s.sent = true; s.msg = ''; redraw(); location.href = RUN;
  },
  draw0(v, b) { const f = S.draft.list[b.dataset.n]; f.raw = +v; save(); redraw(); }, dref(v, b) { S.draft.list[b.dataset.n].ref = v; save(); redraw(); }, dpor(v, b) { S.draft.list[b.dataset.n].g = +v; save(); redraw(); },
  photo() { if (ui.sheet?.t === 'add') ui.pm = ui.sheet.meal; if (ui.sheet?.t === 'review') ui.pm = S.draft.meal; sheet({ t: 'photo', raw: '' }); },
  async paste() { const s = ui.sheet; try { s.raw = await navigator.clipboard.readText(); A.read(); } catch { $('#raw').closest('details').open = true; $('#raw').focus(); toast('Tieni premuto nel riquadro e scegli Incolla.'); } },
  read() {
    const s = ui.sheet, l = parsePhoto(s.raw || ''); if (!l.length) { if (/(carica|alleg|inviam|fornisc)\w*.{0,40}(foto|immagin)|non (vedo|hai alleg|posso)/i.test(s.raw || '')) { s.msg = 'L’IA dice di non aver ricevuto la foto. Tocca di nuovo «Analizza» e incolla la nuova risposta.'; s.raw = ''; return draw(); } s.msg = 'Non trovo alimenti. Ogni riga deve essere: nome | cotto o crudo | grammi | sicuro o incerto.'; return draw(); }
    S.draft ||= { d: ui.d, meal: ui.pm || mealNow(), oil: null, list: [] }; S.draft.list.push(...l.map((f) => ({ ...f, gp: f.g, weighed: false, k100: '' }))); save(); render(); sheet({ t: 'review' });
  },
  draft() { sheet({ t: 'review' }); }, dadd() { S.draft.list.push({ name: '', state: 'cotto', g: 100, gp: 0, unsure: false, weighed: false, k100: '' }); save(); draw(); $('#dn' + (S.draft.list.length - 1)).focus(); },
  drm(v) { S.draft.list.splice(+v, 1); save(); draw(); }, dst(v) { const f = S.draft.list[v]; f.state = f.state === 'cotto' ? 'crudo' : 'cotto'; f.gp = 0; save(); draw(); }, dwe(v) { const f = S.draft.list[v]; f.weighed = !f.weighed; save(); draw(); },
  oil(v) { S.draft.oil = +v; ui.sheet.msg = ''; save(); draw(); }, ddrop() { const u = snap(); S.draft = null; toastAfter('Foto scartata.', u); },
  dsave() {
    const s = ui.sheet, D = S.draft; const no = (m) => { s.msg = m; draw(); dlg.scrollTop = 0; };
    if (!D.list.length) return no('Aggiungi almeno un alimento.');
    const bad = D.list.find((f) => !f.name.trim() || !dparts(f).length); if (bad) return no(`Completa nome, grammi e calorie di: ${bad.name || 'alimento senza nome'}.`);
    if (D.oil === null) return no('Rispondi su olio e condimenti, anche con «Niente».');
    const u = snap(), l = ((S.days[D.d] ||= { type: 'base', meals: {} }).meals[D.meal] ||= []), had = l.length; let n = 0;
    for (const x of D.list.flatMap(dparts)) { const e = entry({ ...x, id: uid() }); if (e.pid) { take(e); n++; } l.push(e); }
    if (D.oil) l.push(entry({ n: 'Olio e condimenti', g: D.oil, k: 884, f: 100, est: true }));
    stampTime(D.d, D.meal, l.slice(had), !had); ui.d = D.d; ui.tab = 'oggi'; S.draft = null; toastAfter(`Pasto aggiunto.${n ? ` Scorte scalate: ${n}.` : ''}`, u);
  },
  howto() { sheet({ t: 'how' }); }, async hcopy() { try { await navigator.clipboard.writeText(MAKE); toast('Descrizione copiata.'); } catch { $('#ht').select(); toast('Copia il testo selezionato.'); } },
  dday(v) { ui.dietDay = +v; render(); }, keep(v) { sheet({ t: 'keep', meal: v, name: peek(ui.d).meals[v].map((e) => e.n).slice(0, 2).join(' e ').slice(0, 60), days: [wd(ui.d)] }); },
  sedit(v) { const m = S.saved.find((x) => x.id === v); sheet({ t: 'keep', id: v, name: m.name, days: [...m.days] }); }, kday(v) { const s = ui.sheet; v = +v; s.days = s.days.includes(v) ? s.days.filter((x) => x !== v) : [...s.days, v]; draw(); },
  ksave() { const s = ui.sheet, u = snap(); if (!s.name.trim()) { s.msg = 'Scrivi un nome.'; return draw(); } if (s.id) Object.assign(S.saved.find((x) => x.id === s.id), { name: s.name.trim(), days: s.days }); else S.saved.push({ id: uid(), name: s.name.trim(), meal: s.meal, days: s.days, items: peek(ui.d).meals[s.meal].map((e) => { const { pid, used, gp, ...r } = e; return r; }) }); toastAfter('Salvato nella dieta.', u); },
  kdel() { const s = ui.sheet, u = snap(); S.saved = S.saved.filter((x) => x.id !== s.id); toastAfter('Pasto salvato eliminato.', u); }, alt(v) { sheet({ t: 'alt', id: v }); },
  use(v) { const u = snap(), m = S.saved.find((x) => x.id === v); ui.d = today(); copyItems(m.items, m.meal); ui.tab = 'oggi'; toastAfter(`${m.name}: aggiunto a oggi.`, u); },
  warn(v) { S.warn = +v; save(); render(); }, export: exportData, importask() { $('#imp').click(); },
  impgo() { const u = snap(); S = ui.sheet.o; broken = false; toastAfter('Copia ripristinata.', u); }
};
// Prende i valori dalla tabella quando cambiano nome o stato.
function dfill(f, st) { const h = f.name && dietFood(f.name, f.name + ' ' + f.state, FOODS); if (!h || st && f.state && h.food.state !== f.state) return; Object.assign(f, cleanN(h.food), { ref: h.food.name }); if (!st) { f.state = h.food.state; f.grp = dietGroup(h.food); } }
// ---------- sincronizzazione ----------
const HOST = {
  local: () => SYNC.strip(S), clean: (o) => SYNC.strip(normal(o)), today, free: () => !ui.sheet,
  apply(o) {
    const n = normal(o); n.theme = S.theme; n.usda = S.usda; n.backup = S.backup; n.draft = S.draft;
    for (const d in S.days) if (S.days[d].photo && n.days[d]) n.days[d].photo = S.days[d].photo;
    S = n; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { noStore = true; }
    $('#toast').hidden = true; if (!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) render();
  },
  changed() { const e = SYNC.state?.err || '', diff = e !== ui.serr; ui.serr = e; if ((ui.tab === 'altro' || diff) && !ui.sheet && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) render(); },
};
let syncT = 0;
function syncSoon(ms = 20000) { if (typeof SYNC === 'undefined' || !SYNC.state || window.claude) return; clearTimeout(syncT); syncT = setTimeout(() => SYNC.run(HOST), ms); }
async function guard(fn) { ui.sbusy = true; ui.smsg = ''; render(); try { await fn(); } catch (e) { ui.smsg = SERR[e.code] || SERR.server; } ui.sbusy = false; render(); }
function toastAfter(t, u) { save(); close(); render(); toast(t, u); }
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a]?.(b.dataset.v, b); else if (e.target === dlg) close(); });
document.addEventListener('input', (e) => {
  const k = e.target.dataset.i, v = e.target.value, s = ui.sheet; if (!k || !s) return; const n = +e.target.dataset.n;
  if (k === 'q') { s.q = v; $('#res').innerHTML = rlist(); } else if (k === 'qty' || k === 'np' || k === 'mp') { s[k] = v; $('#out').innerHTML = pout(s); } else if (k === 'code') s.code = v; else if (k === 'raw') s.raw = v; else if (k === 'ptxt') s.ptxt = v; else if (k === 'lt') s.lt = v; else if (k === 'ig') s.f.g = v; else if (k === 'pg') { const [j, i] = e.target.dataset.n.split('.'); s.sel[j][i] = v; $('#ct').innerHTML = ptot(s); } else if (k === 'cg') { s.sel[n] = v; $('#ct').innerHTML = ctot(s); } else if (k === 'kname') s.name = v;
  else if (k === 'extext') { s.ext = v; s.f.exp = parseDate(v, today()) || ''; $('#exo').innerHTML = exout(s); } else if (k === 'fqty') s.f.qty = v; else if (k === 'name' || 'kpcf'.includes(k)) s.f[k] = v;
  else if (k[0] === 'd') { const f = S.draft.list[n]; if (k === 'dn') { f.name = v; f.unsure = false; f.ref = ''; } else if (k === 'dr') f.raw = num(v); else if (k === 'ds') f.sg = num(v); else if (k === 'dg') f.g = num(v); else f.k100 = v; $('#di' + n).textContent = dinfo(f); $('#dt').innerHTML = dtot(); save(); }
});
document.addEventListener('change', async (e) => {
  const t = e.target, c = t.dataset.c;
  if (t.dataset.i === 'dn') return void setTimeout(() => { if (ui.sheet?.t === 'review') draw(); }, 120);
  if (t.dataset.i === 'name' && ui.sheet?.t === 'ditem') { dfill(ui.sheet.f); return void setTimeout(() => { if (ui.sheet?.t === 'ditem') draw(); }, 120); }
  if (c === 'mtime' || c === 'etime') {
    const v = isTime(t.value) ? t.value : '', m = ui.sheet?.meal; if (!m) return; const x = day();
    if (c === 'etime') { const e = x.meals[m].find((y) => y.id === t.dataset.v); if (v) e.t = v; else delete e.t; } else if (v) (x.time ||= {})[m] = v; else if (x.time) delete x.time[m];
    save(); render(); return;
  }
  if (c === 'usda') { S.usda = t.value.trim(); save(); return; }
  if (c === 'cover' && t.files[0]) return void setCover(t.files[0], ui.sheet);
  if (c === 'platepic' && t.files.length) { const s = ui.sheet; s.files = [...t.files]; s.sent = false; return void makeShot(s); }
  if (c === 'exppic' && t.files[0]) return void readExp(t.files[0], ui.sheet);
  if (c === 'dietfile' && t.files[0]) return void readDiet(t.files[0], ui.sheet);
  if (c === 'meal') { if (ui.sheet.t === 'review') { S.draft.meal = t.value; save(); } else { ui.sheet.meal = t.value; if (ui.sheet.t === 'comp') draw(); } }
  if (c === 'goal') { const n = num(t.value); if (n) { S.goals[t.dataset.t][t.dataset.k] = R(n); save(); toast('Obiettivo salvato.'); } else t.value = S.goals[t.dataset.t][t.dataset.k]; }
  if (c === 'codepic' && t.files[0]) readPic(t.files[0], ui.sheet);
  if (c === 'import' && t.files[0]) { try { sheet({ t: 'imp', o: normal(JSON.parse(await t.files[0].text())) }); } catch { toast('Questo file non è una copia di NutriLens 2.'); } t.value = ''; }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (ui.sheet || e.target.dataset.i === 'sn') && e.target.tagName === 'INPUT') { e.preventDefault(); const a = { qty: 'psave', code: 'codego', kname: 'ksave', sn: 'sadd', q: 'online' }[e.target.dataset.i]; a ? A[a]() : e.target.blur(); } });
dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { stopCam(); if (syncT) syncSoon(0); } else { syncSoon(300); if (ui.now !== today()) { if (ui.d === ui.now) ui.d = today(); ui.now = today(); render(); } if (ui.sheet?.t === 'scan' && !ui.sheet.err) openScan(ui.sheet.to, ui.sheet.meal); } });
render(); pdfCheck().then(() => { if (ui.hasPdf && ui.tab === 'dieta' && !ui.sheet) render(); });
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator && !window.claude) navigator.serviceWorker.register('sw.js').catch(() => {});
if (!window.claude) {
  if (new URLSearchParams(location.search).get('v') === 'dispensa') { ui.tab = 'dispensa'; render(); }
  if (SYNC.state) { SYNC.settle(HOST); SYNC.run(HOST); SYNC.pushCheck(); }
  addEventListener('online', () => syncSoon(500)); setInterval(() => { if (!document.hidden) SYNC.run(HOST); }, 120000);
}
}
