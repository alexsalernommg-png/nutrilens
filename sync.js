// Archivio dei dati fuori dall'app: un repository GitHub privato dell'utente.
// Ogni dispositivo unisce le proprie modifiche a quelle degli altri partendo dall'ultima versione comune.
const SYNC = (() => {
  const REPO = 'nutrilens-dati', FILE = 'dati.json', KEY = 'nutrilens2-sync', VER = 1;
  const canon = (x) => (Array.isArray(x) ? x.map(canon) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().filter((k) => x[k] !== undefined).map((k) => [k, canon(x[k])])) : x);
  const eq = (a, b) => a === b || JSON.stringify(canon(a)) === JSON.stringify(canon(b));
  const isO = (x) => !!x && typeof x === 'object' && !Array.isArray(x), empty = (x) => x == null || x === '' || x === 0 || (typeof x === 'object' && !Object.keys(x).length);
  const ided = (x) => Array.isArray(x) && x.length > 0 && x.every((e) => isO(e) && typeof e.id === 'string' && e.id);
  // b: ultima versione comune, l: questo dispositivo, r: archivio.
  function merge(b, l, r, key = '') {
    if (eq(l, r)) return l; if (b !== undefined && eq(l, b)) return r; if (b !== undefined && eq(r, b)) return l;
    if (key === 'diet' && b === undefined) return empty(r?.plan) && empty(r?.items) ? l : r;
    if (key !== 'diet') {
      if ([b, l, r].some(ided) && [b, l, r].every((x) => x === undefined || (Array.isArray(x) && (!x.length || ided(x))))) {
        const M = (x) => new Map((x || []).map((e) => [e.id, e])), B = M(b), L = M(l), R = M(r), out = [];
        for (const id of new Set([...L.keys(), ...R.keys()])) {
          const x = B.get(id), y = L.get(id), z = R.get(id);
          if (y && z) out.push(merge(x, y, z)); else if (!x) out.push(y || z); else if (!eq(x, y || z)) out.push(y || z);
        }
        return out;
      }
      if (isO(l) && isO(r)) {
        const o = {};
        for (const k of new Set([...Object.keys(l), ...Object.keys(r), ...Object.keys(b || {})])) { const v = merge(b?.[k], l[k], r[k], k); if (v !== undefined) o[k] = v; }
        return o;
      }
      if (key === 'qty' && [b, l, r].every((x) => typeof x === 'number')) return Math.max(0, Math.round((l + r - b) * 10) / 10);
    }
    if (b === undefined) return empty(r) ? l : r;
    return l === undefined ? r : l;
  }
  // Restano sul dispositivo: foto, bozza, aspetto e chiavi.
  function strip(S) {
    const { draft, theme, usda, backup, ...o } = JSON.parse(JSON.stringify(S));
    for (const d of Object.values(o.days || {})) delete d.photo;
    return o;
  }

  let m = null; try { m = JSON.parse(localStorage.getItem(KEY)); } catch { /* memoria non disponibile */ }
  const keep = () => { try { m ? localStorage.setItem(KEY, JSON.stringify(m)) : localStorage.removeItem(KEY); } catch { /* piena */ } };
  const enc = (t) => { const u = new TextEncoder().encode(t); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
  const dec = (t) => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g, '')), (c) => c.charCodeAt(0)));
  const fail = (code, msg) => Object.assign(new Error(msg || code), { code });
  async function api(path, opt = {}, tok = m.tok) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 20000); let r;
    try { r = await fetch('https://api.github.com/' + path, { cache: 'no-store', signal: ac.signal, method: opt.method || 'GET', headers: { authorization: `Bearer ${tok}`, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28' }, body: opt.body ? JSON.stringify(opt.body) : undefined }); } catch { throw fail('rete'); } finally { clearTimeout(t); }
    if (r.status === 401) throw fail('chiave'); if (r.status === 404) return null; if (r.status === 409 || r.status === 422) throw fail('conflitto');
    if (!r.ok) throw fail(r.status === 403 ? 'permesso' : 'server', String(r.status));
    return r.json();
  }
  const base = () => `repos/${m.owner}/${REPO}/`;
  async function get(path) {
    const j = await api(base() + 'contents/' + path); if (!j) return null;
    const c = j.content || (await api(base() + 'git/blobs/' + j.sha)).content; return { sha: j.sha, text: dec(c) };
  }
  const put = (path, text, message, sha) => api(base() + 'contents/' + path, { method: 'PUT', body: { message, content: enc(text), ...(sha ? { sha } : {}) } }).then((j) => { if (!j) throw fail('permesso'); return j; });
  // Rilegge e riprova se un altro dispositivo ha scritto nel frattempo.
  async function edit(path, message, fn) {
    for (let i = 0; i < 4; i++) { const f = await get(path), v = fn(f ? JSON.parse(f.text) : null); if (v === undefined) return; try { return await put(path, JSON.stringify(v, null, 1), message, f?.sha); } catch (e) { if (e.code !== 'conflitto' || i === 3) throw e; } }
  }
  const dev = () => { const u = navigator.userAgent; return /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'dispositivo'; };

  async function connect(tok) {
    tok = String(tok).trim(); if (!/^(github_pat_|ghp_)\w{20,}$/.test(tok)) throw fail('formato');
    const u = await api('user', {}, tok); if (!u?.login) throw fail('chiave');
    const r = await api(`repos/${u.login}/${REPO}`, {}, tok); if (!r) throw fail('archivio');
    if (!r.private) throw fail('pubblico');
    m = { tok, owner: u.login, id: m?.id || Math.random().toString(36).slice(2, 10), at: 0 }; keep();
  }
  const disconnect = () => { m = null; keep(); };

  let busy = false, again = false;
  // host: { local() dati attuali, clean(o) controllo, apply(o) scrive nell'app, free() nessuna finestra aperta, today(), changed() }
  function settle(h) { if (!m?.pend || !h.free()) return; const { from, to } = m.pend, now = h.local(), out = h.clean(merge(from, now, to)); delete m.pend; m.base = to; keep(); if (!eq(now, out)) h.apply(out); }
  async function run(h) {
    if (!m) return; settle(h); if (m.pend || busy) { again = true; return; }
    busy = true; again = false; h.changed();
    try {
      for (let i = 0; ; i++) {
        const f = await get(FILE), remote = f ? h.clean(JSON.parse(f.text)) : null, local = h.local(), out = remote ? h.clean(merge(m.base, local, remote)) : local;
        if (!remote || !eq(out, remote)) { try { await put(FILE, JSON.stringify(out), `Dati da ${dev()}`, f?.sha); } catch (e) { if (e.code === 'conflitto' && i < 4) continue; throw e; } }
        m.pend = { from: local, to: out }; m.at = Date.now(); m.err = ''; keep(); settle(h);
        if (m.copy !== h.today()) { try { await put(`copie/${h.today()}.json`, JSON.stringify(out), `Copia del ${h.today()}`); } catch (e) { if (e.code !== 'conflitto') throw e; } if (m) { m.copy = h.today(); keep(); } }
        break;
      }
    } catch (e) { if (m) { m.err = e.code || 'server'; keep(); } } finally { busy = false; h.changed(); }
    if (again && m && !m.err && !m.pend) { again = false; setTimeout(() => run(h), 1500); }
  }
  const copies = async () => ((await api(base() + 'contents/copie')) || []).map((x) => x.name.replace('.json', '')).filter((x) => /^\d{4}-\d\d-\d\d$/.test(x)).sort().reverse().slice(0, 60);
  const copy = async (d) => { const f = await get(`copie/${d}.json`); if (!f) throw fail('server'); return JSON.parse(f.text); };

  // ---------- notifiche ----------
  const FLOW = `name: Avvisi scadenze
on:
  schedule:
    - cron: '43 7 * * *'
      timezone: 'Europe/Rome'
    - cron: '13 9 * * *'
      timezone: 'Europe/Rome'
    - cron: '43 12 * * *'
      timezone: 'Europe/Rome'
    - cron: '13 18 * * *'
      timezone: 'Europe/Rome'
  push:
    paths: ['dati.json', 'avvisi/prova.json']
  workflow_dispatch:
permissions:
  contents: write
concurrency: avvisi
jobs:
  avvisi:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    env:
      GH_TOKEN: \${{ github.token }}
    steps:
      - run: |
          gh api -H 'Accept: application/vnd.github.raw+json' "repos/$GITHUB_REPOSITORY/contents/avvisi/invia.js" > invia.js
          node invia.js
`;
  const b64u = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const raw = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  async function sameOr(path, text, msg) { const f = await get(path); if (f?.text !== text) await put(path, text, msg, f?.sha); }
  const install = async () => { await sameOr('avvisi/invia.js', await (await fetch('avvisi.js')).text(), 'Programma degli avvisi'); await sameOr('.github/workflows/avvisi.yml', FLOW, 'Orario degli avvisi'); m.ver = VER; keep(); };
  async function pushOn() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) throw fail('nopush');
    if ((await Notification.requestPermission()) !== 'granted') throw fail('negato');
    let k = await get('avvisi/chiavi.json');
    if (!k) {
      const p = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']), v = { pub: b64u(await crypto.subtle.exportKey('raw', p.publicKey)), jwk: await crypto.subtle.exportKey('jwk', p.privateKey), sub: location.origin + location.pathname };
      try { await put('avvisi/chiavi.json', JSON.stringify(v), 'Chiavi degli avvisi'); } catch (e) { if (e.code !== 'conflitto') throw e; }
      k = await get('avvisi/chiavi.json');
    }
    const pub = JSON.parse(k.text).pub, reg = await navigator.serviceWorker.ready; let s = await reg.pushManager.getSubscription();
    if (s && b64u(s.options.applicationServerKey) !== pub) { await s.unsubscribe(); s = null; }
    s ||= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw(pub) });
    await install(); await register(s); await test();
  }
  async function register(s) { const j = s.toJSON(); await edit('avvisi/dispositivi.json', 'Dispositivo per gli avvisi', (o) => ({ ...(o || {}), [m.id]: { name: dev(), sub: { endpoint: j.endpoint, keys: j.keys } } })); m.push = j.endpoint; keep(); }
  const test = () => edit('avvisi/prova.json', 'Notifica di prova', () => ({ id: Date.now() }));
  async function pushOff() { await edit('avvisi/dispositivi.json', 'Avvisi disattivati', (o) => { if (!o?.[m.id]) return undefined; delete o[m.id]; return o; }); const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); await s?.unsubscribe(); m.push = ''; keep(); }
  // L'iPhone può rinnovare l'indirizzo delle notifiche: se cambia, lo aggiorna.
  async function pushCheck() { if (!m?.push) return; try { const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (!s) { m.push = ''; keep(); } else if (s.endpoint !== m.push) await register(s); if (m.ver !== VER) await install(); } catch { /* al prossimo avvio */ } }
  return { merge, strip, eq, connect, disconnect, run, settle, copies, copy, pushOn, pushOff, pushCheck, test, FLOW, get state() { return m && { owner: m.owner, at: m.at, err: m.err, push: !!m.push, busy }; } };
})();
if (typeof module !== 'undefined') module.exports = SYNC;
