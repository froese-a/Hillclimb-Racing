// Autos und Figuren. Koordinaten in Metern, Ursprung ist der Schwerpunkt, y zeigt nach unten, Fahrtrichtung rechts.
(() => {
  const KK = (globalThis.KK ||= {}), TAU = Math.PI * 2;

  // Kleine Zeichenhelfer, auch für bild.js
  const voll = (c, farbe, f) => { c.beginPath(); f(c); c.fillStyle = farbe; c.fill(); };
  const kreis = (c, x, y, r, farbe) => voll(c, farbe, (c) => c.arc(x, y, r, 0, TAU));
  const oval = (c, x, y, a, b, farbe, w = 0) => voll(c, farbe, (c) => c.ellipse(x, y, a, b, w, 0, TAU));
  const kasten = (c, x, y, w, h, r, farbe) => voll(c, farbe, (c) => c.roundRect(x, y, w, h, r));
  const poly = (c, farbe, p) => voll(c, farbe, (c) => { p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); });
  const linie = (c, p, farbe, breite) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = farbe; c.lineWidth = breite; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
  const bogen = (c, x0, y0, x1, y1, x2, y2, farbe, breite) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x1, y1, x2, y2); c.strokeStyle = farbe; c.lineWidth = breite; c.lineCap = 'round'; c.stroke(); };
  const lauf = (c, y0, y1, ...f) => { const g = c.createLinearGradient(0, y0, 0, y1); f.forEach((q, i) => g.addColorStop(i / (f.length - 1), q)); return g; };
  // Vieleck mit gerundeten Ecken: [x, y, Radius]
  const eckig = (c, p) => { const n = p.length, a = p[n - 1], b = p[0]; c.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); for (let i = 0; i < n; i++) { const q = p[i], z = p[(i + 1) % n]; c.arcTo(q[0], q[1], (q[0] + z[0]) / 2, (q[1] + z[1]) / 2, q[2] || 0.01); c.lineTo((q[0] + z[0]) / 2, (q[1] + z[1]) / 2); } c.closePath(); };
  KK.Z = { voll, kreis, oval, kasten, poly, linie, bogen, lauf, eckig };

  // --- Figuren. Ursprung ist die Kopfmitte, Blick nach rechts. Jede Figur zeichnet hinten (Haare, Tuch),
  // vorn (Haare, Bart, Hut) und augen selbst; Rumpf, Kopfform und Mund sind gemeinsam.
  // e: { t Zeit, w Fahrtwind, hoch Schreckhöhe der Haare, miene, gas }
  const locke = (c, x, y, r, farbe, strich) => { kreis(c, x, y, r, farbe); c.beginPath(); c.arc(x, y, r * 0.55, 0.5, 4.6); c.strokeStyle = strich; c.lineWidth = 0.018; c.stroke(); };
  const augen = (c, e, iris, lid, r = 0.07) => {
    const q = e.miene === 'schreck' ? r * 1.2 : r;
    for (const [x, s] of [[0.215, 0.78], [0.075, 1]]) {
      oval(c, x, -0.045, q * s * 0.86, q, '#fff'); kreis(c, x + 0.02 * s, -0.04, q * 0.55 * s, iris); kreis(c, x + 0.025 * s, -0.04, q * 0.32 * s, '#16202a'); kreis(c, x + 0.01 * s, -0.062, q * 0.16, '#fff');
      if (lid && e.miene !== 'schreck') { c.save(); c.beginPath(); c.ellipse(x, -0.045, q * s * 0.9, q * 1.04, 0, 0, TAU); c.clip(); c.fillStyle = lid; c.fillRect(x - q, -0.045 - q * 1.1, q * 2, q * 0.75); c.restore(); }
    }
  };
  const braue = (c, x, y, l, dreh, farbe, dick = 0.035) => linie(c, [[x - l, y + dreh], [x, y - 0.012], [x + l, y - dreh]], farbe, dick);
  const FIGUR = {
    // Rico: Haartolle mit türkiser Spitze, Sommersprossen, Pflaster, Zahnlücke, Kaugummi
    rico: { haut: ['#ffd2ad', '#eda67c'], ohr: '#e59a72', stoff: ['#ff8a3c', '#d9480f'], luecke: true,
      hinten(c) { voll(c, lauf(c, 0.1, 0.5, '#d9480f', '#a8330a'), (c) => { c.moveTo(-0.26, 0.46); c.quadraticCurveTo(-0.38, 0.14, -0.14, 0.12); c.lineTo(0.1, 0.3); }); voll(c, '#33241f', (c) => { c.moveTo(-0.19, 0.12); c.quadraticCurveTo(-0.27, -0.1, -0.16, -0.24); c.lineTo(0.05, -0.2); c.lineTo(-0.08, 0.12); }); },
      brust(c) { for (const x of [0, 0.09]) linie(c, [[x, 0.28], [x + 0.01, 0.42]], '#fff3e2', 0.022); },
      vorn(c, e) {
        const h = e.hoch, w = e.w; voll(c, lauf(c, -0.6, -0.12, '#1fd0c2', '#4a332a', '#33241f'), (c) => { c.moveTo(-0.2, -0.04); c.bezierCurveTo(-0.29, -0.2, -0.27, -0.36 - h, -0.13, -0.4 - h); c.lineTo(-0.16, -0.5 - h + w); c.quadraticCurveTo(-0.04, -0.46 - h, 0, -0.44 - h); c.lineTo(0.03, -0.58 - h + w); c.quadraticCurveTo(0.12, -0.5 - h, 0.16, -0.46 - h); c.lineTo(0.28, -0.55 - h - w); c.bezierCurveTo(0.33, -0.36 - h, 0.27, -0.24, 0.2, -0.16); c.quadraticCurveTo(0.05, -0.23, -0.06, -0.15); c.lineTo(-0.1, 0); });
        bogen(c, -0.1, -0.34 - h, 0.06, -0.42 - h, 0.2, -0.36 - h, 'rgba(255,255,255,.22)', 0.03);
        for (const [x, y] of [[0.02, 0.05], [0.065, 0.075], [0.03, 0.095], [0.22, 0.055]]) kreis(c, x, y, 0.011, '#c9774c');
        c.save(); c.translate(0.262, -0.005); c.rotate(-0.35); kasten(c, -0.055, -0.022, 0.11, 0.044, 0.02, '#fff0c9'); kasten(c, -0.018, -0.022, 0.036, 0.044, 0, '#f1c98a'); c.restore();
        braue(c, 0.06, -0.15, 0.06, e.miene === 'schreck' ? 0.01 : -0.035, '#33241f', 0.042); braue(c, 0.225, -0.155 - (e.miene === 'schreck' ? 0 : 0.025), 0.04, 0.02, '#33241f', 0.038);
      },
      augen: (c, e) => augen(c, e, '#3f9a4a', '#eda67c', 0.072),
      danach(c, e) { if (!e.gas || e.miene !== 'froh') return; const r = 0.03 + 0.1 * Math.abs(Math.sin(e.t * 1.1)); kreis(c, 0.23 + r, 0.13, r, '#ff7fb4'); oval(c, 0.21 + r, 0.13 - r * 0.45, r * 0.3, r * 0.18, 'rgba(255,255,255,.8)', -0.5); } },
    // Gerda: Turmfrisur, Riesenbrille, Perlenkette
    gerda: { haut: ['#ffd9bd', '#f3b594'], ohr: '#eea988', stoff: ['#8c5bd6', '#5f36a8'], lippen: '#c22443', wange: true,
      hinten(c, e) {
        const w = e.w, hoch = e.hoch; voll(c, '#d92f4b', (c) => { c.moveTo(-0.2, -0.12); c.quadraticCurveTo(-0.42, -0.2 + w, -0.62, -0.06 + w * 3); c.lineTo(-0.52, 0.02 + w * 2); c.quadraticCurveTo(-0.36, -0.06, -0.2, -0.02); });
        voll(c, '#f04d62', (c) => { c.moveTo(-0.2, -0.1); c.quadraticCurveTo(-0.38, -0.04 - w, -0.52, 0.12 - w * 3); c.lineTo(-0.4, 0.15 - w * 2); c.quadraticCurveTo(-0.3, 0.02, -0.18, 0); });
        const haar = lauf(c, -0.55, 0.15, '#ffffff', '#d9d3ee', '#a9a0cd'); for (const [x, y, r] of [[-0.2, 0.04, 0.13], [-0.24, -0.12, 0.14], [-0.15, -0.3 - hoch, 0.17], [0.02, -0.38 - hoch, 0.18], [-0.05, -0.52 - hoch * 1.6, 0.13], [0.14, -0.29 - hoch, 0.13]]) kreis(c, x, y, r, haar);
      },
      brust(c) { for (let i = 0; i < 6; i++) kreis(c, -0.11 + i * 0.045, 0.27 + Math.sin((i / 5) * Math.PI) * 0.055, 0.027, '#fffaf0'); },
      vorn(c, e) { kreis(c, -0.12, 0.1, 0.035, '#ffc42e'); voll(c, '#f04d62', (c) => { c.moveTo(-0.22, -0.02); c.quadraticCurveTo(-0.12, -0.26, 0.2, -0.24); c.lineTo(0.18, -0.16); c.quadraticCurveTo(-0.06, -0.18, -0.15, 0.03); }); for (const [x, y] of [[-0.12, -0.12], [-0.02, -0.18], [0.1, -0.2]]) kreis(c, x, y, 0.016, '#fff'); locke(c, 0.2, -0.24 - e.hoch, 0.075, '#f2eefb', '#b7afd6'); locke(c, 0.09, -0.27 - e.hoch, 0.07, '#f2eefb', '#b7afd6'); },
      augen(c, e) {
        const r = e.miene === 'schreck' ? 0.105 : 0.095; linie(c, [[-0.12, -0.05], [0.02, -0.055]], '#0f8f96', 0.035); kreis(c, 0.235, -0.05, r * 0.86, '#0f8f96'); oval(c, 0.24, -0.05, r * 0.62, r * 0.66, '#fff'); kreis(c, 0.262, -0.045, 0.032, '#24303a');
        kreis(c, 0.09, -0.05, r + 0.025, '#15b5b0'); kreis(c, 0.09, -0.05, r, '#fff'); kreis(c, 0.12, -0.045, 0.043, '#3a7bbf'); kreis(c, 0.125, -0.045, 0.026, '#16202a'); kreis(c, 0.11, -0.065, 0.013, '#fff');
        if (e.miene !== 'schreck') voll(c, '#c9a4d8', (c) => { c.arc(0.09, -0.05, r, Math.PI * 1.06, Math.PI * 1.94); c.closePath(); }); voll(c, 'rgba(255,255,255,.55)', (c) => { c.moveTo(0.03, -0.1); c.lineTo(0.065, -0.13); c.lineTo(0.03, -0.02); });
      } },
    // Luna: pinke Zöpfe, Kopfhörer, Sternohrring
    luna: { haut: ['#c98a5e', '#9c5f3c'], ohr: '#8c5232', stoff: ['#ffd43b', '#e8960c'], lippen: '#8e1f4f',
      hinten(c, e) { const w = e.w; for (const [y, s, f] of [[-0.02, 1, '#c21f78'], [0.08, 0.8, '#f0479f']]) voll(c, f, (c) => { c.moveTo(-0.14, -0.16 + y); c.bezierCurveTo(-0.36, -0.3 + y + w, -0.6 * s, -0.1 + y + w * 3, -0.68 * s, 0.14 + y + w * 4); c.bezierCurveTo(-0.5 * s, 0.08 + y + w * 2, -0.36, 0.1 + y, -0.14, 0.02 + y); }); kreis(c, -0.2, -0.08, 0.05, '#1fd0c2'); voll(c, '#c21f78', (c) => c.arc(-0.02, -0.1, 0.22, Math.PI * 0.75, Math.PI * 1.9)); },
      brust(c) { voll(c, '#fff', (c) => { c.moveTo(0.02, 0.33); c.lineTo(-0.05, 0.44); c.lineTo(0.01, 0.44); c.lineTo(-0.03, 0.55); c.lineTo(0.09, 0.4); c.lineTo(0.03, 0.4); c.lineTo(0.08, 0.33); }); },
      vorn(c, e) {
        voll(c, lauf(c, -0.4, -0.02, '#ff86c2', '#e0348c'), (c) => { c.moveTo(-0.2, 0); c.bezierCurveTo(-0.28, -0.34 - e.hoch, 0.1, -0.42 - e.hoch, 0.26, -0.13); c.quadraticCurveTo(0.14, -0.2, 0.06, -0.12); c.quadraticCurveTo(0, -0.2, -0.06, -0.1); c.quadraticCurveTo(-0.13, -0.12, -0.13, 0.02); });
        c.beginPath(); c.arc(-0.01, -0.08, 0.285 + e.hoch * 0.3, Math.PI * 1.03, Math.PI * 1.62); c.strokeStyle = '#2b3550'; c.lineWidth = 0.05; c.lineCap = 'round'; c.stroke(); oval(c, -0.13, 0.01, 0.085, 0.11, '#2b3550'); oval(c, -0.115, 0.01, 0.058, 0.08, '#1fd0c2'); oval(c, -0.11, 0.01, 0.026, 0.038, '#e9fffb');
        voll(c, '#ffd43b', (c) => { for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? 0.02 : 0.045; c.lineTo(-0.1 + Math.cos(a) * q, 0.17 + Math.sin(a) * q); } }); kreis(c, 0.285, 0.055, 0.013, '#ffd43b');
        braue(c, 0.07, -0.145, 0.055, -0.012, '#7a1650', 0.03); braue(c, 0.22, -0.145, 0.038, 0.014, '#7a1650', 0.028);
      },
      augen(c, e) { augen(c, e, '#7b46d8', '#e0348c', 0.076); linie(c, [[0.005, -0.075], [-0.03, -0.1]], '#3a1230', 0.02); } },
    // Kalle: Fischer mit rotem Rauschebart, gelbem Südwester und Pfeife
    kalle: { haut: ['#ffc7a3', '#e5936c'], ohr: '#d98560', stoff: ['#2f6fb0', '#17406f'], wange: true, bart: true,
      hinten(c) { voll(c, '#b5411a', (c) => { c.moveTo(-0.17, -0.12); c.quadraticCurveTo(-0.27, 0.1, -0.14, 0.24); c.lineTo(0, 0.1); }); },
      brust(c) { for (let i = 0; i < 3; i++) linie(c, [[-0.26, 0.42 + i * 0.1], [0.24, 0.42 + i * 0.1]], '#eef4f8', 0.035); },
      vorn(c, e) {
        voll(c, lauf(c, 0, 0.46, '#f0813a', '#c4481b', '#8f2f12'), (c) => { c.moveTo(-0.17, -0.02); c.quadraticCurveTo(-0.1, 0.09, 0.04, 0.07); c.quadraticCurveTo(0.16, 0.03, 0.31, 0.09); c.quadraticCurveTo(0.35, 0.2, 0.25, 0.28); c.lineTo(0.22, 0.4 + e.w); c.lineTo(0.13, 0.33); c.lineTo(0.06, 0.45 + e.w); c.lineTo(-0.01, 0.34); c.lineTo(-0.1, 0.38); c.quadraticCurveTo(-0.2, 0.2, -0.17, -0.02); });
        for (const x of [-0.04, 0.05, 0.15]) bogen(c, x, 0.16, x - 0.01, 0.23, x + 0.01, 0.3, 'rgba(255,215,160,.45)', 0.018);
        const h = -e.hoch; voll(c, lauf(c, -0.46, -0.12, '#ffe066', '#e3a008'), (c) => { c.moveTo(-0.2, -0.13 + h); c.bezierCurveTo(-0.22, -0.5 + h, 0.22, -0.5 + h, 0.23, -0.16 + h); }); voll(c, '#c98506', (c) => { c.moveTo(-0.42, 0.02 + h); c.quadraticCurveTo(-0.24, -0.17 + h, 0, -0.19 + h); c.quadraticCurveTo(0.24, -0.22 + h, 0.38, -0.12 + h); c.quadraticCurveTo(0.2, -0.14 + h, 0, -0.12 + h); c.quadraticCurveTo(-0.24, -0.1 + h, -0.42, 0.02 + h); }); bogen(c, -0.06, -0.38 + h, -0.13, -0.32 + h, -0.13, -0.2 + h, 'rgba(255,255,255,.45)', 0.025);
        braue(c, 0.07, -0.115, 0.055, -0.012, '#c4481b', 0.045); braue(c, 0.225, -0.115, 0.04, 0.012, '#c4481b', 0.04);
      },
      augen: (c, e) => augen(c, e, '#2f7fc4', '#e5936c', 0.058) },
    // Professor Zwirbel: Glatze, wilde Seitenhaare, Schweißerbrille auf der Stirn, Zwirbelbart
    zwirbel: { haut: ['#ffe0c8', '#efb79c'], ohr: '#e6a587', stoff: ['#ffffff', '#c3d2da'], bart: true,
      hinten(c, e) { for (const [x, y, r] of [[-0.22, -0.1, 0.12], [-0.3, 0, 0.11], [-0.22, 0.1, 0.11], [-0.33, -0.12 - e.hoch, 0.08], [-0.36, 0.09 + e.w * 2, 0.07]]) kreis(c, x, y, r, lauf(c, y - r, y + r, '#b9f07a', '#4f9e34')); },
      brust(c) { linie(c, [[0.03, 0.26], [0.04, 0.8]], '#8ea3ae', 0.02); poly(c, '#e0362f', [[-0.05, 0.27], [0.03, 0.31], [-0.05, 0.36]]); poly(c, '#e0362f', [[0.12, 0.27], [0.04, 0.31], [0.12, 0.36]]); },
      vorn(c, e) {
        bogen(c, -0.05, -0.2, 0.04, -0.235, 0.12, -0.2, 'rgba(255,255,255,.7)', 0.03); linie(c, [[-0.18, -0.1], [0.02, -0.17]], '#5a3a26', 0.045);
        for (const [x, r] of [[0.2, 0.062], [0.08, 0.078]]) { kreis(c, x, -0.185 - e.hoch, r, '#a86b2a'); kreis(c, x, -0.185 - e.hoch, r * 0.7, lauf(c, -0.25, -0.12, '#8ff0ff', '#1b86b8')); kreis(c, x - 0.02, -0.205 - e.hoch, 0.013, '#fff'); }
        const m = '#4f9e34'; for (const [a, b, d] of [[0.17, 0.02, -1], [0.19, 0.34, 1]]) voll(c, m, (c) => { c.moveTo(0.18, 0.075); c.quadraticCurveTo(a + 0.06 * d, 0.05, b, 0.1); c.quadraticCurveTo(b + 0.07 * d, 0.09, b + 0.05 * d, 0.02 - e.hoch); c.quadraticCurveTo(b + 0.13 * d, 0.14, b, 0.15); c.quadraticCurveTo(a, 0.15, 0.18, 0.115); });
      },
      augen(c, e) { augen(c, e, '#c77a14', null, 0.07); braue(c, 0.065, -0.115, 0.03, 0, '#4f9e34', 0.02); } },
  };
  // miene: 'froh', 'schreck' oder 'jubel'
  KK.zeichneFigur = (c, id, t, miene = 'froh', wind = 1, gas = false) => {
    const F = FIGUR[id] || FIGUR.rico, e = { t, miene, gas, w: Math.sin(t * 11) * 0.02 * wind, hoch: miene === 'schreck' ? 0.05 : 0 };
    F.hinten(c, e);
    voll(c, lauf(c, 0.2, 0.8, ...F.stoff), (c) => { c.moveTo(-0.3, 0.85); c.quadraticCurveTo(-0.32, 0.3, -0.06, 0.24); c.quadraticCurveTo(0.24, 0.26, 0.26, 0.85); });
    kasten(c, -0.08, 0.12, 0.17, 0.2, 0.06, F.haut[1]); F.brust(c, e);
    voll(c, lauf(c, -0.22, 0.24, ...F.haut), (c) => { c.moveTo(-0.17, -0.08); c.bezierCurveTo(-0.16, -0.27, 0.2, -0.27, 0.23, -0.06); c.quadraticCurveTo(0.34, 0, 0.32, 0.055); c.quadraticCurveTo(0.29, 0.09, 0.23, 0.08); c.bezierCurveTo(0.24, 0.24, 0.02, 0.29, -0.09, 0.18); c.quadraticCurveTo(-0.17, 0.08, -0.17, -0.08); });
    if (F.wange) oval(c, 0.04, 0.1, 0.065, 0.045, 'rgba(236,98,92,.4)');
    oval(c, -0.12, 0.01, 0.045, 0.065, F.ohr);
    const mund = () => {
      const f = F.lippen || '#8a2230', y = F.bart ? 0.06 : 0;
      if (miene === 'schreck') { oval(c, 0.17, 0.15 + y, 0.04, 0.055, f); oval(c, 0.175, 0.155 + y, 0.022, 0.034, '#4a0e1a'); return; }
      const b = miene === 'jubel' ? 1.5 : 1; c.save(); c.translate(0, y); voll(c, f, (c) => { c.moveTo(0.05, 0.105); c.quadraticCurveTo(0.16, 0.13, 0.245, 0.085); c.quadraticCurveTo(0.2, 0.13 + 0.07 * b, 0.13, 0.12 + 0.06 * b); c.quadraticCurveTo(0.07, 0.15, 0.05, 0.105); });
      voll(c, '#fff', (c) => { c.moveTo(0.08, 0.118); c.quadraticCurveTo(0.16, 0.135, 0.225, 0.1); c.lineTo(0.2, 0.13); c.quadraticCurveTo(0.14, 0.155, 0.09, 0.13); }); if (F.luecke) kasten(c, 0.148, 0.115, 0.02, 0.036, 0.004, f); c.restore();
    };
    if (F.bart) { F.augen(c, e); F.vorn(c, e); mund(); } else { mund(); if (id === 'gerda') { F.vorn(c, e); F.augen(c, e); } else { F.augen(c, e); F.vorn(c, e); } }
    if (F.danach) F.danach(c, e);
  };

  // --- Räder
  // [Speichen, Breite, Speichenfarbe, Scheibe, Nabe, grobes Profil]
  const RAD = {
    klein: [6, 0.14], kombi: [10, 0.07], transporter: [8, 0.12], pickup: [6, 0.16, , , , true], gelaende: [5, 0.2, , , , true], sport: [5, 0.1, , '#3a4048', '#ffc42e'], standard: [7, 0.12], hell: [12, 0.05, '#ffffff', '#c3ccd4'], grob: [6, 0.18, , , , true], acker: [8, 0.12, '#ffc42e', '#d58a0c', '#fff3dd', true],
    speichen: [18, 0.03, '#f7fafc', '#2d323b'], gold: [5, 0.16, '#ffd45c', '#8a5c0c', '#fff3bd'], weiss: [5, 0.17, '#ffffff', '#59616e', '#d93a2b'], dunkel: [5, 0.12, '#59616e', '#1b1e24', '#d93a2b'], chrom: [10, 0.1, '#ffffff', '#8d98a6', '#f7fafc'], draht: [14, 0.035, '#ffc42e', '#59616e', '#ffc42e'], neon: [6, 0.08, '#4ff0d0', '#1b1e24', '#ff5da8'],
  };
  const rad = (c, r, art, winkel) => {
    const [n, b, speiche = '#dfe5ec', scheibe = '#59616e', nabe = '#aeb8c4', grob] = RAD[art] || RAD.standard, breit = b * r;
    kreis(c, 0, 0, r, '#1b1e24'); kreis(c, 0, 0, r * 0.93, '#2d323b'); kreis(c, 0, 0, r * 0.72, '#14161a');
    c.save(); c.rotate(winkel);
    if (grob) { const m = Math.round(r * 40); for (let i = 0; i < m; i++) { c.save(); c.rotate((i * TAU) / m); kasten(c, r - 0.045, -0.04, 0.075, 0.075, 0.015, '#1b1e24'); c.restore(); } }
    kreis(c, 0, 0, r * 0.64, '#8d98a6'); kreis(c, 0, 0, r * 0.58, scheibe);
    c.beginPath(); for (let i = 0; i < n; i++) { c.moveTo(0, 0); c.lineTo(Math.cos((i * TAU) / n) * r * 0.52, Math.sin((i * TAU) / n) * r * 0.52); } c.strokeStyle = speiche; c.lineWidth = breit; c.lineCap = 'round'; c.stroke();
    c.restore();
    // Glanz bleibt oben stehen, während sich das Rad dreht
    c.beginPath(); c.arc(0, 0, r * 0.61, Math.PI * 1.1, Math.PI * 1.75); c.strokeStyle = '#f7fafd'; c.lineWidth = r * 0.06; c.stroke();
    kreis(c, 0, 0, r * 0.17, nabe); kreis(c, -r * 0.03, -r * 0.04, r * 0.08, '#f3f6f9');
    c.beginPath(); c.arc(0, 0, r * 0.86, Math.PI * 1.15, Math.PI * 1.6); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = r * 0.07; c.stroke();
  };
  // Kette: konvexe Hülle um die Laufrollen und zwei höher liegende Umlenkräder, die Glieder wandern mit der Drehung
  const kette = (c, rollen) => {
    const p = [], erste = rollen[0], letzte = rollen.at(-1), r = erste.r, um = [[erste.x - 0.2, -erste.y - 0.2, r * 0.8], [letzte.x + 0.2, -letzte.y - 0.2, r * 0.8]];
    for (const [x, y, q] of [...rollen.map((k) => [k.x, -k.y - k.c, k.r]), ...um]) for (let i = 0; i < 14; i++) p.push([x + Math.cos((i * TAU) / 14) * q, y + Math.sin((i * TAU) / 14) * q]);
    p.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const kreuz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const halb = (l) => { const h = []; for (const q of l) { while (h.length > 1 && kreuz(h.at(-2), h.at(-1), q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
    const huelle = [...halb(p), ...halb([...p].reverse())], weg = (c) => { huelle.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
    voll(c, '#1f242b', weg);
    for (const k of rollen) { c.save(); c.translate(k.x, -k.y - k.c); const q = k.r - 0.05; kreis(c, 0, 0, q, '#59616e'); kreis(c, 0, 0, q * 0.8, '#97a3b0'); c.rotate(k.phi); for (let i = 0; i < 5; i++) kreis(c, Math.cos((i * TAU) / 5) * q * 0.52, Math.sin((i * TAU) / 5) * q * 0.52, q * 0.13, '#3a424c'); kreis(c, 0, 0, q * 0.22, '#3a424c'); c.restore(); }
    for (const [x, y, q] of um) { c.save(); c.translate(x, y); c.rotate(erste.phi); kreis(c, 0, 0, q * 0.72, '#ffc42e'); for (let i = 0; i < 8; i++) kasten(c, q * 0.6, -0.03, 0.08, 0.06, 0.01, '#ffc42e'), c.rotate(TAU / 8); kreis(c, 0, 0, q * 0.3, '#8a5c0c'); c.restore(); }
    c.lineJoin = 'round'; c.beginPath(); weg(c); c.strokeStyle = '#14171c'; c.lineWidth = 0.11; c.stroke(); c.save(); c.setLineDash([0.085, 0.055]); c.lineCap = 'butt'; c.lineDashOffset = -erste.phi * r; c.beginPath(); weg(c); c.strokeStyle = '#6b7683'; c.lineWidth = 0.07; c.stroke(); c.restore();
  };
  const ski = (c, r) => { voll(c, '#d93a2b', (c) => { c.moveTo(-0.5, r); c.lineTo(0.35, r); c.quadraticCurveTo(0.62, r - 0.02, 0.68, r - 0.24); c.quadraticCurveTo(0.5, r - 0.08, 0.3, r - 0.08); c.lineTo(-0.5, r - 0.08); }); linie(c, [[0, r - 0.08], [-0.08, -0.1]], '#23282f', 0.08); };

  // --- Karosserien. blech: Umriss, scheiben: Fenster, sitz: [x, Größe] der Fahrerin am Fenster.
  const AUTO = {
    klein: { farbe: ['#6fe3d8', '#1fb8b2', '#0b7f86'], sitz: [0.04, 1.08], schulter: -0.36, schweller: 0.2,
      blech: [[-1.36, 0.3, 0.12], [-1.46, -0.3, 0.2], [-1.28, -0.62, 0.3], [-1.08, -1.09, 0.28], [0.18, -1.12, 0.35], [0.82, -0.47, 0.25], [1.38, -0.36, 0.28], [1.5, 0.3, 0.14]],
      dach: '#f6fbfa', scheiben: [[[-1.13, -0.46, 0.08], [-0.93, -0.95, 0.12], [-0.42, -0.98, 0.04], [-0.42, -0.46, 0.04]], [[-0.33, -0.46, 0.04], [-0.33, -0.98, 0.04], [0.14, -0.98, 0.12], [0.62, -0.46, 0.08]]], tueren: [-0.38, 0.62], licht: [1.34, -0.16], heck: [-1.41, -0.22] },
    kombi: { farbe: ['#7fb2f5', '#2f6fd0', '#173f8c'], sitz: [0.1, 1.04], schulter: -0.32, schweller: 0.2,
      blech: [[-1.62, 0.3, 0.12], [-1.7, -0.3, 0.16], [-1.42, -1.02, 0.2], [0.2, -1.04, 0.35], [0.86, -0.43, 0.25], [1.62, -0.3, 0.24], [1.72, 0.3, 0.14]], reling: [-1.25, 0.05, -1.05],
      scheiben: [[[-1.5, -0.42, 0.06], [-1.3, -0.9, 0.08], [-0.98, -0.91, 0.04], [-0.98, -0.42, 0.04]], [[-0.9, -0.42, 0.04], [-0.9, -0.91, 0.04], [-0.32, -0.92, 0.04], [-0.32, -0.42, 0.04]], [[-0.24, -0.42, 0.04], [-0.24, -0.92, 0.04], [0.18, -0.92, 0.1], [0.68, -0.42, 0.08]]], tueren: [-0.94, -0.28, 0.66], licht: [1.56, -0.13], heck: [-1.65, -0.22] },
    transporter: { farbe: ['#ffffff', '#eef0ee', '#b9c2c6'], sitz: [0.6, 1.12], schulter: -0.3, schweller: 0.22,
      blech: [[-1.62, 0.32, 0.1], [-1.64, -1.38, 0.16], [0.62, -1.4, 0.3], [1.22, -0.5, 0.3], [1.62, -0.3, 0.22], [1.7, 0.32, 0.14]],
      scheiben: [[[0.28, -0.42, 0.05], [0.28, -1.1, 0.05], [0.68, -1.1, 0.14], [1.1, -0.42, 0.1]]], tueren: [0.2, 1.1], licht: [1.55, -0.1], heck: [-1.6, -0.3],
      extra(c) { poly(c, '#f2683c', [[-1.63, -0.72], [0.2, -0.72], [0.02, -0.36], [-1.63, -0.36]]); poly(c, '#ffc42e', [[-1.63, -0.3], [-0.02, -0.3], [-0.1, -0.18], [-1.63, -0.18]]); linie(c, [[-1.5, -0.93], [0.1, -0.93]], '#c4cccf', 0.025); kasten(c, -1.08, -0.67, 0.28, 0.26, 0.03, '#e3b377'); kasten(c, -0.97, -0.67, 0.06, 0.26, 0, '#fff3dd'); linie(c, [[-0.7, -0.6], [-0.3, -0.6]], '#fff', 0.045); linie(c, [[-0.7, -0.48], [-0.45, -0.48]], '#fff', 0.045); } },
    pickup: { farbe: ['#ff8066', '#d93a2b', '#8e1a1c'], sitz: [-0.02, 1.1], schulter: -0.4, schweller: 0.14,
      hinten(c) { kasten(c, -1.5, -0.6, 0.42, 0.36, 0.04, '#c58a4e'); linie(c, [[-1.29, -0.6], [-1.29, -0.26]], '#8f5d2d', 0.04); oval(c, -0.93, -0.5, 0.24, 0.2, '#7a9a48'); linie(c, [[-1.1, -0.5], [-0.78, -0.55]], '#5b7533', 0.03); },
      blech: [[-1.72, 0.22, 0.1], [-1.76, -0.44, 0.06], [-0.66, -0.44, 0.04], [-0.55, -1.18, 0.16], [0.2, -1.2, 0.28], [0.72, -0.54, 0.2], [1.6, -0.46, 0.22], [1.74, 0.22, 0.12]],
      scheiben: [[[-0.48, -0.5, 0.05], [-0.42, -1.06, 0.07], [0.17, -1.07, 0.1], [0.56, -0.5, 0.08]]], tueren: [-0.55, 0.6], licht: [1.6, -0.24], heck: [-1.71, -0.24],
      extra(c) { linie(c, [[-1.7, -0.45], [-0.68, -0.45]], '#6f1416', 0.05); linie(c, [[-0.62, -0.5], [-0.8, -0.78], [-1.0, -0.78], [-1.12, -0.46]], '#2b3038', 0.07); } },
    gelaende: { farbe: ['#b9cf83', '#6d8f3f', '#3c5723'], sitz: [-0.12, 1.12], schulter: -0.4, schweller: 0.12,
      hinten(c) { c.save(); c.translate(-1.55, -0.34); kasten(c, -0.12, -0.38, 0.24, 0.76, 0.1, '#1b1e24'); kasten(c, -0.16, -0.2, 0.1, 0.4, 0.04, '#59616e'); c.restore(); },
      blech: [[-1.42, 0.2, 0.08], [-1.44, -1.26, 0.12], [0.3, -1.28, 0.12], [0.5, -0.56, 0.08], [1.4, -0.5, 0.14], [1.48, 0.2, 0.08]], traeger: [-1.3, 0.2, -1.3],
      dach: '#f3efdf', scheiben: [[[-1.28, -0.5, 0.05], [-1.28, -1.1, 0.06], [-0.56, -1.1, 0.05], [-0.56, -0.5, 0.05]], [[-0.46, -0.5, 0.05], [-0.46, -1.1, 0.05], [0.24, -1.11, 0.05], [0.4, -0.5, 0.05]]], tueren: [-0.51, 0.44], licht: [1.36, -0.24], heck: [-1.4, -0.12],
      extra(c) { linie(c, [[0.72, -0.5], [0.72, -1.05]], '#23282f', 0.07); kasten(c, 0.67, -1.14, 0.16, 0.12, 0.03, '#23282f'); } },
    sport: { farbe: ['#ffe680', '#ffbd1c', '#d07d00'], sitz: [-0.12, 0.98], schulter: -0.2, schweller: 0.24,
      blech: [[-1.66, 0.3, 0.12], [-1.74, -0.34, 0.12], [-1.2, -0.5, 0.3], [-0.62, -0.84, 0.4], [0.12, -0.84, 0.4], [0.76, -0.33, 0.4], [1.66, -0.12, 0.35], [1.82, 0.3, 0.14]],
      scheiben: [[[-1.02, -0.36, 0.05], [-0.62, -0.7, 0.18], [-0.5, -0.71, 0.03], [-0.5, -0.34, 0.03]], [[-0.42, -0.34, 0.04], [-0.42, -0.72, 0.03], [0.08, -0.72, 0.16], [0.52, -0.31, 0.06]]], tueren: [-0.52, 0.5], licht: [1.52, -0.06], heck: [-1.68, -0.14],
      extra(c) { poly(c, '#22262d', [[-0.72, -0.02], [-0.42, -0.08], [-0.5, 0.1], [-0.68, 0.1]]); voll(c, 'rgba(34,38,45,.92)', (c) => { c.moveTo(0.95, -0.27); c.lineTo(1.7, -0.08); c.lineTo(1.72, -0.02); c.lineTo(0.95, -0.17); }); } },
  };

  // Spoiler wächst mit der Tuningstufe n: höher und länger, ab 2 Endplatte, ab 4 zweites Blatt, ab 6 drittes, auf 8 mit Leuchtband
  const spoiler = (c, sp, n, t) => {
    const [x, y, farbe] = sp;
    const { X, Y, b, blaetter } = KK.spoilerMass(sp, n);
    for (const d of n >= 3 ? [-0.1, 0.12] : [0]) linie(c, [[x + d, y + 0.04], [X + d * 1.2, Y]], '#23282f', 0.055);
    for (let i = 0; i < blaetter; i++) { const q = b * (1 - i * 0.2), yy = Y - i * 0.13, xx = X - i * 0.05; voll(c, farbe, (c) => { c.moveTo(xx + q * 0.5, yy + 0.05); c.quadraticCurveTo(xx + q * 0.45, yy - 0.04, xx, yy - 0.05); c.lineTo(xx - q * 0.5, yy - 0.12 - 0.006 * n); c.lineTo(xx - q * 0.48, yy - 0.04); c.quadraticCurveTo(xx, yy + 0.05, xx + q * 0.5, yy + 0.05); }); linie(c, [[xx + q * 0.36, yy - 0.015], [xx - q * 0.4, yy - 0.075]], 'rgba(255,255,255,.4)', 0.02); }
    if (n >= 2) { const o = Y - 0.13 * blaetter - 0.02, l = X - b * 0.56; poly(c, '#23282f', [[l, o - 0.05], [l + 0.24, o], [l + 0.27, Y + 0.1], [l + 0.03, Y + 0.08]]); poly(c, farbe === '#22262d' || farbe === '#1b1f26' ? '#ffc42e' : farbe, [[l + 0.05, o + 0.02], [l + 0.19, o + 0.05], [l + 0.2, o + 0.11], [l + 0.06, o + 0.09]]); }
    if (n >= 8) { const an = 0.55 + 0.45 * Math.sin(t * 6), l = X - b * 0.56, g = c.createRadialGradient(l, Y, 0, l, Y, 0.4); g.addColorStop(0, `rgba(255,60,50,${0.6 * an})`); g.addColorStop(1, 'rgba(255,60,50,0)'); kreis(c, l, Y, 0.4, g); linie(c, [[l, Y - 0.34], [l + 0.03, Y + 0.05]], `rgba(255,90,70,${an})`, 0.05); }
  };
  // Am Fahrzeug: nach jeder Landung darauf hängt er schiefer und wackelt
  const spoilerAm = (c, f, t) => { const s = f.fz.spoiler, k = (3 * (f.spoilerSchaden || 0)) / KK.SPOILER_HALT; if (!s || f.spoilerWeg) return; c.save(); c.translate(s[0], s[1]); c.rotate(-k * 0.13 + (k ? Math.sin(t * 31) * 0.03 * k : 0)); c.translate(-s[0], -s[1]); spoiler(c, s, f.spoiler || 0, t); c.restore(); };
  // Abgefallen: Ursprung ist die Blattmitte
  KK.zeichneSpoiler = (c, f) => { const s = f.fz.spoiler, m = KK.spoilerMass(s, f.spoiler); c.save(); c.rotate(-f.teil.a); c.translate(-m.X, -m.Y); spoiler(c, s, f.spoiler, f.zeit); c.restore(); };
  const laufwerk = (c, f) => {
    const k = f.fz.kette, id = f.fz.id; if (k) kette(c, f.raeder.slice(k[0], k[1] + 1));
    f.raeder.forEach((r, i) => { if (k && i <= k[1]) return; c.save(); c.translate(r.x, -r.y - r.c); if (id === 'schneemobil') ski(c, r.r); else rad(c, r.r, f.fz.rad || id, r.phi); c.restore(); });
  };
  const zustand = (f) => { const luft = f.raeder.every((r) => !r.kontakt) && f.luftZeit > 0.35; return f.ende ? 'schreck' : luft ? (Math.abs(f.va) > 3 ? 'schreck' : 'jubel') : 'froh'; };
  // Offene Fahrzeuge: hinterer Teil, ganze Figur mit Armen am Lenker, vorderer Teil
  const zeichneOffen = (c, f, A, gas, licht, figur) => {
    const t = f.zeit, [sx, sg, sy] = A.sitz, [lx, ly] = A.lenker, zitter = gas ? Math.sin(t * 70) * 0.008 : Math.sin(t * 28) * 0.004;
    c.save(); c.rotate(-f.a); if (licht) scheinwerfer(c, A.licht);
    c.save(); c.translate(0, zitter); spoilerAm(c, f, t); if (A.hinten) A.hinten(c, t, gas);
    c.save(); c.beginPath(); c.rect(sx - 3, sy - 3, 6, 3 + 0.74 * sg); c.clip(); c.translate(sx, sy); c.scale(sg, sg); c.rotate(Math.max(-0.25, Math.min(0.25, (f.va || 0) * 0.07))); KK.zeichneFigur(c, figur, t, zustand(f), 1, gas); c.restore();
    const F = FIGUR[figur], x = sx - 0.02 * sg, y = sy + 0.44 * sg; linie(c, [[x, y], [(x + lx) / 2 - 0.03, Math.max(y, ly) + 0.1], [lx, ly]], F.stoff[1], 0.13 * sg); kreis(c, lx + 0.02, ly, 0.07 * sg, F.haut[0]);
    A.vorn(c, t, gas); c.restore(); laufwerk(c, f); if (A.ueber) A.ueber(c, t); c.restore();
  };
  const scheinwerfer = (c, [x, y]) => { const g = c.createLinearGradient(x, 0, x + 6, 0); g.addColorStop(0, 'rgba(255,240,180,.5)'); g.addColorStop(1, 'rgba(255,240,180,0)'); poly(c, g, [[x, y - 0.05], [x + 6, y - 0.7], [x + 6, y + 1.5], [x, y + 0.08]]); };

  // Fahrzeug zeichnen; f = Fahrt (oder Attrappe). licht: Scheinwerfer an.
  KK.zeichneFahrzeug = (c, f, gas, licht, figur = 'rico') => {
    const id = f.fz.id, A = AUTO[id] || KK.PLAN[id];
    if (A.offen) return zeichneOffen(c, f, A, gas, licht, figur);
    const t = f.zeit, [hell, mittel, dunkel] = A.farbe, oben = -Math.max(...A.blech.map((p) => -p[1]));
    c.save(); c.rotate(-f.a);
    if (licht) scheinwerfer(c, A.licht);
    for (const r of f.raeder) { linie(c, [[r.x * 0.9, 0.1], [r.x, -r.y - r.c]], '#23282f', 0.12); }
    const zitter = gas ? Math.sin(t * 70) * 0.008 : Math.sin(t * 28) * 0.004;
    c.save(); c.translate(0, zitter);
    if (A.hinten) A.hinten(c, t, gas);
    const umriss = (c) => eckig(c, A.blech);
    // Blech mit Verlauf, Schatten unten, Lichtkante oben
    voll(c, lauf(c, oben, 0.32, hell, mittel, mittel, dunkel), umriss);
    c.save(); c.beginPath(); umriss(c); c.clip();
    if (A.dach) { c.fillStyle = A.dach; c.fillRect(-3, oben - 0.1, 6, 0.17); }
    voll(c, 'rgba(255,255,255,.28)', (c) => { c.moveTo(-3, A.schulter + 0.03); c.lineTo(3, A.schulter + 0.09); c.lineTo(3, A.schulter + 0.15); c.lineTo(-3, A.schulter + 0.1); });
    c.fillStyle = 'rgba(10,20,40,.2)'; c.fillRect(-3, A.schweller - 0.1, 6, 1);
    if (A.extra && id === 'transporter') A.extra(c);
    kasten(c, -3, A.schweller, 6, 0.3, 0, '#23282f');
    // Radkästen
    for (const r of f.fz.kette ? f.raeder.slice(f.fz.kette[1] + 1) : f.raeder) { const R = r.r * 1.24, y = -r.y - 0.08; kreis(c, r.x, y, R + 0.045, dunkel); kreis(c, r.x, y, R, '#15181d'); }
    c.restore();
    if (A.extra && A.frueh) A.extra(c, t, gas);
    // Türfugen und Griffe
    A.tueren.forEach((x, i) => { linie(c, [[x, A.schulter + 0.05], [x + (i === A.tueren.length - 1 ? -0.05 : 0), A.schweller - 0.05]], 'rgba(10,20,40,.32)', 0.02); if (i) linie(c, [[A.tueren[i - 1] + 0.1, A.schulter + 0.16], [A.tueren[i - 1] + 0.26, A.schulter + 0.16]], id === 'transporter' ? '#59616e' : 'rgba(255,255,255,.75)', 0.035); });
    // Innenraum, danach Glas
    const [sx, sg] = A.sitz;
    c.save(); c.beginPath(); for (const s of A.scheiben) eckig(c, s); c.clip();
    c.fillStyle = lauf(c, oben, A.schulter, '#33505f', '#1a2a35'); c.fillRect(-3, -3, 6, 4);
    for (const s of A.scheiben) kasten(c, s[0][0] + 0.12, A.schulter - 0.36, 0.2, 0.6, 0.08, '#0f1b24');
    c.beginPath(); c.arc(sx + 0.44 * sg, A.schulter - 0.02, 0.15, 0, TAU); c.strokeStyle = '#0c1318'; c.lineWidth = 0.045; c.stroke();
    c.restore();
    for (const s of A.scheiben) { c.save(); c.beginPath(); eckig(c, s); c.clip(); const x = s[0][0]; poly(c, 'rgba(255,255,255,.2)', [[x + 0.1, 0], [x + 0.42, -1.5], [x + 0.58, -1.5], [x + 0.26, 0]]); poly(c, 'rgba(255,255,255,.13)', [[x + 0.32, 0], [x + 0.64, -1.5], [x + 0.7, -1.5], [x + 0.38, 0]]); c.restore(); c.beginPath(); eckig(c, s); c.strokeStyle = 'rgba(15,22,30,.75)'; c.lineWidth = 0.03; c.stroke(); }
    if (A.extra && id !== 'transporter' && !A.frueh) A.extra(c, t, gas);
    spoilerAm(c, f, t);
    // Die Figur lehnt sich aus dem offenen Fenster, der Unterarm liegt auf der Tür
    const neig = Math.max(-0.25, Math.min(0.25, (f.va || 0) * 0.07)), miene = zustand(f);
    c.save(); c.beginPath(); c.rect(sx - 2, -4, 4, 4 + A.schulter + 0.05); c.clip(); c.translate(sx, A.schulter - 0.27 * sg); c.scale(sg, sg); c.rotate(neig); KK.zeichneFigur(c, figur, t, miene, 1, gas); c.restore();
    linie(c, [[sx - 0.2 * sg, A.schulter + 0.03], [sx + 0.24 * sg, A.schulter + 0.05]], FIGUR[figur].stoff[1], 0.13 * sg); kreis(c, sx + 0.3 * sg, A.schulter + 0.045, 0.07 * sg, FIGUR[figur].haut[0]);
    if (A.reling) { const [a, b, y] = A.reling; linie(c, [[a, y], [a + 0.08, y - 0.07], [b - 0.08, y - 0.07], [b, y]], '#c9d2db', 0.04); }
    if (A.traeger) { const [a, b, y] = A.traeger; linie(c, [[a, y - 0.08], [b, y - 0.08]], '#23282f', 0.05); for (let x = a + 0.1; x < b; x += 0.4) linie(c, [[x, y], [x, y - 0.08]], '#23282f', 0.04); kasten(c, a + 0.12, y - 0.38, 0.72, 0.28, 0.05, '#a9683c'); kasten(c, a + 0.12, y - 0.29, 0.72, 0.05, 0, '#7d4826'); kasten(c, a + 0.92, y - 0.3, 0.38, 0.2, 0.09, '#f2683c'); }
    // Spiegel, Lampen, Stoßfänger, Auspuff
    const letzte = A.scheiben.at(-1).at(-1); kasten(c, letzte[0] - 0.1, letzte[1] - 0.02, 0.17, 0.12, 0.04, mittel); 
    const [lx, ly] = A.licht, [hx, hy] = A.heck || [0, 0], hinten = A.blech[0][0], vorn = A.blech.at(-1)[0];
    if (licht) { const g = c.createRadialGradient(lx, ly, 0, lx, ly, 0.5); g.addColorStop(0, 'rgba(255,244,200,.9)'); g.addColorStop(1, 'rgba(255,244,200,0)'); kreis(c, lx, ly, 0.5, g); }
    oval(c, lx, ly, 0.11, 0.085, '#e9eef2', 0.25); oval(c, lx + 0.015, ly, 0.075, 0.055, '#fff6cf', 0.25); if (A.heck) { kasten(c, hx, hy, 0.09, 0.2, 0.035, '#e0212f'); kasten(c, hx + 0.015, hy + 0.02, 0.03, 0.07, 0.01, '#ff9a90'); }
    if (!f.fz.kette) kasten(c, vorn - 0.2, A.schweller - 0.08, 0.3, 0.17, 0.07, '#2b3038');
    if (!A.keineStange) { kasten(c, hinten - 0.1, A.schweller - 0.08, 0.28, 0.17, 0.07, '#2b3038'); linie(c, [[hinten + 0.05, A.schweller + 0.14], [hinten - 0.12, A.schweller + 0.14]], '#8d98a6', 0.07); }
    if (gas && id === 'sport') { const q = 0.18 + 0.12 * Math.sin(t * 60); poly(c, '#ff8a1f', [[hinten - 0.14, 0.34], [hinten - 0.35 - q, 0.38], [hinten - 0.14, 0.42]]); }
    c.restore();
    laufwerk(c, f); if (A.ueber) A.ueber(c, t);
    c.restore();
  };
})();
