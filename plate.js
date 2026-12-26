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
  // Istruzioni per l'IA: le manda l'app a ogni scatto, così migliorano senza ritoccare il Comando.
  const ask = (meal, plate) => `Guarda la foto di un pasto (${meal}, cucina italiana) e stima cosa c'è e quanto pesa.
Prima ragiona in massimo tre righe: usa come scala ${plate ? `il piatto, largo ${plate} cm da bordo a bordo, e` : ''} una forchetta da tavola, lunga circa 20 cm; valuta che parte del piatto copre ogni alimento e quanto è alto il cibo, perché visto dall'alto sembra meno di quello che è.
Poi scrivi una riga per alimento, esattamente così:
nome | cotto o crudo | grammi | sicuro o incerto
Regole:
- Nomi italiani semplici e completi: formato e condimento per i primi, taglio e cottura per la carne, per esempio "rigatoni al sugo di pomodoro".
- Un piatto composto è una riga sola, con il peso totale condimento compreso. Alimenti separati nel piatto sono righe separate.
- Pesa solo la parte commestibile, come si trova nel piatto. Se vedi pezzi contabili, contali e moltiplica.
- Controlla il peso con le porzioni abituali: un primo condito 250-350 g, un secondo di carne o pesce 120-180 g, un contorno 150-200 g. Scostati se la foto mostra chiaramente altro.
- Se le foto sono più di una, mostrano lo stesso pasto: conta ogni alimento una volta sola.
- Scrivi "incerto" se non sei sicuro di cosa sia. Non contare due volte lo stesso alimento e non calcolare le calorie.`;
  return { primo, split, near, ask };
})();
if (typeof module !== 'undefined') module.exports = PLATE;
