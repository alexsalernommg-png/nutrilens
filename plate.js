// Dalla foto al piatto. L'IA riconosce bene il cibo ma pesa male: qui il nome resta suo,
// le quantità si chiudono con ciò che chi cucina sa già (la pasta a crudo, il condimento).
const PLATE = (() => {
  const SAUCE = [[/ragu|bolognes|sugo di carne/, 'Ragù', 100], [/pesto/, 'Pesto', 30], [/noci/, 'Salsa di noci', 40], [/sugo|pomodor|napoletan/, 'Salsa di pomodoro', 100]];
  const ONE_DISH = /al forno|fagioli|ceci|lenticchi|insalata|ripien|in brodo/;
  // Un primo di cui si conosce il peso a crudo: di che base è fatto e quanto cresce in cottura.
  function primo(name, foods) {
    const t = plain(name), d = dish(name), pasta = d.head === 'past';
    const riso = /^(riso|risotto)\b/.test(t); if ((!pasta && !riso) || ONE_DISH.test(t)) return null;
    const by = (n) => foods.find((f) => f.name === n);
    const base = by(pasta ? (/integral/.test(t) ? 'Pasta integrale cruda' : 'Pasta cruda') : (/integral/.test(t) ? 'Riso integrale crudo' : 'Riso crudo'));
    const label = pasta ? (name.trim().split(/\s+/)[0]) : 'Riso', grow = pasta ? 2.25 : 2.6;
    const s = SAUCE.find(([re]) => re.test(t)); if (s) return { base, label, grow, sauce: by(s[1]), usual: s[2] };
    const h = lookup(name, 'cotto', foods); if (h && !h.partial && !/^(Pasta cotta|Riso cotto|Risotto)$/.test(h.food.name)) return { base, label, grow, whole: h.food };
    const rest = t.split(/[^a-z0-9]+/).slice(1).join(' '), r = toks(rest).length ? lookup(rest, 'cotto', foods) : null;
    return { base, label, grow, sauce: r && !r.partial ? r.food : null, usual: r && !r.partial ? (r.food.k > 300 ? 20 : 100) : 0, missing: toks(rest).length && !(r && !r.partial) ? rest : '' };
  }
  // Le voci da scrivere nel diario per un piatto descritto a crudo.
  function split(f, foods) {
    const p = f.raw ? primo(f.name, foods) : null; if (!p) return null;
    if (p.whole) return [{ food: p.whole, n: f.name, g: Math.round(f.raw * p.grow * 1.35), state: 'cotto', est: true }];
    const out = [{ food: p.base, n: p.label, g: f.raw, state: 'crudo', est: false }], sg = f.sg ?? p.usual;
    if (p.sauce && sg) out.push({ food: p.sauce, n: p.sauce.name, g: sg, state: p.sauce.state || 'cotto', est: true });
    return out;
  }
  // Quando il nome è letto solo in parte: altri alimenti plausibili fra cui scegliere.
  function near(name, chosen, foods) {
    const w = toks(name);
    return foods.map((f) => ({ f, s: Math.max(...f.al.map((a) => { const t = toks(a), hit = t.filter((x) => w.includes(x)).length; return hit ? hit * 10 - (t.length - hit) * 4 : 0; })) }))
      .filter((x) => x.s > 0 && x.f.name !== chosen && x.f.state !== 'crudo').sort((a, b) => b.s - a.s).slice(0, 3).map((x) => x.f.name);
  }
  // Istruzioni per l'IA, in un solo paragrafo e senza virgolette: vanno incollate nel Comando. Le misure stanno scritte sotto la foto.
  const fixed = "Guarda la foto di un pasto italiano. Sotto la foto è scritto quale pasto è e quanto misurano piatto e forchetta: usale come scala. Se le foto sono più di una mostrano lo stesso pasto. Prima ragiona in massimo tre righe su quanto spazio copre ogni alimento e quanto è alto, perché dall'alto sembra meno di quello che è. Poi scrivi una riga per alimento in questo formato: nome | cotto o crudo | grammi | sicuro o incerto. Usa nomi italiani semplici e completi, con formato e condimento per i primi. Un piatto composto è una riga sola con il peso totale, condimento compreso; alimenti separati sono righe separate. Pesa solo la parte commestibile. Come controllo, un primo condito pesa di solito 250-350 grammi, un secondo 120-180, un contorno 150-200. Non contare due volte lo stesso alimento e non calcolare le calorie.";
  return { primo, split, near, fixed };
})();
if (typeof module !== 'undefined') module.exports = PLATE;
