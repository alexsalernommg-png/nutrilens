// Gira ogni mattina nell'archivio privato dell'utente (GitHub Actions) e invia le notifiche di scadenza.
// Nessuna libreria esterna: cifratura Web Push (RFC 8291/8188) e firma VAPID con le funzioni di Node.
const C = require('crypto');
const b64 = (b) => Buffer.from(b).toString('base64url'), un = (s) => Buffer.from(s, 'base64url');
const hkdf = (salt, ikm, info, n) => Buffer.from(C.hkdfSync('sha256', ikm, salt, info, n));

function encrypt(sub, text, test) {
  const ua = un(sub.keys.p256dh), auth = un(sub.keys.auth), e = C.createECDH('prime256v1');
  if (test) e.setPrivateKey(test.key); else e.generateKeys();
  const pub = e.getPublicKey(), salt = test ? test.salt : C.randomBytes(16);
  const ikm = hkdf(auth, e.computeSecret(ua), Buffer.concat([Buffer.from('WebPush: info\0'), ua, pub]), 32);
  const key = hkdf(salt, ikm, Buffer.from('Content-Encoding: aes128gcm\0'), 16), iv = hkdf(salt, ikm, Buffer.from('Content-Encoding: nonce\0'), 12);
  const c = C.createCipheriv('aes-128-gcm', key, iv), rs = Buffer.alloc(4); rs.writeUInt32BE(4096);
  return Buffer.concat([salt, rs, Buffer.from([pub.length]), pub, c.update(Buffer.concat([Buffer.from(text), Buffer.from([2])])), c.final(), c.getAuthTag()]);
}
function vapid(endpoint, keys, now = Date.now()) {
  const head = b64(JSON.stringify({ typ: 'JWT', alg: 'ES256' })), body = b64(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 43200, sub: keys.sub }));
  const sig = C.sign('sha256', Buffer.from(`${head}.${body}`), { key: C.createPrivateKey({ key: keys.jwk, format: 'jwk' }), dsaEncoding: 'ieee-p1363' });
  return `vapid t=${head}.${body}.${b64(sig)}, k=${keys.pub}`;
}
const days = (a, b) => Math.round((Date.parse(b + 'T00:00Z') - Date.parse(a + 'T00:00Z')) / 864e5);
const when = (n) => (n === 0 ? 'oggi' : n === 1 ? 'domani' : `tra ${n} giorni`);
// Avvisi a 7, 3 e 1 giorno: ognuno parte una volta sola, anche se quel giorno il controllo è saltato.
function due(data, seen, today) {
  const list = [], next = {};
  for (const p of data.pantry || []) {
    if (!(p.qty > 0) || !p.exp) continue;
    const n = days(today, p.exp), id = `${p.id}|${p.exp}`, had = seen[id] || []; if (had.length) next[id] = had;
    if (n < 0 || n > 7) continue;
    const step = n <= 1 ? 1 : n <= 3 ? 3 : 7; if (had.some((x) => x <= step)) continue;
    next[id] = [...had, step]; list.push({ name: p.name, n });
  }
  list.sort((a, b) => a.n - b.n);
  if (!list.length) return { next, msg: null };
  const groups = new Map(); for (const x of list) groups.set(x.n, [...(groups.get(x.n) || []), x.name]);
  const body = [...groups].map(([n, l]) => { const s = l.slice(0, 5).join(', ') + (l.length > 5 ? ` e altri ${l.length - 5}` : ''), w = when(n); return `${w[0].toUpperCase()}${w.slice(1)}: ${s}`; }).join('\n').slice(0, 900);
  return { next, msg: { title: list.length === 1 ? `${list[0].name} scade ${when(list[0].n)}` : `${list.length} alimenti in scadenza`, body: list.length === 1 ? 'Apri la dispensa per usarlo in tempo.' : body } };
}
async function main(env, get = fetch, clock = new Date()) {
  const api = `https://api.github.com/repos/${env.GITHUB_REPOSITORY}/contents/`, H = { authorization: `Bearer ${env.GH_TOKEN}`, 'user-agent': 'nutrilens', 'x-github-api-version': '2022-11-28' };
  const read = async (p) => { const r = await get(api + p, { headers: { ...H, accept: 'application/vnd.github.raw+json' } }); if (r.status === 404) return null; if (!r.ok) throw new Error(`${p}: ${r.status}`); return JSON.parse(await r.text()); };
  const write = async (p, o, m) => {
    const r = await get(api + p, { headers: { ...H, accept: 'application/vnd.github.object+json' } }), sha = r.ok ? (await r.json()).sha : undefined;
    const w = await get(api + p, { method: 'PUT', headers: H, body: JSON.stringify({ message: m, content: Buffer.from(JSON.stringify(o, null, 1)).toString('base64'), sha }) }); if (!w.ok) throw new Error(`scrittura ${p}: ${w.status}`);
  };
  const part = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(clock).map((x) => [x.type, x.value]));
  const today = `${part.year}-${part.month}-${part.day}`, hour = +part.hour;
  const [data, keys, devs, st0, test] = [await read('dati.json'), await read('avvisi/chiavi.json'), await read('avvisi/dispositivi.json'), await read('avvisi/stato.json'), await read('avvisi/prova.json')];
  const st = st0 || { seen: {} }, isTest = !!test && test.id !== st.test;
  if (!keys || !devs || !Object.keys(devs).length) return 'nessun dispositivo con le notifiche attive';
  const daily = st.day !== today && hour >= 7 && hour < 22; if (!isTest && !daily) return 'già controllato oggi, o fuori orario';
  const d = daily ? due(data || {}, st.seen || {}, today) : { next: st.seen || {}, msg: null };
  const msgs = [...(isTest ? [{ title: 'NutriLens: notifiche attive', body: 'Ti avviso 7, 3 e 1 giorno prima di ogni scadenza.' }] : []), ...(d.msg ? [d.msg] : [])];
  let ok = 0, gone = false;
  for (const m of msgs) for (const [id, x] of Object.entries(devs)) {
    if (x.gone) continue;
    const r = await get(x.sub.endpoint, { method: 'POST', headers: { authorization: vapid(x.sub.endpoint, keys), 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: '43200', urgency: 'high' }, body: encrypt(x.sub, JSON.stringify(m)) });
    if (r.ok) ok++; else { console.log(`${id}: ${r.status} ${await r.text()}`); if (r.status === 404 || r.status === 410) { x.gone = true; gone = true; } }
  }
  if (gone) await write('avvisi/dispositivi.json', devs, 'Dispositivo non più raggiungibile');
  if (msgs.length && !ok) throw new Error('nessuna notifica consegnata');
  await write('avvisi/stato.json', { ...st, ...(daily ? { day: today, seen: d.next } : {}), ...(isTest ? { test: test.id } : {}), last: clock.toISOString() }, 'Controllo scadenze');
  return `inviate ${ok}`;
}
module.exports = { encrypt, vapid, due, main };
if (require.main === module) main(process.env).then((x) => console.log(x)).catch((e) => { console.error(e.message); process.exit(1); });
