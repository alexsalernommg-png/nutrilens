// Copertine dei pasti: tavole viste dall'alto, disegnate dall'app (nessuna foto da scaricare).
const ART = (() => {
  let seed = 1; const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };
  const n = (x) => Math.round(x * 10) / 10;
  const C = (x, y, r, f, o = 1) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" opacity="${o}"/>`;
  const E = (x, y, rx, ry, f, a = 0, o = 1) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${f}" opacity="${o}" transform="rotate(${n(a)} ${n(x)} ${n(y)})"/>`;
  const P = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
  const L = (d, s, w, o = 1) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
  const shade = (x, y, r) => E(x + 5, y + 9, r * 1.02, r, '#000', 0, .1) + E(x + 3, y + 5, r * 1.01, r, '#000', 0, .12);
  const many = (k, cx, cy, rx, ry, fn) => { let s = ''; for (let i = 0; i < k; i++) { const a = rnd(0, 6.28), d = Math.sqrt(rnd(0, 1)); s += fn(cx + Math.cos(a) * d * rx, cy + Math.sin(a) * d * ry, rnd(0, 360), i); } return s; };
  const leaf = (x, y, a, f = '#4c9a4a', s = 1) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)}) scale(${s})">${P('M-13 0C-7-10 6-10 14 0 6 10-7 10-13 0z', f)}${L('M-11 0H11', '#ffffff', .9, .5)}</g>`;
  const tomato = (x, y, r = 10) => C(x + 2, y + 3, r, '#000', .14) + C(x, y, r, '#d93a2b') + C(x - r * .3, y - r * .3, r * .42, '#ff7a62', .8) + P(`M${n(x)} ${n(y - 3)}l2 3 4 0-3 2 1 4-4-2-4 2 1-4-3-2 4 0z`, '#3f7d35');
  const berry = (x, y, r, f, h) => C(x + 1, y + 2, r, '#000', .15) + C(x, y, r, f) + C(x - r * .3, y - r * .35, r * .32, h, .9);
  const straw = (x, y, a) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})">${P('M0 14C-11 8-13-6-6-9c3-1 5 1 6 1s3-2 6-1c7 3 5 17-6 23z', '#d92d3f')}${P('M-7-9l5 3 2-6 2 6 5-3-3 6h-8z', '#4c9a4a')}${[[-4, -1], [3, 0], [0, 5], [-3, 8], [4, 6]].map(([i, j]) => E(i, j, .8, 1.3, '#ffd0a0')).join('')}</g>`;
  const egg = (x, y, a) => E(x + 2, y + 3, 17, 13, '#000', a, .12) + E(x, y, 17, 13, '#fffaf0', a) + C(x, y, 7.5, '#f6b21b') + C(x - 2, y - 2, 2.6, '#ffdd6b');
  const nut = (x, y, a) => E(x + 1, y + 2, 9, 5.5, '#000', a, .15) + E(x, y, 9, 5.5, '#b9773f', a) + L(`M${n(x - 6)} ${n(y)}h12`, '#8f5427', .9, .7);
  const plate = (x, y, r, rim = '#fbf8f4', inner = '#f1ebe4') => shade(x, y, r) + C(x, y, r, rim) + C(x, y, r * .8, inner) + L(`M${n(x - r * .72)} ${n(y - r * .35)}a${r * .8} ${r * .8} 0 0 1 ${n(r * .5)} ${n(-r * .45)}`, '#ffffff', 2.5, .9);
  const fork = (x, y, a, c = '#c9c5cf') => `<g transform="translate(${x} ${y}) rotate(${a})">${L('M0 8V56', c, 6)}${L('M-6-20v17q6 9 12 0v-17M0-20V8', c, 2.6)}</g>`;
  const cloth = (x, y, w, h, a, f) => `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="4" fill="${f}"/>${[-.28, -.18, .18, .28].map((k) => L(`M${n(x - w / 2 + 3)} ${n(y + h * k)}h${w - 6}`, '#ffffff', 2, .45)).join('')}</g>`;
  const board = (a, b, grain) => `<defs><linearGradient id="bg${a.slice(1)}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="300" height="180" fill="url(#bg${a.slice(1)})"/>${[18, 52, 91, 128, 163].map((y) => L(`M-5 ${y}C60 ${y - 7} 150 ${y + 8} 305 ${y - 3}`, grain, 1.4, .28)).join('')}`;
  const set = {
    colazione: () => board('#e9c79a', '#cf9f6b', '#8a5a2e') + cloth(248, 120, 120, 150, 14, '#f3e3cf') + plate(128, 98, 78, '#5d7fa8', '#f8f1e6')
      + C(128, 98, 52, '#fdf8ee') + many(34, 118, 108, 34, 24, (x, y, a) => E(x, y, 5, 3, '#d9a764', a)) + straw(106, 80, -25) + straw(131, 70, 14) + straw(154, 86, 40)
      + many(9, 140, 112, 30, 18, (x, y) => berry(x, y, 7, '#3d4f9e', '#9fb0ff')) + [0, 1, 2, 3].map((i) => E(94 + i * 13, 112 + i * 5, 11, 7, '#f7e29a', 30) + E(94 + i * 13, 112 + i * 5, 7, 4, '#fff3c4', 30)).join('') + leaf(162, 66, -35) + leaf(172, 76, 10)
      + shade(245, 62, 30) + C(245, 62, 30, '#fbf8f4') + C(245, 62, 23, '#5a3520') + C(245, 62, 17, '#8a5a36') + L('M236 58q9-9 18 0', '#e8cba6', 2.5) + L('M273 56q16 4 1 16', '#fbf8f4', 6) + many(8, 258, 142, 26, 16, (x, y, a) => nut(x, y, a)),
    pranzo: () => board('#9a8b7c', '#6f6257', '#3c322b') + plate(150, 96, 82, '#f6f1ea', '#e7ded3')
      + many(26, 132, 74, 38, 26, (x, y, a) => leaf(x, y, a, rnd(0, 1) > .5 ? '#5ba545' : '#88c255', 1.15)) + [0, 1, 2, 3, 4].map((i) => E(176 + i * 7, 112 - i * 9, 26, 7, '#5d8a2f', 38) + E(176 + i * 7, 112 - i * 9, 22, 4.5, '#cfe38a', 38)).join('')
      + many(30, 120, 118, 30, 22, (x, y) => C(x + 1, y + 2, 5.5, '#000', .13) + C(x, y, 5.5, '#e6bd6c') + C(x - 2, y - 2, 1.8, '#fbe0a4')) + many(14, 178, 62, 28, 20, (x, y, a) => `<rect x="${n(x - 6)}" y="${n(y - 6)}" width="12" height="12" rx="3" fill="${rnd(0, 1) > .5 ? '#f08a2c' : '#e3701c'}" transform="rotate(${n(a)} ${n(x)} ${n(y)})"/>`)
      + tomato(150, 98, 13) + tomato(170, 90, 10) + tomato(146, 122, 11) + many(16, 112, 96, 22, 30, (x, y, a) => L(`M${n(x)} ${n(y)}q8-6 15 2`, '#8d3b86', 3)) + many(40, 150, 96, 58, 56, (x, y, a) => E(x, y, 1.6, 1, '#fff6d8', a)) + fork(268, 82, 8) + leaf(42, 148, 30, '#5ba545', 1.3) + tomato(40, 42, 12),
    cena: () => board('#31425a', '#1c283a', '#8aa4c8') + plate(148, 94, 80, '#eef1f4', '#dde3e9')
      + many(20, 150, 108, 46, 24, (x, y, a) => leaf(x, y, a, rnd(0, 1) > .5 ? '#2f6b3f' : '#4f8f45', 1.1)) + `<g transform="rotate(-14 148 92)">${P('M96 92c6-28 46-34 84-22 16 6 24 18 14 30-18 22-74 26-92 12-5-4-8-12-6-20z', '#000', 'opacity=".16" transform="translate(3 6)"')}${P('M96 92c6-28 46-34 84-22 16 6 24 18 14 30-18 22-74 26-92 12-5-4-8-12-6-20z', '#ee8456')}${P('M100 86c10-20 46-24 76-14 8 3 14 7 17 12-30-10-70-8-93 2z', '#c9642e', 'opacity=".75"')}${[116, 134, 152, 170].map((x) => L(`M${x} 74q10 18 0 38`, '#ffc9a3', 2.2, .9)).join('')}</g>`
      + [[196, 66], [214, 86]].map(([x, y]) => C(x + 2, y + 3, 17, '#000', .14) + C(x, y, 17, '#f4c430') + C(x, y, 13.5, '#fff1a8') + [0, 60, 120, 180, 240, 300].map((a) => L(`M${x} ${y}l${n(Math.cos(a / 57.3) * 12)} ${n(Math.sin(a / 57.3) * 12)}`, '#f4c430', 1.2)).join('') + C(x, y, 2, '#fff')).join('') + many(22, 138, 82, 48, 30, (x, y, a) => E(x, y, 3.2, 1.2, '#3f8f4a', a)) + fork(40, 92, -6) + tomato(96, 136, 9) + tomato(110, 146, 8),
    spuntini: () => board('#f6d9d2', '#eab6ae', '#ffffff') + cloth(62, 126, 150, 120, -16, '#f9efe8') + shade(118, 92, 54) + C(118, 92, 54, '#ffffff') + C(118, 92, 47, '#f3eee8') + C(118, 92, 42, '#fbf7f0')
      + L('M90 82q28-20 56 2', '#efe6da', 5) + straw(104, 80, -30) + straw(132, 78, 22) + straw(120, 106, 6) + many(8, 118, 98, 30, 20, (x, y) => berry(x, y, 6, '#3d4f9e', '#9fb0ff')) + leaf(146, 108, 25) + many(26, 118, 92, 34, 30, (x, y, a) => E(x, y, 2.6, 1.4, '#c98a4b', a))
      + shade(226, 78, 34) + C(226, 78, 34, '#d6404a') + C(216, 68, 13, '#ff8a80', .65) + L('M226 56q1-14 10-20', '#6b4423', 4) + leaf(244, 38, -20, '#4c9a4a', 1.2) + many(9, 232, 140, 40, 16, (x, y, a) => nut(x, y, a)) + straw(36, 40, 40),
    pre: () => board('#ffdf5c', '#f7bd2b', '#ffffff') + `<g transform="translate(14 4)">${[[0, 0, '#ffd93b'], [8, 22, '#f9cd2a'], [20, 42, '#f2bd17']].map(([x, y, f]) => `<g transform="translate(${x} ${y})">${P('M50 34c14 62 100 88 172 40 9-6 10-18-1-15-58 25-122 8-148-38-7-13-27-4-23 13z', '#000', 'opacity=".13" transform="translate(4 8)"')}${P('M50 34c14 62 100 88 172 40 9-6 10-18-1-15-58 25-122 8-148-38-7-13-27-4-23 13z', f)}${L('M66 42c28 46 88 60 144 30', '#c99200', 2.4, .55)}${L('M54 22l-7-13', '#6b4a1f', 8)}</g>`).join('')}</g>` + many(10, 252, 44, 30, 26, (x, y, a) => nut(x, y, a)),
    post: () => board('#cdb9e8', '#a98bd0', '#ffffff') + cloth(228, 130, 130, 110, 12, '#eadff7') + shade(116, 92, 58) + C(116, 92, 58, '#ffffff', .75) + C(116, 92, 50, '#a4386e') + C(108, 84, 36, '#bd4c82', .8) + L('M90 96q26 24 52-4', '#d97aa6', 5) + many(10, 120, 84, 26, 20, (x, y) => berry(x, y, 6.5, '#342a5c', '#8d7fd0')) + many(6, 102, 108, 20, 12, (x, y) => berry(x, y, 5, '#c22b4a', '#ff8ea3')) + leaf(140, 108, -30, '#4c9a4a', 1.3) + L('M140 66L196 14', '#3a1a45', 8) + L('M140 66L196 14', '#f7dc3c', 3) + shade(224, 72, 32) + C(224, 72, 32, '#ffffff', .75) + C(224, 72, 26, '#b94678') + many(5, 224, 72, 12, 12, (x, y) => berry(x, y, 5, '#342a5c', '#8d7fd0')) + many(14, 236, 146, 44, 20, (x, y) => berry(x, y, 7, '#3d4f9e', '#9fb0ff')),
  };
  const cache = {};
  return (m, cls = '') => {
    if (!cache[m]) { seed = 7 + m.length * 991; cache[m] = (set[m] || set.pranzo)(); }
    return `<svg class="cover ${cls}" viewBox="0 0 300 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${cache[m]}</svg>`;
  };
})();
