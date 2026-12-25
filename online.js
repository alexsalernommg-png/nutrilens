// Ricerca alimenti in rete: Open Food Facts (confezionati) e USDA FoodData Central (generici, in inglese).
const ONLINE = (() => {
  const n1 = (x) => Math.round((Number(x) || 0) * 10) / 10;
  // Atwater: scarta le schede con calorie incompatibili con i macro.
  const sane = (f) => f.name && f.k > 0 && f.k <= 905 && f.p + f.c + f.f <= 105 && Math.abs(4 * f.p + 4 * f.c + 9 * f.f - f.k) <= Math.max(60, f.k * .35);
  const get = async (url) => {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 9000);
    try { const r = await fetch(url, { signal: ac.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); }
  };
  function fromOff(p) {
    const n = p.nutriments || {}, brand = String([].concat(p.brands || '')[0]).split(',')[0];
    const nm = p.product_name_it || p.product_name || '';
    return { name: [nm, nm && !nm.toLowerCase().includes(brand.toLowerCase()) ? brand : ''].filter(Boolean).join(' ').slice(0, 80), code: /^\d{8,13}$/.test(p.code) ? p.code : '', k: n1(n['energy-kcal_100g'] || (Number(n.energy_100g) || 0) / 4.184), p: n1(n.proteins_100g), c: n1(n.carbohydrates_100g), f: n1(n.fat_100g), state: '', por: n1(p.serving_quantity), pz: 0 };
  }
  async function off(q) {
    const fields = 'code,product_name,product_name_it,brands,nutriments,serving_quantity', e = encodeURIComponent(q);
    try { const j = await get(`https://search.openfoodfacts.org/search?q=${e}&langs=it,en&page_size=20&fields=${fields}`); return (j.hits || []).map(fromOff).filter(sane); }
    catch { const j = await get(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${e}&search_simple=1&action=process&json=1&page_size=20&fields=${fields}`); return (j.products || []).map(fromOff).filter(sane); }
  }
  const EN = { pollo: 'chicken', petto: 'breast', tacchino: 'turkey', manzo: 'beef', vitello: 'veal', maiale: 'pork', salmone: 'salmon', tonno: 'tuna', merluzzo: 'cod', gamberi: 'shrimp', uovo: 'egg', uova: 'egg', latte: 'milk', formaggio: 'cheese', ricotta: 'ricotta', yogurt: 'yogurt', riso: 'rice', pasta: 'pasta', pane: 'bread', farro: 'spelt', avena: 'oats', patate: 'potatoes', patata: 'potato', pomodoro: 'tomato', pomodori: 'tomatoes', zucchine: 'zucchini', zucchina: 'zucchini', melanzane: 'eggplant', carote: 'carrots', spinaci: 'spinach', broccoli: 'broccoli', zucca: 'pumpkin', cipolla: 'onion', insalata: 'lettuce', funghi: 'mushrooms', fagioli: 'beans', ceci: 'chickpeas', lenticchie: 'lentils', piselli: 'peas', mela: 'apple', banana: 'banana', pera: 'pear', arancia: 'orange', fragole: 'strawberries', uva: 'grapes', pesca: 'peach', kiwi: 'kiwi', ananas: 'pineapple', avocado: 'avocado', noci: 'walnuts', mandorle: 'almonds', olio: 'oil', burro: 'butter', miele: 'honey', cioccolato: 'chocolate', crudo: 'raw', cotto: 'cooked', bollito: 'boiled' };
  async function usda(q, key) {
    const en = q.toLowerCase().split(/\s+/).filter((w) => !['di', 'il', 'la', 'al', 'alla', 'd', 'e'].includes(w)).map((w) => EN[w] || w).join(' ');
    const j = await get(`https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${encodeURIComponent(key || 'DEMO_KEY')}&query=${encodeURIComponent(en)}&dataType=${encodeURIComponent('Foundation,SR Legacy')}&pageSize=12&requireAllWords=true`);
    return (j.foods || []).map((x) => {
      const v = (...ids) => { for (const id of ids) { const h = (x.foodNutrients || []).find((y) => y.nutrientId === id); if (h) return n1(h.value); } return 0; };
      return { name: String(x.description || '').slice(0, 80), code: '', k: v(1008, 2048, 2047), p: v(1003), c: v(1005), f: v(1004), state: '', por: 0, pz: 0 };
    }).filter(sane);
  }
  async function search(q, key) {
    const [a, b] = await Promise.allSettled([off(q), usda(q, key)]);
    const list = [], seen = new Set();
    for (const [r, src] of [[a, 'Open Food Facts'], [b, 'USDA, in inglese']]) if (r.status === 'fulfilled') for (const f of r.value) {
      const k = f.name.toLowerCase() + '|' + Math.round(f.k);
      if (!seen.has(k)) { seen.add(k); list.push({ o: f, src: 'w', sub: `${Math.round(f.k)} kcal per 100 g · ${src}` }); }
    }
    return { list, down: [a.status === 'rejected' && 'Open Food Facts', b.status === 'rejected' && 'USDA'].filter(Boolean) };
  }
  // Pagine da aprire a mano: funzionano anche dove l'app non può collegarsi.
  const links = (q) => { const e = encodeURIComponent(q); return [['Google', `https://www.google.com/search?q=${e}+calorie+per+100+g`], ['Open Food Facts', `https://it.openfoodfacts.org/cgi/search.pl?search_terms=${e}&search_simple=1&action=process`], ['Tabelle CREA', 'https://www.alimentinutrizione.it/']]; };
  return { search, links };
})();
