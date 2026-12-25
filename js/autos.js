// Autos und Fahrerin. Koordinaten in Metern, Ursprung ist der Schwerpunkt, y zeigt nach unten, Fahrtrichtung rechts.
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

  // --- Gerda: Turmfrisur, Riesenbrille, Perlenkette. Ursprung ist die Kopfmitte.
  // miene: 'froh', 'schreck' oder 'jubel'
  KK.zeichneGerda = (c, t, miene = 'froh', lenkrad = [0.46, 0.4], wind = 1) => {
    const w = Math.sin(t * 11) * 0.02 * wind, hoch = miene === 'schreck' ? 0.05 : 0;
    // Tuchzipfel im Fahrtwind
    voll(c, '#d92f4b', (c) => { c.moveTo(-0.2, -0.12); c.quadraticCurveTo(-0.42, -0.2 + w, -0.62, -0.06 + w * 3); c.lineTo(-0.52, 0.02 + w * 2); c.quadraticCurveTo(-0.36, -0.06, -0.2, -0.02); });
    voll(c, '#f04d62', (c) => { c.moveTo(-0.2, -0.1); c.quadraticCurveTo(-0.38, -0.04 - w, -0.52, 0.12 - w * 3); c.lineTo(-0.4, 0.15 - w * 2); c.quadraticCurveTo(-0.3, 0.02, -0.18, 0); });
    // Oberkörper, Arm und Kette
    voll(c, lauf(c, 0.2, 0.8, '#8c5bd6', '#5f36a8'), (c) => { c.moveTo(-0.3, 0.85); c.quadraticCurveTo(-0.32, 0.3, -0.06, 0.24); c.quadraticCurveTo(0.24, 0.26, 0.26, 0.85); });
    kasten(c, -0.08, 0.12, 0.17, 0.2, 0.06, '#e8a888');
    for (let i = 0; i < 6; i++) kreis(c, -0.11 + i * 0.045, 0.27 + Math.sin((i / 5) * Math.PI) * 0.055, 0.027, '#fffaf0');
    // Frisur hinten
    const haar = lauf(c, -0.55, 0.15, '#ffffff', '#d9d3ee', '#a9a0cd');
    for (const [x, y, r] of [[-0.2, 0.04, 0.13], [-0.24, -0.12, 0.14], [-0.15, -0.3 - hoch, 0.17], [0.02, -0.38 - hoch, 0.18], [-0.05, -0.52 - hoch * 1.6, 0.13], [0.14, -0.29 - hoch, 0.13]]) kreis(c, x, y, r, haar);
    // Gesicht
    voll(c, lauf(c, -0.22, 0.24, '#ffd9bd', '#f3b594'), (c) => { c.moveTo(-0.17, -0.08); c.bezierCurveTo(-0.16, -0.27, 0.2, -0.27, 0.23, -0.06); c.quadraticCurveTo(0.34, 0, 0.32, 0.055); c.quadraticCurveTo(0.29, 0.09, 0.23, 0.08); c.bezierCurveTo(0.24, 0.24, 0.02, 0.29, -0.09, 0.18); c.quadraticCurveTo(-0.17, 0.08, -0.17, -0.08); });
    oval(c, 0.04, 0.1, 0.065, 0.045, 'rgba(236,98,92,.4)');
    oval(c, -0.12, 0.01, 0.045, 0.065, '#eea988'); kreis(c, -0.12, 0.1, 0.035, '#ffc42e');
    // Haarband und Stirnlocken
    voll(c, '#f04d62', (c) => { c.moveTo(-0.22, -0.02); c.quadraticCurveTo(-0.12, -0.26, 0.2, -0.24); c.lineTo(0.18, -0.16); c.quadraticCurveTo(-0.06, -0.18, -0.15, 0.03); });
    for (const [x, y] of [[-0.12, -0.12], [-0.02, -0.18], [0.1, -0.2]]) kreis(c, x, y, 0.016, '#fff');
    for (const [x, y, r] of [[0.2, -0.24 - hoch, 0.075], [0.09, -0.27 - hoch, 0.07]]) { kreis(c, x, y, r, '#f2eefb'); c.beginPath(); c.arc(x, y, r * 0.55, 0.5, 4.6); c.strokeStyle = '#b7afd6'; c.lineWidth = 0.018; c.stroke(); }
    // Mund
    if (miene === 'schreck') { oval(c, 0.17, 0.15, 0.04, 0.055, '#c22443'); oval(c, 0.175, 0.155, 0.022, 0.034, '#5a1020'); }
    else { const b = miene === 'jubel' ? 1.5 : 1; voll(c, '#c22443', (c) => { c.moveTo(0.05, 0.105); c.quadraticCurveTo(0.16, 0.13, 0.245, 0.085); c.quadraticCurveTo(0.2, 0.13 + 0.07 * b, 0.13, 0.12 + 0.06 * b); c.quadraticCurveTo(0.07, 0.15, 0.05, 0.105); }); voll(c, '#fff', (c) => { c.moveTo(0.08, 0.118); c.quadraticCurveTo(0.16, 0.135, 0.225, 0.1); c.lineTo(0.2, 0.13); c.quadraticCurveTo(0.14, 0.155, 0.09, 0.13); }); }
    // Brille
    const auge = miene === 'schreck' ? 0.105 : 0.095;
    linie(c, [[-0.12, -0.05], [0.02, -0.055]], '#0f8f96', 0.035);
    kreis(c, 0.235, -0.05, auge * 0.86, '#0f8f96'); oval(c, 0.24, -0.05, auge * 0.62, auge * 0.66, '#fff'); kreis(c, 0.262, -0.045, 0.032, '#24303a');
    kreis(c, 0.09, -0.05, auge + 0.025, '#15b5b0'); kreis(c, 0.09, -0.05, auge, '#fff'); kreis(c, 0.12, -0.045, 0.043, '#3a7bbf'); kreis(c, 0.125, -0.045, 0.026, '#16202a'); kreis(c, 0.11, -0.065, 0.013, '#fff');
    if (miene !== 'schreck') voll(c, '#c9a4d8', (c) => { c.arc(0.09, -0.05, auge, Math.PI * 1.06, Math.PI * 1.94); c.closePath(); });
    voll(c, 'rgba(255,255,255,.55)', (c) => { c.moveTo(0.03, -0.1); c.lineTo(0.065, -0.13); c.lineTo(0.03, -0.02); });
    if (lenkrad) { const [x, y] = lenkrad; linie(c, [[-0.02, 0.45], [x * 0.45, y + 0.16], [x - 0.03, y]], '#6d42b8', 0.13); kreis(c, x - 0.01, y - 0.01, 0.065, '#f8c5a4'); }
  };

  // --- Räder
  const rad = (c, r, art, winkel) => {
    kreis(c, 0, 0, r, '#1b1e24'); kreis(c, 0, 0, r * 0.93, '#2d323b'); kreis(c, 0, 0, r * 0.72, '#14161a');
    c.save(); c.rotate(winkel);
    const grob = art === 'pickup' || art === 'gelaende';
    if (grob) for (let i = 0; i < 18; i++) { c.save(); c.rotate((i * TAU) / 18); kasten(c, r - 0.045, -0.04, 0.075, 0.075, 0.015, '#1b1e24'); c.restore(); }
    kreis(c, 0, 0, r * 0.64, '#8d98a6'); kreis(c, 0, 0, r * 0.58, art === 'sport' ? '#3a4048' : '#59616e');
    const n = { klein: 6, kombi: 10, transporter: 8, pickup: 6, gelaende: 5, sport: 5 }[art], breit = { klein: 0.14, kombi: 0.07, transporter: 0.12, pickup: 0.16, gelaende: 0.2, sport: 0.1 }[art] * r;
    for (let i = 0; i < n; i++) linie(c, [[0, 0], [Math.cos((i * TAU) / n) * r * 0.52, Math.sin((i * TAU) / n) * r * 0.52]], '#dfe5ec', breit);
    c.restore();
    // Glanz bleibt oben stehen, während sich das Rad dreht
    c.beginPath(); c.arc(0, 0, r * 0.61, Math.PI * 1.1, Math.PI * 1.75); c.strokeStyle = '#f7fafd'; c.lineWidth = r * 0.06; c.stroke();
    kreis(c, 0, 0, r * 0.17, art === 'sport' ? '#ffc42e' : '#aeb8c4'); kreis(c, -r * 0.03, -r * 0.04, r * 0.08, '#f3f6f9');
    c.beginPath(); c.arc(0, 0, r * 0.86, Math.PI * 1.15, Math.PI * 1.6); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = r * 0.07; c.stroke();
  };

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
      extra(c) { poly(c, '#22262d', [[-1.8, -0.6], [-1.28, -0.66], [-1.28, -0.58], [-1.78, -0.52]]); linie(c, [[-1.5, -0.56], [-1.44, -0.4]], '#22262d', 0.06); poly(c, '#22262d', [[-0.72, -0.02], [-0.42, -0.08], [-0.5, 0.1], [-0.68, 0.1]]); voll(c, 'rgba(34,38,45,.92)', (c) => { c.moveTo(0.95, -0.27); c.lineTo(1.7, -0.08); c.lineTo(1.72, -0.02); c.lineTo(0.95, -0.17); }); } },
  };

  // Fahrzeug zeichnen; f = Fahrt (oder Attrappe). licht: Scheinwerfer an.
  KK.zeichneFahrzeug = (c, f, gas, licht) => {
    const id = f.fz.id, A = AUTO[id], t = f.zeit, [hell, mittel, dunkel] = A.farbe, oben = -Math.max(...A.blech.map((p) => -p[1]));
    c.save(); c.rotate(-f.a);
    if (licht) { const [x, y] = A.licht, g = c.createLinearGradient(x, 0, x + 6, 0); g.addColorStop(0, 'rgba(255,240,180,.5)'); g.addColorStop(1, 'rgba(255,240,180,0)'); poly(c, g, [[x, y - 0.05], [x + 6, y - 0.7], [x + 6, y + 1.5], [x, y + 0.08]]); }
    for (const r of f.raeder) { linie(c, [[r.x * 0.9, 0.1], [r.x, -r.y - r.c]], '#23282f', 0.12); }
    const zitter = gas ? Math.sin(t * 70) * 0.008 : Math.sin(t * 28) * 0.004;
    c.save(); c.translate(0, zitter);
    if (A.hinten) A.hinten(c);
    const umriss = (c) => eckig(c, A.blech);
    // Blech mit Verlauf, Schatten unten, Lichtkante oben
    voll(c, lauf(c, oben, 0.32, hell, mittel, mittel, dunkel), umriss);
    c.save(); c.beginPath(); umriss(c); c.clip();
    if (A.dach) { c.fillStyle = A.dach; c.fillRect(-3, oben - 0.1, 6, 0.17); }
    voll(c, 'rgba(255,255,255,.28)', (c) => { c.moveTo(-2, A.schulter + 0.03); c.lineTo(2, A.schulter + 0.09); c.lineTo(2, A.schulter + 0.15); c.lineTo(-2, A.schulter + 0.1); });
    c.fillStyle = 'rgba(10,20,40,.2)'; c.fillRect(-2, A.schweller - 0.1, 4, 1);
    if (A.extra && id === 'transporter') A.extra(c);
    kasten(c, -2, A.schweller, 4, 0.3, 0, '#23282f');
    // Radkästen
    for (const r of f.raeder) { const R = r.r * 1.24, y = -r.y - 0.08; kreis(c, r.x, y, R + 0.045, dunkel); kreis(c, r.x, y, R, '#15181d'); }
    c.restore();
    // Türfugen und Griffe
    A.tueren.forEach((x, i) => { linie(c, [[x, A.schulter + 0.05], [x + (i === A.tueren.length - 1 ? -0.05 : 0), A.schweller - 0.05]], 'rgba(10,20,40,.32)', 0.02); if (i) linie(c, [[A.tueren[i - 1] + 0.1, A.schulter + 0.16], [A.tueren[i - 1] + 0.26, A.schulter + 0.16]], id === 'transporter' ? '#59616e' : 'rgba(255,255,255,.75)', 0.035); });
    // Innenraum mit Gerda, danach Glas
    const [sx, sg] = A.sitz, luft = f.raeder.every((r) => !r.kontakt) && f.luftZeit > 0.35;
    c.save(); c.beginPath(); for (const s of A.scheiben) eckig(c, s); c.clip();
    c.fillStyle = lauf(c, oben, A.schulter, '#33505f', '#1a2a35'); c.fillRect(-3, -3, 6, 4);
    for (const s of A.scheiben) kasten(c, s[0][0] + 0.12, A.schulter - 0.36, 0.2, 0.6, 0.08, '#0f1b24');
    c.beginPath(); c.arc(sx + 0.44 * sg, A.schulter - 0.02, 0.15, 0, TAU); c.strokeStyle = '#0c1318'; c.lineWidth = 0.045; c.stroke();
    c.restore();
    for (const s of A.scheiben) { c.save(); c.beginPath(); eckig(c, s); c.clip(); const x = s[0][0]; poly(c, 'rgba(255,255,255,.2)', [[x + 0.1, 0], [x + 0.42, -1.5], [x + 0.58, -1.5], [x + 0.26, 0]]); poly(c, 'rgba(255,255,255,.13)', [[x + 0.32, 0], [x + 0.64, -1.5], [x + 0.7, -1.5], [x + 0.38, 0]]); c.restore(); c.beginPath(); eckig(c, s); c.strokeStyle = 'rgba(15,22,30,.75)'; c.lineWidth = 0.03; c.stroke(); }
    if (A.extra && id !== 'transporter') A.extra(c);
    // Gerda lehnt sich aus dem offenen Fenster, der Unterarm liegt auf der Tür
    const neig = Math.max(-0.25, Math.min(0.25, (f.va || 0) * 0.07)), miene = f.ende ? 'schreck' : luft ? (Math.abs(f.va) > 3 ? 'schreck' : 'jubel') : 'froh';
    c.save(); c.beginPath(); c.rect(sx - 2, -4, 4, 4 + A.schulter + 0.05); c.clip(); c.translate(sx, A.schulter - 0.27 * sg); c.scale(sg, sg); c.rotate(neig); KK.zeichneGerda(c, t, miene, null, 1); c.restore();
    linie(c, [[sx - 0.2 * sg, A.schulter + 0.03], [sx + 0.24 * sg, A.schulter + 0.05]], '#6d42b8', 0.13 * sg); kreis(c, sx + 0.3 * sg, A.schulter + 0.045, 0.07 * sg, '#f8c5a4');
    if (A.reling) { const [a, b, y] = A.reling; linie(c, [[a, y], [a + 0.08, y - 0.07], [b - 0.08, y - 0.07], [b, y]], '#c9d2db', 0.04); }
    if (A.traeger) { const [a, b, y] = A.traeger; linie(c, [[a, y - 0.08], [b, y - 0.08]], '#23282f', 0.05); for (let x = a + 0.1; x < b; x += 0.4) linie(c, [[x, y], [x, y - 0.08]], '#23282f', 0.04); kasten(c, a + 0.12, y - 0.38, 0.72, 0.28, 0.05, '#a9683c'); kasten(c, a + 0.12, y - 0.29, 0.72, 0.05, 0, '#7d4826'); kasten(c, a + 0.92, y - 0.3, 0.38, 0.2, 0.09, '#f2683c'); }
    // Spiegel, Lampen, Stoßfänger, Auspuff
    const letzte = A.scheiben.at(-1).at(-1); kasten(c, letzte[0] - 0.1, letzte[1] - 0.02, 0.17, 0.12, 0.04, mittel); 
    const [lx, ly] = A.licht, [hx, hy] = A.heck, hinten = A.blech[0][0], vorn = A.blech.at(-1)[0];
    if (licht) { const g = c.createRadialGradient(lx, ly, 0, lx, ly, 0.5); g.addColorStop(0, 'rgba(255,244,200,.9)'); g.addColorStop(1, 'rgba(255,244,200,0)'); kreis(c, lx, ly, 0.5, g); }
    oval(c, lx, ly, 0.11, 0.085, '#e9eef2', 0.25); oval(c, lx + 0.015, ly, 0.075, 0.055, '#fff6cf', 0.25); kasten(c, hx, hy, 0.09, 0.2, 0.035, '#e0212f'); kasten(c, hx + 0.015, hy + 0.02, 0.03, 0.07, 0.01, '#ff9a90');
    kasten(c, vorn - 0.2, A.schweller - 0.08, 0.3, 0.17, 0.07, '#2b3038'); kasten(c, hinten - 0.1, A.schweller - 0.08, 0.28, 0.17, 0.07, '#2b3038');
    linie(c, [[hinten + 0.05, A.schweller + 0.14], [hinten - 0.12, A.schweller + 0.14]], '#8d98a6', 0.07);
    if (gas && id === 'sport') { const q = 0.18 + 0.12 * Math.sin(t * 60); poly(c, '#ff8a1f', [[hinten - 0.14, 0.34], [hinten - 0.35 - q, 0.38], [hinten - 0.14, 0.42]]); }
    c.restore();
    for (const r of f.raeder) { c.save(); c.translate(r.x, -r.y - r.c); rad(c, r.r, id, r.phi); c.restore(); }
    c.restore();
  };
})();
