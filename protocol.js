// Legge i piani «a composizione»: una pagina per tipo di giornata, con tabelle Carboidrati / Proteine / Grassi,
// alternative segnate da «Oppure», abbinamenti segnati da «+» e note che cambiano le dosi.
// Logica pura: riceve i pezzi di testo del PDF, pagina per pagina.
if (typeof require !== 'undefined' && typeof module !== 'undefined') Object.assign(globalThis, require('./core.js'), require('./diet.js'));
const PROTO = (() => {
  // riconoscimento | kcal | proteine | carboidrati | grassi per 100 g | g per pezzo | stato | valori da verificare in etichetta
  const T = [
    [/weetabix/, 362, 12, 69, 2], [/farina di avena/, 372, 13, 62, 7], [/fiocchi d.?avena/, 372, 13, 59, 7], [/pane di segale/, 230, 7.5, 45, 1.7], [/pane integrale/, 240, 9, 44, 3], [/pane bianco/, 270, 9, 55, 1.5],
    [/wasa/, 335, 10, 62, 2], [/fior di fette/, 375, 9, 78, 2.5, 0, '', 1], [/gallette di grano saraceno/, 386, 13, 73, 3.5, 9],
    [/albume/, 46, 10.7, 0.4, 0], [/yogurt greco/, 54, 10.3, 3, 0], [/bevanda.*avena/, 42, 0.8, 5.7, 1.6], [/bevanda.*cocco/, 14, 0.1, 0, 1.2], [/whey/, 380, 88, 2.8, 1.4], [/uov[oa] inter/, 143, 12.6, 0.7, 9.5, 55],
    [/milk pro.*fiocchi/, 67, 12, 2.8, 0.9], [/milk pro/, 53, 8, 4.7, 0.5], [/nutricotta/, 55, 9, 2.6, 1], [/yoeggs/, 44, 10.4, 0.3, 0.1], [/mozzarella proteica/, 131, 20, 1.4, 5], [/fiocchi di latte/, 85, 13, 1, 3, 0, '', 1], [/ricotta.*(?:protein|benessere)/, 95, 8.5, 4, 5], [/parmigiano/, 395, 33, 0, 29],
    [/bresaola/, 155, 32, 0.4, 2], [/tacchino affettato|affettato/, 107, 22, 1.5, 1.3], [/salmone.*affumicat/, 165, 23, 0.5, 8], [/tonno al naturale/, 112, 25.5, 0, 0.9],
    [/lindt|excellence/, 584, 12.5, 22, 46], [/burro di arachidi/, 600, 26, 14, 49], [/crema.*pistacch/, 643, 23.1, 11.1, 54.9], [/crema.*nocciol/, 703, 16.9, 5.1, 66.7], [/^noci/, 660, 15, 6, 64], [/mandorle/, 600, 21, 9, 51], [/arachidi/, 600, 27, 12, 49], [/anacardi/, 585, 18, 28, 45], [/pistacchi/, 570, 20, 17, 45], [/olio/, 884, 0, 0, 100],
    [/arancia/, 40, 0.8, 8, 0.1], [/mandarin/, 58, 0.8, 13, 0.3], [/banana/, 78, 1.1, 17.5, 0.3], [/^mela/, 56, 0.3, 13.5, 0.2], [/^pera/, 42, 0.3, 9, 0.1], [/mirtill/, 48, 0.7, 10, 0.3], [/lampon/, 52, 1.2, 11.9, 0.7], [/^more/, 43, 1.4, 8.1, 0.5], [/^uva/, 65, 0.6, 15.6, 0.1], [/cachi/, 75, 0.6, 18, 0.2],
    [/pasta integrale/, 345, 13, 65, 2.5, 0, 'crudo'], [/riso venere/, 353, 8.5, 75, 2.8, 0, 'crudo'], [/riso integrale/, 355, 7.5, 74, 2.5, 0, 'crudo'], [/patata dolce/, 86, 1.6, 20, 0.1, 0, 'crudo'], [/gnocchi/, 168, 4, 36, 0.4, 0, '', 1], [/patate/, 77, 2, 16, 0.1, 0, 'crudo'], [/farro/, 340, 15, 67, 2.5, 0, 'crudo'], [/orzo/, 335, 10, 71, 1.4, 0, 'crudo'],
    [/lenticchi/, 110, 8.5, 16, 0.4, 0, 'cotto'], [/ceci/, 130, 8, 17, 2.5, 0, 'cotto'], [/fagioli/, 105, 7.5, 16, 0.5, 0, 'cotto'],
    [/filetto/, 127, 20.5, 0, 5, 0, 'crudo'], [/manzo|macinato/, 122, 21, 0, 4, 0, 'crudo'], [/pollo|tacchino/, 110, 23, 0, 1.5, 0, 'crudo'], [/orata/, 121, 20, 1, 4, 0, 'crudo'], [/branzino/, 97, 18.5, 0, 2.3, 0, 'crudo'], [/persico/, 91, 19.4, 0, 0.9, 0, 'crudo'], [/gamber/, 75, 17, 0.5, 0.6, 0, 'crudo'], [/salmone/, 200, 20, 0, 13, 0, 'crudo'], [/tonno fresco/, 140, 24, 0, 4.5, 0, 'crudo'], [/verdura/, 28, 2, 3, 0.3],
  ];
  const ROLE = { carboidrati: 'c', carbo: 'c', proteine: 'p', grassi: 'g' }, MAC = { c: 'c', p: 'p', g: 'f' }, KC = { c: 4, p: 4, g: 9 };
  const MEAL = [[/^colazione/, ['col']], [/^spuntino\s*1|^spuntino mattin|^meta mattina/, ['sp1']], [/^spuntino|^merenda/, ['sp2']], [/^pranzo\s*(?:e|\/)\s*cena/, ['pra', 'cena']], [/^pranzo/, ['pra']], [/^cena/, ['cena']]];
  const QTY = /^(\d+(?:[.,]\d+)?)\s*(g|gr|ml|pz)\.?$/i;
  const MO = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  const join = (a, b) => (a ? a + ' ' : '') + b;
  const cap = (t) => t && t[0].toUpperCase() + t.slice(1);

  // Nome leggibile: via la nota di frequenza, i marchi lunghi e le precisazioni da banca dati.
  function tidy(t) {
    return cap(t.replace(/\(\s*\d+\s*volt[ae][^)]*\)/gi, ' ').replace(/\((?:cad|al pezzo|include)[^)]*\)?/gi, ' ').replace(/,?\s*non preparato/i, '').replace(/\[[^\]]*\]?/g, ' ').replace(/^\+\s*/, '').replace(/^(?:Damiano|Alpro|Consilia)\s*-\s*/i, '')
      .replace(/^Crema di (\w+) Tostati?e? - \w+ 100%/i, (_, x) => 'Crema 100% ' + x.toLowerCase()).replace(/\s+-\s+/g, ' ').replace(/,?\s*specie miste/i, '').replace(/\s+/g, ' ').replace(/\s+,/g, ',').replace(/^Pesce,\s*(\w+),\s*(\w+)/i, '$1 $2').trim());
  }
  function make(raw, q, u, role, quota) {
    const p = plain(raw), h = T.find(([rx]) => rx.test(p)), lim = p.match(/\(\s*(\d+)\s*volt[ae]\s*(?:a|alla)\s*settimana/), pc = /pz/i.test(u), g = pc ? q * (h?.[5] || 50) : q;
    const o = { n: tidy(raw).slice(0, 70), g: Math.round(g * 10) / 10, k: 0, p: 0, c: 0, f: 0, state: '', note: pc ? `${q} pezzi${h?.[5] ? ` da ${h[5]} g` : ': peso stimato'}` : '' };
    if (h) { [, o.k, o.p, o.c, o.f] = h; o.state = h[6] || (/\bcrud/.test(p) ? 'crudo' : ''); if (h[7]) o.chk = 1; }
    else {
      const d = typeof dietFood === 'function' && typeof FOODS !== 'undefined' && dietFood(tidy(raw), raw, FOODS);
      if (d && !d.partial) { for (const k of 'kpcf') o[k] = d.food[k]; o.state = d.food.state || ''; }
      else if (quota && g) { const m = Math.min(100, quota / g * 100); o[MAC[role]] = Math.round(m * 10) / 10; o.k = Math.round(m * KC[role]); }
      o.chk = 1;
    }
    if (lim) o.lim = +lim[1];
    return o;
  }

  // «Se utilizzi X, riduci/elimina la quota di Y» → regola che l'app applica da sola.
  const st6 = (t) => plain(t).split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !/^(?:gli|una|uno|del|dei|con|per|che)$/.test(w)).map((w) => w.replace(/[aeiou]+$/, '').slice(0, 6));
  const same = (phrase, name) => { const a = st6(phrase), b = st6(name); return a.length > 0 && a.every((x) => b.includes(x)); };
  function rulesOf(notes, slots, warn, where) {
    const out = [];
    for (const n of notes) {
      const m = plain(n).match(/^se (?:utilizzi|usi|scegli)\s+(.+?),?\s+(riduci|dimezza|elimina|la quota di \w+ non)\b(.*)$/); if (!m) continue;
      const t = /carbo/.test(m[2] + m[3]) ? 'c' : /grass/.test(m[2] + m[3]) ? 'g' : /prote/.test(m[2] + m[3]) ? 'p' : ''; if (!t) continue;
      const fr = m[3].match(/di (\d)\/(\d)/), ab = m[3].match(/a (\d+(?:[.,]\d+)?)\s*g/), pc = m[3].match(/del (\d+)\s*%/);
      const r = { t, txt: n };
      if (/^(?:elimina|la quota)/.test(m[2])) r.x = 0; else if (m[2] === 'dimezza') r.x = 0.5; else if (fr) r.x = Math.round((1 - fr[1] / fr[2]) * 1000) / 1000; else if (pc) r.x = 1 - pc[1] / 100; else if (ab) r.abs = num(ab[1]); else { warn.push(`${where}: applica a mano «${n}»`); continue; }
      r.o = [];
      for (const ph of m[1].split(/\s*,\s*|\s+oppure\s+|\s+o\s+/).map((x) => x.replace(/^(?:il|lo|la|le|i|gli|l)[\s'’]+/, '')).filter(Boolean)) {
        let hit = 0; slots.forEach((s, j) => { if (s.r !== t) s.o.forEach((o, i) => { if (same(ph, o.raw)) { r.o.push(`${j}.${i}`); hit++; } }); });
        if (!hit) warn.push(`${where}: la nota cita «${ph}», che non trovo tra le scelte.`);
      }
      if (r.o.length) out.push(r);
    }
    return out;
  }

  function readDay(items, page, d, chk, warn) {
    let sec = null, role = '', quota = null, cur = null, mode = '', buf = '', notes = null;
    const secs = [];
    for (const it of items) {
      const t = it.t, p = plain(t);
      if (it.y < 32 || it.y > 740 || it.h > 18 || /^\d\d$/.test(t)) continue;
      const mm = it.h > 11.8 && it.h < 18 && MEAL.find(([rx]) => rx.test(p));
      if (mm) { sec = { m: mm[1], slots: [], notes: [] }; secs.push(sec); role = ''; notes = null; cur = null; buf = ''; continue; }
      if (!sec) continue;
      if (ROLE[p] && it.h > 10) { role = ROLE[p]; quota = null; cur = { r: role, q: 0, o: [] }; sec.slots.push(cur); mode = 'first'; buf = ''; continue; }
      if (/^note( sulla)?( preparazione)?$/.test(p)) { notes = sec.notes; role = ''; continue; }
      if (notes) {
        if (/^preparazione$/.test(p)) continue;
        const last = notes[notes.length - 1];
        if (last && Math.abs(last.y - it.y) < 3) last.t = join(last.t, t);
        else if (last && !/[.!]$/.test(last.t) && !/^(?:nota bene|se )/.test(p)) { last.t = join(last.t, t); last.y = it.y; } else notes.push({ t, y: it.y });
        continue;
      }
      if (!role) continue;
      const q = t.match(QTY);
      if (q && quota === null) { quota = num(q[1]); cur.q = quota; continue; }
      if (/^oppure$/.test(p)) { mode = 'alt'; buf = ''; continue; }
      if (t === '+') { mode = 'plus'; buf = ''; continue; }
      if (/^[-–—]$/.test(t) && !buf) continue;
      if (q) {
        chk.seen++; if (!buf) { warn.push(`${d.label}: una quantità (${t}) è senza alimento.`); continue; }
        const o = make(buf, num(q[1]), q[2], role, quota), last = cur.o[cur.o.length - 1]; o.raw = buf; buf = '';
        if (mode === 'plus' && last) (last.plus ||= []).push(o); else cur.o.push(o);
        chk.read++; mode = ''; continue;
      }
      buf = join(buf, t);
    }
    for (const s of secs) {
      const slots = s.slots.filter((x) => x.o.length), notes2 = s.notes.map((n) => n.t.replace(/\s+/g, ' ').trim()), where = `${d.label}, ${s.m.length > 1 ? 'pranzo e cena' : { col: 'colazione', sp1: 'spuntino 1', sp2: 'spuntino 2', pra: 'pranzo', cena: 'cena' }[s.m[0]]}`;
      const rules = rulesOf(notes2, slots, warn, where);
      const veg = notes2.map((n) => plain(n).match(/aggiungi (\d+)\s*g di verdur/)).find(Boolean);
      const clean = slots.map((x) => ({ r: x.r, q: x.q, o: x.o.map(({ raw, plus, ...o }) => ({ ...o, ...(plus ? { plus: plus.map(({ raw: _, ...y }) => y) } : {}) })) }));
      if (veg) clean.push({ r: 'v', q: 0, o: [make('Verdura di stagione', num(veg[1]), 'g', 'c', 0)] });
      for (const m of s.m) { d.meals[m] = JSON.parse(JSON.stringify(clean)); d.notes[m] = notes2; d.rules[m] = JSON.parse(JSON.stringify(rules)); }
    }
    return secs.length;
  }

  function parse(pages) {
    const days = [], warn = [], chk = { seen: 0, read: 0 }, out = { days, week: [], sup: [], water: 0, salt: 0, steps: 0, start: '', weeks: 0, goals: {}, pages: {}, warn, chk };
    const table = [];
    pages.forEach((raw, pi) => {
      const items = raw.filter((i) => i.str && i.str.trim()).map((i) => ({ t: i.str.replace(/\s+/g, ' ').trim(), x: i.transform[4], y: i.transform[5], h: Math.abs(i.transform[3]) || i.height || 10 }));
      const title = items.filter((i) => i.h > 18).map((i) => i.t).join(' '), p = plain(title), all = items.map((i) => i.t).join(' '), pa = plain(all);
      let m;
      if (/^giorn[io] di /.test(p) && /carboidrati/.test(pa)) {
        const label = title.replace(/\(.*/, '').trim(), key = plain(label); let d = days.find((x) => plain(x.label) === key);
        if (!d) {
          const type = /ripos|\boff\b/.test(key) ? 'off' : /pesi|allenament|palestra|\bon\b/.test(key) ? 'on' : 'alt', f = title.match(/\((\d)\s*x/i);
          d = { n: days.length + 1, label, short: type === 'on' && /pesi/.test(key) ? 'Pesi' : cap(label.replace(/^giorn[io] di\s+/i, '').split(' ')[0]), type, freq: f ? +f[1] : 0, train: type !== 'off', page: pi + 1, meals: {}, notes: {}, rules: {} }; days.push(d);
        }
        readDay(items, pi + 1, d, chk, warn); return;
      }
      if (/pianificazione calorica/.test(pa)) {
        for (let i = 0; i < items.length; i++) { const w = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'].indexOf(plain(items[i].t).slice(0, 3)); if (w < 0 || items[i].t.length > 10) continue; const v = items.slice(i + 1, i + 5).map((x) => num(x.t.replace(/\.(?=\d{3}\b)/, ''))); if (v.length === 4 && v.every(Boolean)) table[w] = { k: v[0], c: v[1], p: v[2], f: v[3] }; }
        out.pages.week = pi + 1;
      }
      if ((m = pa.match(/data di stipula.*?(\d\d)\/(\d\d)\/(\d{4})/))) out.start = `${m[3]}-${m[2]}-${m[1]}`;
      if ((m = pa.match(/(\d+) settimane/)) && /durata del piano/.test(pa)) out.weeks = +m[1];
      if ((m = pa.match(/acqua giornaliera (\d+(?:[.,]\d+)?)\s*l\b/))) out.water = num(m[1]);
      if ((m = pa.match(/sale giornaliero (\d+(?:[.,]\d+)?)\s*g/))) out.salt = num(m[1]);
      if ((m = pa.match(/(\d{4,5}) passi/))) out.steps = +m[1];
      const ih = items.findIndex((i) => plain(i.t) === 'integratore');
      if (ih >= 0) {
        out.pages.sup = pi + 1;
        const cols = items.slice(ih, ih + 4).map((i) => i.x), rows = []; let lc = 9;
        for (const i of items.slice(ih + 4)) { if (i.h > 12 || i.y < 32 || /^\d\d$/.test(i.t)) break; let c = 0; cols.forEach((x, j) => { if (i.x >= x - 4) c = j; }); if (c === 0 && lc > 0) rows.push(['', '', '', '']); lc = c; const r = rows[rows.length - 1]; if (r) r[c] = join(r[c], i.t); }
        for (const r of rows) if (r[1]) out.sup.push({ n: cap(r[0].replace(/\[.*?\]/g, '').replace(/^.*?—\s*/, '').replace(/[™®]/g, '').replace(/\s+-\s+.*$/, '').replace(/\s+/g, ' ').trim()).slice(0, 60), when: r[1].split(/\s+e\s+|,|\//i).map((x) => x.trim()).filter(Boolean), dose: r[2].slice(0, 40), note: r[3].slice(0, 140) });
      }
    });
    if (days.length < 1 || chk.read < 6) return null;
    // Ogni riga della tabella settimanale va alla giornata con la stessa somma di carboidrati.
    for (const d of days) { const S = (r) => Object.values(d.meals).reduce((a, sl) => a + sl.filter((s) => s.r === r).reduce((b, s) => b + (s.q || 0), 0), 0); d.sum = { c: S('c'), p: S('p'), f: S('g') }; }
    if (table.filter(Boolean).length === 7) {
      out.week = table.map((t) => { const d = days.filter((x) => Math.abs(x.sum.c - t.c) < 6 && Math.abs(x.sum.p - t.p) < 6)[0]; return d ? d.type : ''; });
      if (out.week.some((x) => !x)) { warn.push('Non riesco ad assegnare tutti i giorni della settimana: controllali.'); out.week = out.week.map((x) => x || 'off'); }
      table.forEach((t, i) => { out.goals[out.week[i]] ||= t; });
      for (const d of days) { const n = out.week.filter((x) => x === d.type).length; if (d.freq && n !== d.freq) warn.push(`${d.short}: il piano dice ${d.freq} giorni a settimana, la tabella ne ha ${n}.`); }
    } else {
      for (const d of days) out.goals[d.type] = { ...d.sum, k: d.sum.c * 4 + d.sum.p * 4 + d.sum.f * 9 };
      const need = days.flatMap((d) => Array(d.freq).fill(d.type)); out.week = Array.from({ length: 7 }, (_, i) => need[i] || days[days.length - 1].type);
    }
    // Stessa nota, dosi diverse: se una riduzione toglie carboidrati in modo diverso dalle altre giornate, va chiesto.
    const cut = days.map((d) => ({ d, r: (d.rules.col || []).find((r) => r.t === 'c'), q: (d.meals.col || []).find((s) => s.r === 'c')?.q })).filter((x) => x.r && x.q && x.r.x != null).map((x) => ({ ...x, g: Math.round(x.q * (1 - x.r.x)) }));
    if (cut.length > 2) { const med = cut.map((x) => x.g).sort((a, b) => a - b)[cut.length >> 1]; for (const x of cut) if (Math.abs(x.g - med) > 3) warn.push(`Da chiedere al nutrizionista: con «${x.r.txt}» nei giorni di ${x.d.short.toLowerCase()} togli ${x.g} g di carboidrati, negli altri giorni ${med} g.`); }
    if (chk.seen !== chk.read) warn.push(`${chk.seen - chk.read} quantità non abbinate a un alimento.`);
    for (const d of days) delete d.sum;
    return out;
  }
  return { parse, same };
})();
if (typeof module !== 'undefined') module.exports = PROTO;
