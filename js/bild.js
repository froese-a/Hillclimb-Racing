// Zeichnen: Himmel, Kulissen, Boden, Fahrzeuge und Fahrer. Alles entsteht im Code, es gibt keine Bilddateien.
(() => {
  const KK = (globalThis.KK ||= {}), { hash, rausch } = KK, TAU = Math.PI * 2;
  const TINTE = '#2a1c33';

  // Farben und Kulissen je Strecke. kette: Bergketten von hinten nach vorn.
  KK.STIL = {
    alm: { himmel: ['#2fa9d6', '#d9f3e4'], sonne: ['#fff3b0', 0.74, 0.2, 0.09], wolke: '#ffffff', kette: ['#a9d3dc', '#6fb59a', '#3f9466'], schnee: true, gras: '#8ed13f', kante: '#c6ee6a', erde: '#8a5636', tief: '#6b3e2b', stein: '#b27a4e', requisiten: ['tanne', 'tanne', 'kuh', 'zaun', 'heu', 'blumen', 'blumen'], marke: 'kapelle' },
    watt: { himmel: ['#5b9ed0', '#ffe2b8'], sonne: ['#fff6d8', 0.3, 0.3, 0.08], wolke: '#fff4e2', kette: ['#8fb9c9', '#5f97ad', '#d9bd84'], flach: 0.35, gras: '#f0cd83', kante: '#fbe6b0', erde: '#c99a58', tief: '#a87843', stein: '#e2b873', requisiten: ['halm', 'halm', 'korb', 'pfahl', 'halm', 'moewe'], marke: 'leuchtturm' },
    halde: { himmel: ['#3a2358', '#f0745a'], sonne: ['#ffc46b', 0.62, 0.42, 0.13], wolke: '#7a3f6c', kette: ['#9c4a6b', '#6b3260', '#432450'], gras: '#6d5a6e', kante: '#a08298', erde: '#3d2c43', tief: '#2a1e33', stein: '#ff8a4a', requisiten: ['laterne', 'lore', 'birke', 'laterne', 'schutt', 'schutt'], marke: 'turm' },
    moor: { himmel: ['#27524f', '#c5cf8f'], sonne: ['#eef0c0', 0.7, 0.24, 0.07], wolke: '#7fa088', kette: ['#8bab86', '#5b8570', '#345f55'], flach: 0.55, gras: '#5f7a35', kante: '#a3ad4c', erde: '#43352a', tief: '#30261f', stein: '#6d5638', requisiten: ['kahl', 'schilf', 'schilf', 'licht', 'pilz', 'kahl'], marke: 'kate' },
    firn: { himmel: ['#3b57b8', '#f7c3cf'], sonne: ['#fff1e6', 0.26, 0.24, 0.07], wolke: '#ffe3e8', kette: ['#b7b9e6', '#8193d2', '#5d76bf'], schnee: true, gras: '#f5faff', kante: '#ffffff', erde: '#a9c8ee', tief: '#7fa5dc', stein: '#d2e6fb', requisiten: ['schneetanne', 'schneetanne', 'eis', 'fahne', 'schneetanne'], marke: 'huette' },
    wolke: { himmel: ['#1d2a6b', '#f59fc0'], sonne: ['#fff2c9', 0.7, 0.2, 0.1], wolke: '#e98fc0', kette: ['#9a78c9', '#c48bd0', '#eba6cf'], bauschig: true, sterne: true, gras: '#fff3f8', kante: '#ffffff', erde: '#f3bcd8', tief: '#d88fc2', stein: '#ffdcec', requisiten: ['ballon', 'stern', 'bausch', 'harfe', 'bausch', 'stern'], marke: 'insel' },
  };

  const form = (c, farbe, f, strich) => { c.beginPath(); f(c); if (farbe) { c.fillStyle = farbe; c.fill(); } if (strich) { c.lineWidth = strich; c.strokeStyle = TINTE; c.lineJoin = c.lineCap = 'round'; c.stroke(); } };
  const kreis = (c, x, y, r, farbe, strich) => form(c, farbe, (c) => c.arc(x, y, r, 0, TAU), strich);
  const poly = (c, farbe, p, strich) => form(c, farbe, (c) => { p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }, strich);
  const kasten = (c, x, y, w, h, r, farbe, strich) => form(c, farbe, (c) => c.roundRect(x, y, w, h, r), strich);
  const linie = (c, p, farbe, breite) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = farbe; c.lineWidth = breite; c.lineCap = c.lineJoin = 'round'; c.stroke(); };

  // --- Requisiten: Ursprung am Boden, Einheit Meter, y nach unten. r ist ein fester Zufallswert.
  const nadel = (c, r, a, b, schnee) => {
    const h = 3 + r * 2.4; kasten(c, -0.13, -0.7, 0.26, 1, 0, '#5b3b32');
    for (let i = 0; i < 3; i++) { const y = -0.5 - i * h * 0.27, w = 1.15 - i * 0.28; poly(c, a, [[-w, y], [0, y - h * 0.44], [w, y]]); poly(c, b, [[0, y], [0, y - h * 0.44], [w, y]]); if (schnee) poly(c, '#fff', [[-w * 0.45, y - h * 0.24], [0, y - h * 0.44], [w * 0.45, y - h * 0.24], [0, y - h * 0.19]]); }
  };
  const DING = {
    tanne: (c, r) => nadel(c, r, '#2f8f58', '#1f6f49'),
    schneetanne: (c, r) => nadel(c, r, '#4d79ad', '#365d92', true),
    kuh(c, r, t) {
      const n = Math.sin(t * 1.3 + r * 9) * 0.06;
      for (const x of [-0.55, -0.3, 0.35, 0.6]) kasten(c, x - 0.07, -0.55, 0.15, 0.6, 0.04, '#e8ddd2');
      kasten(c, -0.8, -1.25, 1.6, 0.8, 0.3, '#fffaf2'); form(c, r > 0.5 ? '#9b5231' : '#3b2b3a', (c) => { c.ellipse(-0.3, -1, 0.3, 0.22, 0.4, 0, TAU); c.ellipse(0.4, -0.8, 0.2, 0.16, 0, 0, TAU); });
      c.save(); c.translate(0.85, -1.3 + n); kasten(c, -0.22, -0.28, 0.5, 0.52, 0.18, '#fffaf2'); kasten(c, 0.08, 0, 0.36, 0.26, 0.12, '#f3a8a4'); kreis(c, 0.06, -0.1, 0.05, TINTE); linie(c, [[-0.1, -0.28], [-0.18, -0.44]], '#d8c49a', 0.08); c.restore();
      kreis(c, 0.72, -0.8, 0.13, '#f6b91f');
    },
    zaun(c) { for (const x of [-1.4, 0, 1.4]) kasten(c, x - 0.08, -0.95, 0.17, 1.3, 0.05, '#b07a4a'); linie(c, [[-1.8, -0.7], [1.8, -0.7]], '#cf9a62', 0.13); linie(c, [[-1.8, -0.35], [1.8, -0.35]], '#cf9a62', 0.13); },
    heu(c) { form(c, '#e8b93c', (c) => { c.moveTo(-0.9, 0.3); c.quadraticCurveTo(-0.8, -1.5, 0, -1.7); c.quadraticCurveTo(0.8, -1.5, 0.9, 0.3); }); form(c, '#c98f27', (c) => { c.moveTo(0.1, 0.3); c.quadraticCurveTo(0.45, -0.9, 0, -1.7); c.quadraticCurveTo(0.8, -1.5, 0.9, 0.3); }); },
    blumen(c, r) { for (let i = 0; i < 4; i++) { const x = i * 0.36 - 0.5, h = 0.3 + hash(i + r * 99) * 0.35; linie(c, [[x, 0.1], [x, -h]], '#4f9a36', 0.05); kreis(c, x, -h, 0.12, ['#ff5d73', '#fff', '#ffd23f', '#8d6be0'][(i + Math.floor(r * 9)) % 4]); kreis(c, x, -h, 0.045, '#f29f05'); } },
    halm(c, r, t) { const w = Math.sin(t * 1.6 + r * 7) * 0.12 + 0.2; for (let i = -3; i <= 3; i++) form(c, null, (c) => { c.moveTo(i * 0.1, 0.1); c.quadraticCurveTo(i * 0.14, -0.5, i * 0.2 + w, -0.7 - 0.45 * hash(i + 9 + r * 50)); }), c.strokeStyle = i % 2 ? '#7f9a52' : '#a8b265', c.lineWidth = 0.06, c.lineCap = 'round', c.stroke(); },
    korb(c, r) { const f = r > 0.5 ? '#e4483b' : '#2c7fb8'; kasten(c, -0.6, -0.65, 1.2, 0.85, 0.06, '#b98550'); form(c, '#d8a468', (c) => { c.moveTo(-0.6, -0.6); c.lineTo(-0.66, -1.35); c.quadraticCurveTo(-0.55, -1.85, 0, -1.85); c.quadraticCurveTo(0.65, -1.85, 0.66, -1.3); c.lineTo(0.5, -0.6); }); for (let i = 0; i < 5; i++) kasten(c, -0.45 + i * 0.18, -1.45, 0.18, 0.85, 0, i % 2 ? '#fff' : f); kasten(c, -0.5, -0.65, 1, 0.16, 0.05, '#fff'); },
    pfahl(c, r) { for (let i = 0; i < 4; i++) kasten(c, i * 0.4 - 0.7, -0.6 - hash(i + r * 40) * 0.6, 0.24, 1.6, 0.08, i % 2 ? '#6e5347' : '#84675a'); },
    moewe(c, r) { linie(c, [[-0.05, 0], [-0.02, -0.25]], '#f08a24', 0.04); form(c, '#fff', (c) => c.ellipse(0, -0.42, 0.34, 0.18, -0.15, 0, TAU)); poly(c, '#7d92a6', [[-0.5, -0.32], [0.1, -0.52], [0, -0.32]]); kreis(c, 0.26, -0.62, 0.13, '#fff'); poly(c, '#f08a24', [[0.36, -0.65], [0.56, -0.58], [0.36, -0.54]]); kreis(c, 0.3, -0.64, 0.025, TINTE); },
    laterne(c) { kasten(c, -0.06, -3, 0.13, 3.3, 0.03, '#1f1528'); linie(c, [[0, -3], [0.6, -3.1]], '#1f1528', 0.1); poly(c, 'rgba(255,205,110,.17)', [[0.5, -2.9], [0.9, -2.9], [2, 0.3], [-0.6, 0.3]]); kasten(c, 0.45, -3.12, 0.5, 0.24, 0.1, '#ffd27a'); },
    lore(c, r) { poly(c, '#6f7d95', [[-0.95, -1.15], [0.95, -1.15], [0.65, -0.3], [-0.65, -0.3]]); poly(c, '#55617a', [[0.2, -1.15], [0.95, -1.15], [0.65, -0.3], [0.2, -0.3]]); for (let i = 0; i < 5; i++) kreis(c, -0.65 + i * 0.32, -1.2, 0.24, i % 2 ? '#1c1424' : '#33253f'); kreis(c, -0.42, -0.18, 0.22, '#1c1424'); kreis(c, 0.42, -0.18, 0.22, '#1c1424'); kreis(c, -0.42, -0.18, 0.08, '#a9b4c7'); kreis(c, 0.42, -0.18, 0.08, '#a9b4c7'); },
    birke(c, r) { const h = 2.6 + r; kasten(c, -0.09, -h, 0.18, h + 0.3, 0.05, '#e9dce4'); for (let i = 0; i < 5; i++) kasten(c, -0.09, -0.4 - i * 0.45, 0.1, 0.07, 0, '#3d2c43'); kreis(c, -0.35, -h, 0.6, '#c9623f'); kreis(c, 0.35, -h - 0.2, 0.7, '#e07b46'); kreis(c, 0, -h - 0.7, 0.55, '#f09a55'); },
    schutt(c, r) { poly(c, '#574560', [[-0.8, 0.2], [-0.5, -0.4], [-0.05, -0.55 - r * 0.3], [0.5, -0.3], [0.8, 0.2]]); poly(c, '#7b6480', [[-0.5, -0.4], [-0.05, -0.55 - r * 0.3], [0, 0]]); },
    kahl(c, r) { const h = 2.4 + r; form(c, '#29332c', (c) => { c.moveTo(-0.28, 0.3); c.quadraticCurveTo(0, -h * 0.5, 0.15 - r * 0.4, -h); c.quadraticCurveTo(0.15, -h * 0.5, 0.3, 0.3); }); linie(c, [[0, -h * 0.5], [-0.75, -h * 0.75], [-0.9, -h * 1.02]], '#29332c', 0.1); linie(c, [[0.05, -h * 0.65], [0.65, -h * 0.9]], '#29332c', 0.09); linie(c, [[-0.75, -h * 0.75], [-1.15, -h * 0.72]], '#29332c', 0.06); },
    schilf(c, r, t) { const w = Math.sin(t + r * 8) * 0.07; for (let i = -2; i <= 2; i++) { const h = 0.9 + hash(i + 4 + r * 70) * 0.8, x = i * 0.2; linie(c, [[x, 0.1], [x + w * h, -h]], '#7f8c3b', 0.05); if (i % 2 === 0) linie(c, [[x + w * h, -h], [x + w * h * 1.1, -h - 0.3]], '#6d4122', 0.14); } },
    licht(c, r, t) { const y = -1.3 - Math.sin(t * 1.5 + r * 9) * 0.3, x = Math.sin(t * 0.8 + r * 5) * 0.4; kreis(c, x, y, 0.62, 'rgba(214,255,140,.16)'); kreis(c, x, y, 0.36, 'rgba(214,255,140,.34)'); kreis(c, x, y, 0.17, '#f7ffd0'); },
    pilz(c, r) { for (const [x, s] of [[-0.25, 1], [0.3, 0.65]]) { kasten(c, x - 0.08 * s, -0.45 * s, 0.16 * s, 0.6 * s, 0.05, '#efe3c4'); form(c, r > 0.5 ? '#d8472f' : '#c78a35', (c) => c.arc(x, -0.42 * s, 0.32 * s, Math.PI, TAU)); kreis(c, x - 0.1 * s, -0.56 * s, 0.05 * s, '#fff'); kreis(c, x + 0.12 * s, -0.52 * s, 0.045 * s, '#fff'); } },
    eis(c, r) { poly(c, '#8fc3f2', [[-0.7, 0.3], [-0.45, -1 - r], [-0.1, 0.3]]); poly(c, '#c6e4ff', [[-0.3, 0.3], [0.1, -1.7 - r], [0.55, 0.3]]); poly(c, '#6fa8e6', [[0.1, -1.7 - r], [0.55, 0.3], [0.15, 0.3]]); },
    fahne(c, r, t) { kasten(c, -0.04, -1.9, 0.09, 2.1, 0.02, '#6a4a3e'); const w = Math.sin(t * 5 + r * 9) * 0.1; form(c, '#ff5a3c', (c) => { c.moveTo(0.05, -1.9); c.quadraticCurveTo(0.4, -1.9 + w, 0.85, -1.65 + w); c.quadraticCurveTo(0.4, -1.5, 0.05, -1.35); }); },
    ballon(c, r, t) { c.translate(0, -3.2 - r * 2 + Math.sin(t * 0.7 + r * 9) * 0.3); const f = ['#ff5d73', '#ffc21a', '#38b6c9'][Math.floor(r * 3)]; linie(c, [[-0.5, 0.7], [-0.2, 1.45]], TINTE, 0.03); linie(c, [[0.5, 0.7], [0.2, 1.45]], TINTE, 0.03); form(c, f, (c) => { c.arc(0, 0, 1, Math.PI * 0.85, Math.PI * 2.15); c.quadraticCurveTo(0.5, 0.9, 0.22, 1.05); c.lineTo(-0.22, 1.05); c.quadraticCurveTo(-0.5, 0.9, -0.89, 0.45); }); form(c, '#fff', (c) => { c.moveTo(-0.22, 1.05); c.quadraticCurveTo(-0.55, 0, 0, -1); c.quadraticCurveTo(0.55, 0, 0.22, 1.05); }); kasten(c, -0.25, 1.4, 0.5, 0.38, 0.08, '#a9713f'); },
    stern(c, r, t) { c.translate(0, -2.4 - r * 2.5); c.rotate(Math.sin(t + r * 9) * 0.25); form(c, '#ffe27a', (c) => { for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? 0.17 : 0.38; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); }); },
    bausch(c, r) { for (const [x, y, q] of [[-0.7, 0, 0.6], [0, -0.3, 0.85], [0.75, 0, 0.6]]) kreis(c, x, y, q, '#ffe6f1'); kreis(c, -0.15, -0.5, 0.5, '#fff'); },
    harfe(c) { form(c, null, (c) => { c.moveTo(-0.35, 0); c.lineTo(-0.45, -1.5); c.quadraticCurveTo(0, -1.3, 0.3, -1.7); c.quadraticCurveTo(0.6, -0.9, -0.35, 0); }); c.strokeStyle = '#f3b52b'; c.lineWidth = 0.14; c.lineJoin = 'round'; c.stroke(); for (let i = 1; i < 5; i++) linie(c, [[-0.4 + i * 0.14, -1.42], [-0.3 + i * 0.13, -i * 0.17]], '#fff', 0.025); },
  };
  // Landmarken in der hinteren Kulisse
  const MARKE = {
    kapelle(c) { kasten(c, -1.2, -1.5, 2.2, 1.8, 0, '#fff7e8'); poly(c, '#d5523c', [[-1.4, -1.4], [-0.1, -2.5], [1.2, -1.4]]); kasten(c, 0.8, -3, 0.9, 3.3, 0, '#fff7e8'); poly(c, '#b83f30', [[0.65, -2.9], [1.25, -4.6], [1.85, -2.9]]); kasten(c, 1.1, -2.6, 0.3, 0.5, 0.15, '#5a4a63'); kasten(c, -0.4, -0.7, 0.5, 1, 0.2, '#8a5636'); },
    leuchtturm(c, t) { poly(c, `rgba(255,246,200,${0.2 + 0.15 * Math.sin(t)})`, [[0, -5.3], [-7, -6.6], [-7, -4.2]]); for (let i = 0; i < 5; i++) poly(c, i % 2 ? '#fff' : '#dc4437', [[-0.85 + i * 0.09, -i], [0.85 - i * 0.09, -i], [0.76 - i * 0.09, -i - 1], [-0.76 + i * 0.09, -i - 1]]); kasten(c, -0.35, -5.65, 0.7, 0.7, 0, '#ffe89a'); poly(c, '#7c2a2a', [[-0.55, -5.6], [0, -6.3], [0.55, -5.6]]); },
    turm(c, t) { const f = '#291835'; linie(c, [[-1.6, 0.3], [0, -5.4], [1, 0.3]], f, 0.28); linie(c, [[0, -5.4], [3, 0.3]], f, 0.25); for (let i = 1; i < 5; i++) linie(c, [[-1.6 + i * 0.32, -i * 1.1], [1 - i * 0.2, -i * 1.1]], f, 0.14); c.save(); c.translate(0, -5.4); c.rotate(t); form(c, null, (c) => c.arc(0, 0, 0.85, 0, TAU)); c.strokeStyle = f; c.lineWidth = 0.18; c.stroke(); for (let i = 0; i < 3; i++) { c.rotate(TAU / 6); linie(c, [[-0.8, 0], [0.8, 0]], f, 0.1); } c.restore(); kasten(c, 2.4, -1.5, 3, 1.8, 0, f); for (let i = 0; i < 4; i++) kasten(c, 2.7 + i * 0.65, -1.1, 0.35, 0.4, 0, '#ffc46b'); },
    kate(c) { kasten(c, -1.3, -1.2, 2.6, 1.5, 0, '#2c3a33'); form(c, '#3d4a35', (c) => { c.moveTo(-1.8, -1); c.quadraticCurveTo(-0.8, -2.9, 0, -2.9); c.quadraticCurveTo(0.8, -2.9, 1.8, -1); }); kasten(c, -0.8, -0.8, 0.5, 0.5, 0, '#ffd970'); kasten(c, 0.2, -0.8, 0.5, 1.1, 0, '#1d2822'); },
    huette(c) { kasten(c, -1.4, -1.3, 2.8, 1.6, 0, '#7a4b3c'); poly(c, '#fff', [[-2, -1.1], [0, -2.9], [2, -1.1]]); kasten(c, -0.9, -0.95, 0.55, 0.55, 0, '#ffd27a'); kasten(c, 0.2, -0.9, 0.6, 1.2, 0, '#4d2d28'); },
    insel(c) { form(c, '#8c62b8', (c) => { c.moveTo(-2, -2); c.quadraticCurveTo(-0.6, 0.6, 0.2, 0.9); c.quadraticCurveTo(0.8, -0.2, 2, -2); }); kasten(c, -2.1, -2.3, 4.2, 0.5, 0.25, '#7fd1b0'); kasten(c, -0.6, -3.8, 1.1, 1.6, 0, '#fff3f8'); poly(c, '#ff7d96', [[-0.85, -3.7], [-0.05, -5], [0.75, -3.7]]); },
  };

  // --- Rad und Fahrer
  const rad = (c, r, art) => {
    kreis(c, 0, 0, r, '#2b2430'); 
    if (art === 'trudl') { for (let i = 0; i < 14; i++) { c.save(); c.rotate((i * TAU) / 14); kasten(c, r - 0.05, -0.05, 0.1, 0.11, 0.02, '#2b2430'); c.restore(); } }
    kreis(c, 0, 0, r * 0.76, '#463c4e');
    const f = { kiste: '#d9a05b', roller: '#dfe7ec', trudl: '#ffc21a', wanne: '#f6f3ee', kaefer: '#e8e2d0', sofa: '#c9ced9' }[art];
    kreis(c, 0, 0, r * 0.58, f);
    if (art === 'kiste') { linie(c, [[-r * 0.5, 0], [r * 0.5, 0]], '#7d4f2c', 0.06); linie(c, [[0, -r * 0.5], [0, r * 0.5]], '#7d4f2c', 0.06); }
    else for (let i = 0; i < 5; i++) kreis(c, Math.cos((i * TAU) / 5) * r * 0.36, Math.sin((i * TAU) / 5) * r * 0.36, r * 0.1, '#5a4d62');
    kreis(c, 0, 0, r * 0.16, TINTE);
  };
  // Kasimir, der Dachs. Ursprung ist die Kopfmitte, Blick nach rechts.
  const dachs = (c, t, neig, rumpf = true) => {
    if (rumpf) { form(c, '#38b6c9', (c) => { c.moveTo(-0.24, 0.85); c.quadraticCurveTo(-0.3, 0.2, 0, 0.18); c.quadraticCurveTo(0.26, 0.24, 0.24, 0.85); }, 0.05); linie(c, [[0.05, 0.45], [0.32, 0.55], [0.55, 0.42]], '#2a93a6', 0.14); kreis(c, 0.57, 0.41, 0.09, '#5a4d62'); }
    const w = Math.sin(t * 9) * 0.07;
    form(c, '#ff4d2e', (c) => { c.moveTo(-0.05, 0.16); c.quadraticCurveTo(-0.4, 0.1 + w, -0.78, 0.24 + w * 2); c.lineTo(-0.72, 0.42 + w * 2); c.quadraticCurveTo(-0.4, 0.3 + w, 0, 0.32); }, 0.04);
    c.save(); c.rotate(neig);
    kreis(c, -0.17, -0.2, 0.09, '#fff', 0.045); kreis(c, -0.17, -0.2, 0.04, TINTE);
    form(c, '#fdfaf5', (c) => { c.moveTo(-0.27, 0.02); c.bezierCurveTo(-0.28, -0.34, 0.12, -0.34, 0.22, -0.12); c.quadraticCurveTo(0.42, -0.06, 0.44, 0.04); c.quadraticCurveTo(0.42, 0.15, 0.2, 0.18); c.bezierCurveTo(0, 0.3, -0.27, 0.26, -0.27, 0.02); }, 0.05);
    form(c, '#3a2f42', (c) => { c.moveTo(0.34, 0.0); c.quadraticCurveTo(0.12, -0.16, -0.14, -0.17); c.quadraticCurveTo(-0.24, -0.1, -0.24, 0.02); c.quadraticCurveTo(0, -0.02, 0.32, 0.08); });
    kreis(c, 0.43, 0.02, 0.055, TINTE);
    linie(c, [[-0.27, -0.06], [0.05, -0.08]], '#6b4a3a', 0.07); kreis(c, 0.09, -0.08, 0.115, '#ffc21a', 0.04); kreis(c, 0.09, -0.08, 0.075, '#fff'); kreis(c, 0.115, -0.075, 0.035, TINTE);
    linie(c, [[0.2, 0.13], [0.3, 0.11]], TINTE, 0.025);
    c.restore();
  };

  // --- Karosserien, Ursprung Schwerpunkt, y nach unten. S = Strichstärke
  const S = 0.055;
  const AUFBAU = {
    kiste: { hinten(c) { kasten(c, -1.32, -0.62, 0.5, 0.5, 0.08, '#8d97a8', S); linie(c, [[-1.3, -0.5], [-1.55, -0.72]], '#5a4d62', 0.12); },
      vorn(c) { kasten(c, -1.25, -0.4, 2.35, 0.5, 0.05, '#e0a458', S); linie(c, [[-1.2, -0.16], [1.05, -0.16]], '#a86f35', 0.04); for (const x of [-1.1, -0.1, 0.95]) for (const y of [-0.28, -0.02]) kreis(c, x, y, 0.03, '#6d4523'); form(c, '#ff4d2e', (c) => { c.moveTo(1.08, -0.4); c.quadraticCurveTo(1.5, -0.3, 1.42, 0.1); c.lineTo(1.08, 0.1); }, S); kasten(c, 0.15, -0.36, 0.55, 0.38, 0.05, '#fff', 0.035); c.fillStyle = TINTE; c.font = '800 .36px Grandstander,sans-serif'; c.textAlign = 'center'; c.fillText('7', 0.43, -0.05); linie(c, [[0.2, -0.45], [0.3, -0.62]], TINTE, 0.05); } },
    roller: { hinten(c) { linie(c, [[-1, -0.2], [-1.3, -0.3]], '#8d97a8', 0.13); linie(c, [[0.74, 0.35], [0.5, -0.75], [0.3, -0.82]], TINTE, 0.09); },
      vorn(c) { form(c, '#29b39b', (c) => { c.moveTo(-1, 0.18); c.quadraticCurveTo(-1.05, -0.4, -0.4, -0.38); c.lineTo(-0.02, -0.34); c.quadraticCurveTo(0, 0.05, 0.3, 0.06); c.quadraticCurveTo(0.4, -0.5, 0.5, -0.68); c.lineTo(0.68, -0.6); c.quadraticCurveTo(0.95, 0.05, 0.95, 0.15); c.quadraticCurveTo(0.7, 0, 0.5, 0.24); c.lineTo(-0.3, 0.26); c.quadraticCurveTo(-0.6, -0.1, -1, 0.18); }, S); kasten(c, -0.8, -0.5, 0.72, 0.16, 0.08, '#7a3f2e', S); kreis(c, 0.66, -0.5, 0.13, '#ffe89a', 0.045); } },
    trudl: { hinten(c) { linie(c, [[0.6, -0.5], [0.6, -1.2]], '#5a4d62', 0.13); },
      vorn(c, t, gas) { kasten(c, -0.15, -0.62, 1.7, 0.72, 0.14, '#d93a34', S); kasten(c, -0.15, -0.15, 1.7, 0.26, 0.08, '#a82a2c'); for (let i = 0; i < 4; i++) linie(c, [[0.5 + i * 0.2, -0.46], [0.5 + i * 0.2, -0.24]], '#7c1f25', 0.06); kreis(c, 1.5, -0.38, 0.13, '#ffe89a', 0.045); form(c, '#d93a34', (c) => { c.arc(-0.78, 0.2, 0.78, Math.PI * 1.02, Math.PI * 1.8); c.lineTo(-0.2, -0.05); c.arc(-0.78, 0.2, 0.62, Math.PI * 1.8, Math.PI * 1.02, true); }, S); linie(c, [[-0.05, -0.62], [0.08, -0.92]], TINTE, 0.07); } },
    wanne: { hinten(c) { linie(c, [[1.2, -0.45], [1.2, -0.85], [0.95, -0.85], [0.95, -0.72]], '#d9a321', 0.1); kreis(c, 1.33, -0.62, 0.07, '#d9a321'); },
      vorn(c, t) { form(c, '#fbfbf8', (c) => { c.moveTo(-1.45, -0.5); c.lineTo(1.42, -0.42); c.quadraticCurveTo(1.35, 0.18, 0.9, 0.18); c.lineTo(-0.9, 0.18); c.quadraticCurveTo(-1.35, 0.15, -1.45, -0.5); }, S); form(c, '#38a5d8', (c) => { c.moveTo(-1.4, -0.16); c.quadraticCurveTo(-1.2, 0.15, -0.9, 0.16); c.lineTo(0.9, 0.16); c.quadraticCurveTo(1.25, 0.14, 1.36, -0.12); }); linie(c, [[-1.5, -0.5], [1.48, -0.42]], '#dfe3ea', 0.13); for (const [x, y, r] of [[0.1, -0.55, 0.17], [0.38, -0.6, 0.21], [0.66, -0.52, 0.15], [-1.05, -0.62, 0.16]]) kreis(c, x, y + Math.sin(t * 3 + x * 5) * 0.02, r, '#e6f7ff', 0.03); form(c, '#ffc21a', (c) => { c.ellipse(0.88, -0.62, 0.17, 0.12, 0, 0, TAU); }, 0.03); kreis(c, 0.98, -0.77, 0.09, '#ffc21a', 0.03); poly(c, '#ff7a2e', [[1.05, -0.78], [1.17, -0.74], [1.05, -0.72]]); } },
    kaefer: { hinten(c) { kasten(c, -1.3, -1.15, 1.1, 0.35, 0.06, '#b98550', S); kasten(c, -1.05, -1.38, 0.6, 0.25, 0.1, '#e4483b', S); },
      vorn(c) { form(c, '#7b4fc0', (c) => { c.moveTo(-1.62, 0.15); c.bezierCurveTo(-1.6, -0.95, -0.5, -1.05, 0, -0.85); c.lineTo(0.12, -0.32); c.lineTo(1.1, -0.32); c.quadraticCurveTo(1.62, -0.2, 1.66, 0.15); }, S); form(c, '#bfe9f5', (c) => { c.moveTo(-1.1, -0.32); c.quadraticCurveTo(-1, -0.72, -0.5, -0.78); c.lineTo(-0.16, -0.74); c.lineTo(-0.08, -0.32); }, 0.045); for (const [x, y] of [[-1.3, -0.12], [-0.6, -0.1], [0.75, -0.14]]) kreis(c, x, y, 0.1, '#ffc21a'); kasten(c, -1.62, 0.06, 3.28, 0.14, 0.06, '#4f2f86'); kreis(c, 1.5, -0.12, 0.11, '#ffe89a', 0.04); linie(c, [[1.1, -0.32], [1.3, -0.62], [1.5, -0.7]], TINTE, 0.04); linie(c, [[0.98, -0.32], [1.05, -0.68], [1.2, -0.82]], TINTE, 0.04); } },
    sofa: { hinten(c, t, gas) { kasten(c, -1.85, -0.35, 0.6, 0.34, 0.08, '#aab4c6', S); if (gas) { const f = 0.5 + 0.25 * Math.sin(t * 60); poly(c, '#ff8a1f', [[-1.85, -0.34], [-2.2 - f, -0.18], [-1.85, -0.02]]); poly(c, '#fff0a0', [[-1.85, -0.27], [-2.05 - f * 0.5, -0.18], [-1.85, -0.09]]); } form(c, '#d62f6a', (c) => { c.moveTo(-1.3, 0); c.quadraticCurveTo(-1.45, -1.05, -1.1, -1.05); c.quadraticCurveTo(-0.85, -1.05, -0.8, -0.3); }, S); },
      vorn(c) { kasten(c, -1.1, -0.42, 2.2, 0.36, 0.14, '#f2508a', S); linie(c, [[0, -0.4], [0, -0.1]], '#b32559', 0.04); kasten(c, -1.4, -0.12, 2.9, 0.26, 0.1, '#b32559', S); form(c, '#d62f6a', (c) => { c.moveTo(1, 0.05); c.lineTo(1, -0.4); c.quadraticCurveTo(1.05, -0.62, 1.28, -0.6); c.quadraticCurveTo(1.52, -0.56, 1.5, 0.05); }, S); kreis(c, 1.26, -0.38, 0.1, '#ffc21a', 0.035); linie(c, [[0.35, -0.4], [0.28, -0.75]], '#5a4d62', 0.06); } },
  };

  // Fahrzeug zeichnen; f = Fahrt (oder Attrappe mit raeder, a, zeit)
  KK.zeichneFahrzeug = (c, f, gas) => {
    const id = f.fz.id, t = f.zeit, [kx, ky] = f.fz.kopf, A = AUFBAU[id];
    c.save(); c.rotate(-f.a); A.hinten(c, t, gas);
    const zitter = gas ? Math.sin(t * 70) * 0.012 : Math.sin(t * 28) * 0.006;
    c.save(); c.translate(kx, -ky + zitter); if (id === 'wanne') c.translate(0, 0.02); dachs(c, t, Math.max(-0.35, Math.min(0.35, (f.va || 0) * 0.08))); c.restore();
    for (const r of f.raeder) linie(c, [[r.x * 0.86, 0], [r.x, -r.y - r.c]], '#5a4d62', 0.13);
    c.translate(0, zitter); A.vorn(c, t, gas); c.translate(0, -zitter);
    for (const r of f.raeder) { c.save(); c.translate(r.x, -r.y - r.c); c.rotate(r.phi); rad(c, r.r, id); c.restore(); }
    c.restore();
  };
  KK.zeichneKorken = (c, r, stufe, gross) => { const f = ['#e2653a', '#38a5d8', '#ffc21a', '#a05be0'][stufe]; form(c, f, (c) => { for (let i = 0; i <= 32; i++) { const a = (i * TAU) / 32, q = r * (i % 2 ? 1 : 0.86); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); }, r * 0.13); kreis(c, 0, 0, r * 0.62, 'rgba(255,255,255,.88)'); form(c, f, (c) => { if (gross) for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, q = r * (i % 2 ? 0.2 : 0.46); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } else { c.moveTo(-r * 0.42, r * 0.26); c.lineTo(-r * 0.05, -r * 0.34); c.lineTo(r * 0.12, -r * 0.05); c.lineTo(r * 0.22, -r * 0.18); c.lineTo(r * 0.44, r * 0.26); } c.closePath(); }); };
  KK.zeichneKanne = (c) => { linie(c, [[-0.2, -0.45], [-0.2, -0.6], [0.12, -0.6], [0.12, -0.45]], TINTE, 0.09); linie(c, [[0.25, -0.4], [0.42, -0.6]], TINTE, 0.12); kasten(c, -0.38, -0.46, 0.76, 0.92, 0.1, '#18a558', 0.055); form(c, '#fff', (c) => { c.moveTo(0, -0.28); c.bezierCurveTo(0.34, 0.12, 0.2, 0.32, 0, 0.32); c.bezierCurveTo(-0.2, 0.32, -0.34, 0.12, 0, -0.28); }); };

  // --- Ganze Szene. k = {x, y, z, ax, ay}: Kamerapunkt, Zoom (px/m), Lage auf dem Bild (0..1)
  KK.zeichneSzene = (c, w, h, strecke, boden, k, t, fahrt, extra = {}) => {
    const st = KK.STIL[strecke.id], mitte = h * k.ay;
    let g = c.createLinearGradient(0, 0, 0, h * 0.85); g.addColorStop(0, st.himmel[0]); g.addColorStop(1, st.himmel[1]); c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (st.sterne) for (let i = 0; i < 40; i++) kreis(c, hash(i) * w, hash(i + 50) * h * 0.45, 0.6 + hash(i + 90) * 1.4, `rgba(255,255,255,${0.35 + 0.4 * hash(i + 130)})`);
    const [sf, sx, sy, sr] = st.sonne, R = Math.min(w, h) * sr * 1.3; c.globalAlpha = 0.16; kreis(c, w * sx, h * sy, R * 1.9, sf); c.globalAlpha = 0.25; kreis(c, w * sx, h * sy, R * 1.4, sf); c.globalAlpha = 1; kreis(c, w * sx, h * sy, R, sf);
    // Wolken
    const B = w + 260; c.globalAlpha = 0.85;
    for (let i = 0; i < 5; i++) { const s = 14 + hash(i + 20) * 18, x = ((((hash(i + 7) * B * 1.3 - k.x * z(0.06) - t * (2 + i)) % B) + B) % B) - 130, y = h * (0.08 + 0.3 * hash(i + 31)); form(c, st.wolke, (c) => { c.moveTo(x - s * 2.6, y); c.quadraticCurveTo(x - s * 2.4, y - s, x - s * 1.2, y - s * 0.8); c.quadraticCurveTo(x - s * 0.4, y - s * 2, x + s * 0.7, y - s); c.quadraticCurveTo(x + s * 2.2, y - s * 1.2, x + s * 2.6, y); }); }
    c.globalAlpha = 1;
    function z(p) { return k.z * p; }
    // Bergketten
    const horizont = mitte + Math.max(-40, Math.min(60, k.y * 1.5));
    st.kette.forEach((farbe, n) => {
      const p = [0.08, 0.18, 0.36][n], hoch = h * [0.34, 0.2, 0.1][n] * (st.flach || 1), basis = horizont - h * [0.06, 0.03, -0.02][n], off = k.x * z(p), welle = [n === 0 && st.schnee ? 210 : 150, 120, 95][n];
      const kamm = (X) => { const u = (X + off) / welle, v = st.bauschig ? Math.abs(Math.sin(u * 1.6)) * 0.5 + 0.4 * rausch(u * 0.5, 60 + n) : n === 0 && st.schnee ? 1 - Math.abs(rausch(u, 40)) * 1.5 + 0.12 * rausch(u * 4, 41) : 0.5 + 0.5 * rausch(u, 50 + n); return basis - v * hoch; };
      form(c, farbe, (c) => { c.moveTo(0, h); for (let X = 0; X <= w + 6; X += 6) c.lineTo(X, kamm(X)); c.lineTo(w, h); });
      if (n === 0 && st.schnee) { // Schneekappe: alles vom Berg oberhalb der Schneegrenze
        const S = basis - hoch * 0.62;
        c.save(); c.beginPath(); c.moveTo(0, h); for (let X = 0; X <= w + 6; X += 6) c.lineTo(X, kamm(X)); c.lineTo(w, h); c.clip();
        form(c, '#ffffffcc', (c) => { c.moveTo(0, 0); for (let X = 0; X <= w + 6; X += 6) c.lineTo(X, S + 7 * Math.sin((X + off) / 9)); c.lineTo(w + 6, 0); }); c.restore();
      }
      if (n === 1) { const abst = 620, i0 = Math.floor((off - 200) / abst); for (let i = i0; i <= i0 + Math.ceil(w / abst) + 1; i++) { const X = i * abst + 330 + hash(i + 3) * 160 - off; c.save(); c.translate(X, kamm(X) + 3); const s = Math.min(w, h) * 0.021 + 3; c.scale(s, s); if (st.bauschig) c.translate(0, -4); MARKE[st.marke](c, t); c.restore(); } }
    });
    // Welt
    const X = (x) => (x - k.x) * k.z + w * k.ax, Y = (y) => mitte - (y - k.y) * k.z, links = k.x - (w * k.ax) / k.z - 1, rechts = links + w / k.z + 2;
    const inMeter = (x, y, f) => { c.save(); c.translate(X(x), Y(y)); c.scale(k.z, k.z); f(c); c.restore(); };
    for (let i = Math.floor((links - 4) / 5); i <= (rechts + 4) / 5; i++) { const q = hash(i + 900); if (i < 2 || q > 0.72) continue; const x = i * 5 + hash(i + 40) * 3; inMeter(x, boden.hoehe(x) - 0.12, (c) => DING[st.requisiten[Math.floor(hash(i + 70) * st.requisiten.length)]](c, hash(i + 11), t)); }
    if (!extra.menue) {
      for (let n = Math.max(1, Math.floor(links / KK.ETAPPE)); n * KK.ETAPPE + 3 < rechts; n++) { const x = n * KK.ETAPPE + 3; if (x > links) inMeter(x, boden.hoehe(x), (c) => { kasten(c, -0.06, -3.2, 0.13, 3.4, 0.03, '#fff', 0.04); kasten(c, 0.06, -3.2, 1.7, 0.8, 0.05, '#ff4d2e', 0.05); c.fillStyle = '#fff'; c.font = '800 .55px Grandstander,sans-serif'; c.textAlign = 'center'; c.fillText(n * KK.ETAPPE, 0.92, -2.6); }); }
      if (extra.rekord > 5) { const x = extra.rekord + 3; if (x > links && x < rechts) inMeter(x, boden.hoehe(x), (c) => { kasten(c, -0.05, -2.3, 0.1, 2.4, 0.02, '#fff', 0.04); kasten(c, -0.8, -2.5, 1.6, 0.6, 0.1, '#ffc21a', 0.05); c.fillStyle = TINTE; c.font = '800 .4px Grandstander,sans-serif'; c.textAlign = 'center'; c.fillText('Rekord', 0, -2.07); }); }
    }
    // Boden in drei Schichten, dazu eingestreute Steine
    const profil = (tiefe, farbe) => form(c, farbe, (c) => { c.moveTo(X(links), h + 5); for (let x = Math.floor(links * 4) / 4; x <= rechts + 0.25; x += 0.25) c.lineTo(X(x), Y(boden.hoehe(x) - tiefe)); c.lineTo(X(rechts + 0.25), h + 5); c.closePath(); });
    profil(0, st.kante); profil(0.13, st.gras); profil(0.62, st.erde); profil(2.6, st.tief);
    for (let i = Math.floor(links / 1.3); i <= rechts / 1.3; i++) { const x = i * 1.3 + hash(i + 200), y = boden.hoehe(x) - 1 - hash(i + 300) * 5; if (Y(y) < h + 10) { c.globalAlpha = 0.55; form(c, st.stein, (c) => c.ellipse(X(x), Y(y), k.z * (0.08 + 0.14 * hash(i + 500)), k.z * 0.08, hash(i) - 0.5, 0, TAU)); } }
    c.globalAlpha = 1;
    if (!fahrt) return;
    for (const d of fahrt.dinge) {
      if (d.x < links || d.x > rechts || extra.menue) continue;
      const weg = d.weg ? (fahrt.zeit - d.wegZeit) * 4 : 0; if (weg >= 1) continue;
      c.globalAlpha = 1 - weg; inMeter(d.x, d.y + weg * 1.4 + Math.sin(t * 3 + d.x) * 0.06, (c) => { if (d.art === 'kanne') KK.zeichneKanne(c); else { c.scale(Math.cos(t * 2 + d.x * 0.3) * 0.2 + 0.85, 1); KK.zeichneKorken(c, d.gross ? 0.46 : 0.33, d.stufe, d.gross); } }); c.globalAlpha = 1;
    }
    for (const p of extra.staub || []) { c.globalAlpha = p.l * 0.7; kreis(c, X(p.x), Y(p.y), k.z * p.r * (1.6 - p.l), p.f || st.kante); } c.globalAlpha = 1;
    inMeter(fahrt.x, fahrt.y, (c) => KK.zeichneFahrzeug(c, fahrt, extra.gas));
  };
})();
