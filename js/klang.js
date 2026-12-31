// Klangerzeugung: rechnet alle Geräusche als Zahlenreihen aus, ohne WebAudio, damit sie auch in Node geprüft werden können.
// Abgespielt wird in ton.js.
(() => {
  const KK = (globalThis.KK ||= {}), RATE = 44100, MOTOR_RATE = 24000, { sin, cos, exp, PI, min, max, tanh, pow, floor, round, abs } = Math;

  // --- Bausteine
  const zufall = (saat) => { let s = (saat * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; };
  const leer = (dauer) => new Float32Array(Math.ceil(dauer * RATE));
  const note = (n) => 440 * pow(2, (n - 69) / 12);
  // Ausklingende Teiltöne: Glocken, Blech, Holz. toene: [[Hz, Stärke, Abklingzeit in s], ...]
  const schlag = (aus, t, toene, laut = 1) => {
    const a = round(t * RATE);
    for (const [f, st, d] of toene) {
      if (f > RATE * 0.45) continue;
      const w = (2 * PI * f) / RATE, k = exp(-1 / (d * RATE)), c = 2 * k * cos(w), q = k * k, n = min(aus.length, a + round(d * 7 * RATE));
      let y1 = 0, y2 = -k * sin(w) / k; // Sinus ohne Knack am Anfang
      for (let i = a; i < n; i++) { const y = c * y1 - q * y2; aus[i] += y1 * st * laut; y2 = y1; y1 = y; }
    }
    return aus;
  };
  // Gleitender Ton: von f nach g in d Sekunden. form macht aus der Phase (0..1) die Welle
  const WELLE = { sinus: (p) => sin(2 * PI * p), weich: (p) => sin(2 * PI * p) + 0.35 * sin(4 * PI * p) + 0.15 * sin(6 * PI * p), rohr: (p) => { let y = 0; for (let n = 1; n < 9; n++) y += sin(2 * PI * p * n) / n; return y * 0.7; } };
  const gleit = (aus, t, d, f, g, laut, { form = 'sinus', an = 0.01, ab = 0.06, zittern = 0, tempo = 6, bogen = 0 } = {}) => {
    const a = round(t * RATE), n = round(d * RATE), welle = WELLE[form]; let p = 0;
    for (let i = 0; i < n && a + i < aus.length; i++) { const s = i / RATE, q = i / n; p += (f * pow(g / f, q) * (1 + bogen * sin(PI * q) + zittern * sin(2 * PI * tempo * s))) / RATE; aus[a + i] += welle(p % 1) * laut * min(1, s / an, (d - s) / ab); }
    return aus;
  };
  // Biquad-Filter, rechnet am Ort. rund: zwei Durchläufe, damit Schleifen ohne Naht laufen
  const filter = (x, art, f, guete = 0.707, rate = RATE, rund = false) => {
    const w = (2 * PI * min(f, rate * 0.45)) / rate, c = cos(w), al = sin(w) / (2 * guete), a0 = 1 + al;
    const [b0, b1, b2] = art === 'tief' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : art === 'hoch' ? [(1 + c) / 2, -1 - c, (1 + c) / 2] : [al, 0, -al];
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let lauf = rund ? 0 : 1; lauf < 2; lauf++) for (let i = 0; i < x.length; i++) {
      const y = (b0 * x[i] + b1 * x1 + b2 * x2 + 2 * c * y1 - (1 - al) * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = y; if (lauf) x[i] = y;
    }
    return x;
  };
  // Rauschstoß mit Filter und Hüllkurve
  const stoss = (aus, t, d, art, f, guete, laut, saat, { an = 0.002, hart = 5 } = {}) => {
    const z = zufall(saat), n = round(d * RATE), x = new Float32Array(n), a = round(t * RATE); for (let i = 0; i < n; i++) x[i] = z() * 2 - 1;
    filter(x, art, f, guete);
    for (let i = 0; i < n && a + i < aus.length; i++) { const s = i / RATE; aus[a + i] += x[i] * laut * min(1, s / an) * exp((-hart * i) / n) * min(1, (n - i) / 200); }
    return aus;
  };
  // Kleiner Nachhall, damit Glöckchen und Fanfaren nicht trocken klingen
  const hall = (x, anteil = 0.2, laenge = 0.72) => {
    const nass = new Float32Array(x.length);
    for (const v of [1423, 1777, 1949, 2237]) { const r = new Float32Array(v); let p = 0, tief = 0; for (let i = 0; i < x.length; i++) { const y = r[p]; tief += (y - tief) * 0.55; r[p] = x[i] + tief * laenge; p = (p + 1) % v; nass[i] += y * 0.25; } }
    for (const v of [331, 113]) { const r = new Float32Array(v); let p = 0; for (let i = 0; i < x.length; i++) { const b = r[p], y = b - nass[i] * 0.6; r[p] = nass[i] + b * 0.6; p = (p + 1) % v; nass[i] = y; } }
    for (let i = 0; i < x.length; i++) x[i] += nass[i] * anteil * 2; return x;
  };
  const spitze = (x, ziel = 0.9) => { let m = 1e-6; for (const v of x) m = max(m, abs(v)); const k = ziel / m; for (let i = 0; i < x.length; i++) x[i] *= k; return x; };
  const blende = (x, s = 0.03) => { const n = min(x.length, round(s * RATE)); for (let i = 0; i < n; i++) x[x.length - 1 - i] *= i / n; return x; };
  // Schleife: Das Ende wird in den Anfang überblendet
  const schleife = (x, s = 0.4) => { const n = round(s * RATE), l = x.length - n, y = x.slice(0, l); for (let i = 0; i < n; i++) { const q = i / n; y[i] = x[i] * Math.sqrt(q) + x[l + i] * Math.sqrt(1 - q); } return y; };
  const rauschen = (d, saat) => { const z = zufall(saat), x = leer(d); for (let i = 0; i < x.length; i++) x[i] = z() * 2 - 1; return x; };
  const mal = (x, f) => { for (let i = 0; i < x.length; i++) x[i] *= f(i / RATE); return x; };
  const dazu = (x, y, k = 1) => { for (let i = 0; i < x.length; i++) x[i] += (y[i] || 0) * k; return x; };

  // Instrumente
  const glocke = (aus, t, n, laut = 1, d = 0.35) => { const f = note(n); return schlag(aus, t, [[f, 1, d], [f * 2.76, 0.28, d * 0.45], [f * 5.4, 0.12, d * 0.2], [f * 2, 0.18, d * 0.7]], laut); };
  const holz = (aus, t, n, laut = 1) => { const f = note(n); return schlag(aus, t, [[f, 1, 0.16], [f * 3.93, 0.3, 0.05], [f * 9.2, 0.1, 0.02]], laut); };
  const blech = (aus, t, d, n, laut = 1) => { const f = note(n); gleit(aus, t, d, f * 0.985, f, laut * 0.5, { form: 'rohr', an: 0.025, ab: 0.09, zittern: 0.003 }); return gleit(aus, t, d, f * 1.004, f * 1.004, laut * 0.3, { form: 'weich', an: 0.03, ab: 0.09 }); };
  const SCHEPPER = [[312, 0.7, 0.09], [487, 0.8, 0.11], [811, 0.7, 0.1], [1253, 0.6, 0.08], [1937, 0.45, 0.07], [2871, 0.35, 0.05], [4210, 0.2, 0.04]];
  const scheppern = (aus, t, laut, hoch = 1) => schlag(aus, t, SCHEPPER.map(([f, a, d]) => [f * hoch, a, d]), laut);

  // --- Kurze Geräusche. Jedes wird beim ersten Bedarf berechnet und danach behalten.
  const EFFEKTE = {
    taler: () => { const x = leer(0.55); glocke(x, 0, 84, 0.7, 0.05); glocke(x, 0.045, 91, 1, 0.13); return hall(x, 0.12); },
    talerGross: () => { const x = leer(1); [79, 84, 88, 91].forEach((n, i) => glocke(x, i * 0.05, n, 0.8, 0.2)); return hall(x, 0.2); },
    kanne: () => { const x = leer(1.1); for (let i = 0; i < 4; i++) gleit(x, i * 0.085, 0.075, 210 + i * 45, 460 + i * 80, 0.9, { an: 0.012, ab: 0.03 }); scheppern(x, 0, 0.18, 0.8); [72, 76, 79].forEach((n, i) => holz(x, 0.34 + i * 0.06, n, 0.7)); return hall(x, 0.15); },
    trick: () => { const x = leer(0.9); stoss(x, 0, 0.25, 'band', 1800, 0.8, 0.35, 3, { an: 0.12, hart: 2 }); [76, 79, 84].forEach((n, i) => { holz(x, 0.05 + i * 0.065, n, 0.8); glocke(x, 0.05 + i * 0.065, n + 12, 0.25, 0.15); }); return hall(x, 0.18); },
    salto: () => { const x = leer(1.5); stoss(x, 0, 0.35, 'band', 1500, 0.7, 0.4, 4, { an: 0.18, hart: 2 }); [72, 76, 79, 84].forEach((n, i) => { holz(x, 0.06 + i * 0.07, n, 0.8); glocke(x, 0.06 + i * 0.07, n + 12, 0.3, 0.2); }); [72, 76, 79].forEach((n) => blech(x, 0.36, 0.42, n, 0.45)); return hall(x, 0.22); },
    etappe: () => { const x = leer(1.4); for (const [t, d, n] of [[0, 0.1, 67], [0.12, 0.1, 72], [0.24, 0.5, 76], [0.24, 0.5, 72], [0.24, 0.5, 79]]) blech(x, t, d, n, 0.7); glocke(x, 0.24, 88, 0.3, 0.3); return hall(x, 0.22); },
    auftrag: () => { const x = leer(1.6); [79, 83, 86, 91, 95].forEach((n, i) => glocke(x, i * 0.075, n, 0.7, 0.35)); return hall(x, 0.28); },
    rekord: () => { const x = leer(2.4); for (const [t, d, n] of [[0, 0.11, 67], [0.13, 0.11, 67], [0.26, 0.11, 67], [0.39, 0.3, 72], [0.39, 0.3, 64], [0.72, 0.16, 71], [0.9, 0.8, 74], [0.9, 0.8, 79], [0.9, 0.8, 71], [0.9, 0.8, 67]]) blech(x, t, d, n, 0.6); [91, 95, 98, 103].forEach((n, i) => glocke(x, 1 + i * 0.08, n, 0.25, 0.4)); return hall(x, 0.25); },
    schluss: () => { const x = leer(1.4); [[0, 72], [0.13, 69], [0.26, 67], [0.42, 60]].forEach(([t, n]) => { holz(x, t, n, 0.9); holz(x, t, n - 12, 0.5); }); return hall(x, 0.2); },
    crash: () => { const x = leer(1.3); schlag(x, 0, [[62, 1.6, 0.12], [97, 1.1, 0.09]]); stoss(x, 0, 0.35, 'tief', 2600, 0.7, 1.3, 7, { hart: 6 }); [0, 0.07, 0.16, 0.31, 0.47].forEach((t, i) => scheppern(x, t, 0.42 / (1 + i * 0.5), 0.75 + i * 0.13)); const z = zufall(9); for (let i = 0; i < 16; i++) schlag(x, 0.03 + z() * 0.5, [[2600 + z() * 5200, 0.16, 0.03 + z() * 0.05]]); return hall(x, 0.12); },
    leer: () => { const x = leer(1.2); const z = zufall(12); [0, 0.13, 0.29, 0.5, 0.78].forEach((t, i) => { schlag(x, t, [[88 - i * 6, 1.2, 0.035], [190 - i * 10, 0.8, 0.03], [420, 0.4, 0.02]], 1 - i * 0.14); stoss(x, t, 0.08, 'band', 700 + z() * 200, 0.8, 0.8 - i * 0.1, 20 + i); }); stoss(x, 0.85, 0.35, 'band', 2400, 0.6, 0.18, 30, { an: 0.05, hart: 4 }); return x; },
    stoss: () => { const x = leer(0.5); schlag(x, 0, [[74, 1.4, 0.07], [128, 1, 0.05], [236, 0.6, 0.035]]); stoss(x, 0, 0.12, 'tief', 900, 0.7, 0.8, 41); stoss(x, 0.02, 0.2, 'band', 3000, 0.6, 0.12, 42); return x; },
    aufprall: () => { const x = leer(0.8); schlag(x, 0, [[58, 1.6, 0.1], [104, 1, 0.07], [212, 0.6, 0.05]]); stoss(x, 0, 0.2, 'tief', 1500, 0.7, 1, 43); scheppern(x, 0.012, 0.28, 0.7); scheppern(x, 0.09, 0.12, 1.1); return x; },
    kratzer: () => { const x = leer(0.35); stoss(x, 0, 0.25, 'band', 2100, 2.2, 1, 51, { hart: 4 }); scheppern(x, 0, 0.3, 1.2); return x; },
    abriss: () => { const x = leer(1.4); stoss(x, 0, 0.18, 'band', 1400, 0.8, 1.2, 52); [0, 0.24, 0.42, 0.55, 0.64, 0.7].forEach((t, i) => scheppern(x, t, 0.6 / (1 + i * 0.6), 1.15 + (i % 3) * 0.12)); return hall(x, 0.1); },
    kauf: () => { const x = leer(1.3); stoss(x, 0, 0.05, 'band', 2600, 1, 0.8, 61); scheppern(x, 0.05, 0.16, 1.5); [0.1, 0.2].forEach((t, i) => schlag(x, t, [[2093 + i * 700, 0.8, 0.28], [4200 + i * 1390, 0.4, 0.2], [6300, 0.15, 0.1]])); const z = zufall(62); for (let i = 0; i < 9; i++) schlag(x, 0.26 + i * 0.035 + z() * 0.02, [[3600 + z() * 2600, 0.16, 0.05]]); return hall(x, 0.15); },
    schraube: () => { const x = leer(0.8); for (let i = 0; i < 6; i++) { stoss(x, i * 0.055, 0.03, 'band', 3200, 1.4, 1, 70 + i); schlag(x, i * 0.055, [[1650, 0.3, 0.012], [2900, 0.25, 0.01]]); } schlag(x, 0.38, [[880, 0.5, 0.14], [2430, 0.35, 0.1], [4700, 0.2, 0.06]]); return hall(x, 0.1); },
    klick: () => { const x = leer(0.12); return schlag(x, 0, [[1180, 0.8, 0.012], [560, 0.7, 0.018], [2900, 0.25, 0.006]]); },
    figur: () => { const x = leer(0.7); holz(x, 0, 76, 0.9); holz(x, 0.08, 83, 0.9); return hall(x, 0.15); },
    knapp: () => { const x = leer(0.5); [0, 0.16].forEach((t) => gleit(x, t, 0.1, 988, 988, 0.7, { form: 'weich', an: 0.004, ab: 0.03 })); return x; },
    anlasser: () => { const x = leer(0.5), z = zufall(81); for (let i = 0; i < 5; i++) { const t = i * 0.085; stoss(x, t, 0.075, 'band', 640 + (i % 2) * 120, 1.6, 1, 82 + i, { an: 0.02, hart: 2 }); gleit(x, t, 0.08, 150, 190 + z() * 15, 0.45, { form: 'rohr', an: 0.02, ab: 0.03 }); } return blende(x); },
    schalten: () => { const x = leer(0.09); stoss(x, 0, 0.05, 'band', 1300, 1.2, 1, 91); return schlag(x, 0, [[340, 0.5, 0.012]]); },
    ablassen: () => { const x = leer(0.3); stoss(x, 0, 0.26, 'band', 3400, 0.8, 1, 95, { an: 0.015, hart: 4 }); return x; },
    knall: () => { const x = leer(0.22); schlag(x, 0, [[118, 1.2, 0.03], [265, 0.9, 0.022]]); stoss(x, 0, 0.1, 'tief', 2300, 0.8, 1.3, 92, { hart: 7 }); return x; },
    // Begrüßungen einzelner Fahrzeuge
    martinshorn: () => { const x = leer(1.35); [440, 587, 440, 587].forEach((f, i) => gleit(x, i * 0.3, 0.29, f, f, 0.8, { form: 'rohr', an: 0.015, ab: 0.03 })); return hall(filter(x, 'tief', 3200), 0.12); },
    eiswagen: () => { const x = leer(2); [84, 88, 91, 88, 86, 89, 96].forEach((n, i) => glocke(x, i * 0.16, n, 0.8, 0.22)); return hall(x, 0.2); },
    horn: () => { const x = leer(0.95); for (const f of [233, 294, 349]) gleit(x, 0, 0.7, f, f, 0.5, { form: 'rohr', an: 0.05, ab: 0.12 }); return hall(filter(x, 'tief', 2400), 0.15); },
    hupe: () => { const x = leer(0.45); for (const t of [0, 0.15]) for (const f of [415, 523]) gleit(x, t, 0.1, f, f, 0.6, { form: 'rohr', an: 0.008, ab: 0.02 }); return filter(x, 'tief', 3500); },

    // Rufe aus der Umgebung
    vogel: () => { const x = leer(1.3); [[0, 3300, 4300], [0.13, 4200, 3500], [0.26, 3300, 4500], [0.5, 4700, 3900], [0.6, 4700, 3900], [0.7, 4700, 3800]].forEach(([t, f, g]) => gleit(x, t, 0.085, f, g, 0.7, { an: 0.015, ab: 0.03 })); return hall(x, 0.3); },
    amsel: () => { const x = leer(1.8); [[0, 0.2, 1900, 2300], [0.24, 0.16, 2600, 2100], [0.44, 0.3, 1750, 1800], [0.8, 0.07, 3900, 5200], [0.89, 0.07, 5000, 3700]].forEach(([t, d, f, g]) => gleit(x, t, d, f, g, 0.6, { an: 0.03, ab: 0.05, zittern: 0.012, tempo: 18 })); return hall(x, 0.35); },
    kuhglocke: () => { const x = leer(1.8); [0, 0.38, 0.9].forEach((t, i) => schlag(x, t, [[562, 1, 0.2], [845, 0.8, 0.16], [1390, 0.4, 0.09], [2280, 0.2, 0.05]], [1, 0.6, 0.8][i])); return hall(x, 0.3); },
    moewe: () => { const x = leer(1.7); [0, 0.38, 0.7, 0.98].forEach((t, i) => gleit(x, t, 0.3 - i * 0.04, 1350, 900, 0.6, { form: 'rohr', an: 0.03, ab: 0.1, bogen: 0.35, zittern: 0.02, tempo: 32 })); return hall(filter(x, 'band', 1900, 0.6), 0.3); },
    frosch: () => { const x = leer(0.9); [0, 0.3].forEach((t) => { for (let i = 0; i < 9; i++) schlag(x, t + i * 0.021, [[430 + i * 9, 0.8, 0.008], [1150, 0.35, 0.005]], sin((PI * (i + 1)) / 10)); }); return hall(x, 0.2); },
    eule: () => { const x = leer(2.1); [[0, 0.32], [0.55, 0.14], [0.74, 0.14], [0.95, 0.6]].forEach(([t, d]) => gleit(x, t, d, 400, 365, 0.8, { an: 0.06, ab: 0.1, bogen: 0.05, zittern: 0.012, tempo: 7 })); return hall(x, 0.45); },
    grille: () => { const x = leer(0.9); for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) gleit(x, k * 0.24 + i * 0.026, 0.018, 4600, 4500, 0.6, { an: 0.005, ab: 0.008 }); return x; },
    hammer: () => { const x = leer(1.5); [0, 0.32, 0.64].forEach((t) => schlag(x, t, [[1510, 0.8, 0.07], [2730, 0.5, 0.05], [3890, 0.3, 0.03], [420, 0.4, 0.02]])); return hall(x, 0.35); },
    blechfern: () => { const x = leer(1.4); scheppern(x, 0, 0.8, 0.6); scheppern(x, 0.3, 0.35, 0.7); return hall(filter(x, 'tief', 1700), 0.4); },
    affe: () => { const x = leer(1.6); for (let i = 0; i < 6; i++) gleit(x, i * 0.2, 0.13, 520 + i * 45, 760 + i * 70, 0.35 + i * 0.08, { form: 'weich', an: 0.03, ab: 0.05 }); return hall(x, 0.4); },
    spieluhr: () => { const x = leer(2.6); [84, 91, 88, 91, 86, 93, 91].forEach((n, i) => glocke(x, i * 0.24, n, 0.7, 0.3)); return hall(x, 0.35); },
    geist: () => { const x = leer(2.4); gleit(x, 0, 2, 420, 330, 0.6, { form: 'weich', an: 0.5, ab: 0.8, bogen: 0.55, zittern: 0.025, tempo: 5.5 }); return hall(x, 0.6); },
    blasen: () => { const x = leer(1.2), z = zufall(101); for (let i = 0; i < 9; i++) { const f = 380 + z() * 700; gleit(x, z() * 0.9, 0.05 + z() * 0.05, f, f * 1.9, 0.5, { an: 0.012, ab: 0.02 }); } return hall(x, 0.25); },
    tempel: () => schlag(leer(4), 0, [[196, 1, 1], [392.8, 0.7, 0.7], [531, 0.5, 0.5], [788, 0.35, 0.35], [1184, 0.2, 0.2]]),
    tasse: () => { const x = leer(1.2); [[0, 1], [0.09, 0.4]].forEach(([t, l]) => schlag(x, t, [[2350, 0.8, 0.12], [3980, 0.5, 0.08], [6120, 0.3, 0.05], [1240, 0.2, 0.05]], l)); return hall(x, 0.2); },
    eisriss: () => { const x = leer(1.6); [0, 0.05, 0.19].forEach((t, i) => { gleit(x, t, 0.22, 2300 - i * 500, 260, 0.6 - i * 0.12, { an: 0.002, ab: 0.15 }); stoss(x, t, 0.05, 'band', 2600, 0.8, 0.5, 110 + i); }); return hall(x, 0.6); },
    grollen: () => { const x = rauschen(2.6, 121); filter(filter(x, 'tief', 170), 'hoch', 45); mal(x, (t) => min(1, t / 0.4) * exp(-1.6 * t) * (1 + 0.5 * sin(t * 23) * sin(t * 9))); return x; },
    funk: () => { const x = leer(0.9); stoss(x, 0, 0.7, 'band', 1900, 1.2, 0.2, 131, { hart: 1 }); [1240, 1660, 1240].forEach((f, i) => gleit(x, 0.12 + i * 0.12, 0.08, f, f, 0.5)); return filter(x, 'band', 1700, 0.8); },
    stern: () => { const x = leer(2.6); [88, 95, 100, 107, 103].forEach((n, i) => glocke(x, i * 0.11, n, 0.5, 0.5)); return hall(x, 0.6); },
    hupeFern: () => { const x = leer(1.1); for (const f of [349, 440]) gleit(x, 0, 0.32, f, f, 0.5, { form: 'rohr', an: 0.02, ab: 0.06 }); return hall(filter(x, 'tief', 1100), 0.6); },
    adler: () => { const x = leer(2); gleit(x, 0, 0.75, 3000, 1900, 0.6, { form: 'weich', an: 0.05, ab: 0.35, bogen: 0.12, zittern: 0.02, tempo: 24 }); return hall(x, 0.6); },
    trommel: () => { const x = leer(1.8); [[0, 1], [0.22, 0.5], [0.44, 0.8], [0.55, 0.5], [0.77, 0.9]].forEach(([t, l], i) => schlag(x, t, [[i % 2 ? 196 : 147, 1, 0.11], [i % 2 ? 311 : 233, 0.4, 0.06]], l)); return hall(x, 0.35); },
    knistern: () => { const x = leer(1), z = zufall(141); for (let i = 0; i < 14; i++) stoss(x, z() * 0.9, 0.02, 'band', 1500 + z() * 3000, 1, 0.3 + z() * 0.7, 142 + i); return x; },
  };

  // --- Schleifen: Rollen, Rutschen, Fahrtwind, Hintergrund
  const windig = (saat, tief, hoch, tempo) => { const a = filter(rauschen(6.4, saat), 'band', tief, 0.9), b = filter(rauschen(6.4, saat + 1), 'band', hoch, 1.6); for (let i = 0; i < a.length; i++) { const t = i / RATE, q = 0.5 + 0.5 * sin((2 * PI * t * tempo) / 6); a[i] = a[i] * (0.7 + 0.3 * q) + b[i] * q * q * 0.8; } return a; };
  const SCHLEIFEN = {
    rollen: () => { const x = filter(rauschen(2.4, 201), 'tief', 520), z = zufall(202); for (let i = 0; i < 70; i++) stoss(x, z() * 2.3, 0.03, 'band', 500 + z() * 900, 1.2, 0.35 * z(), 203 + i); return x; }, // Erde, Fels
    weich: () => filter(filter(rauschen(2.4, 211), 'tief', 1500), 'hoch', 180), // Gras, Sand, Schnee
    glatt: () => { const x = filter(rauschen(2.4, 221), 'band', 780, 0.6); return dazu(x, filter(rauschen(2.4, 222), 'tief', 260), 0.8); }, // Straße, Holz
    rutschen: () => { const x = filter(rauschen(2.2, 231), 'band', 2300, 0.55), z = zufall(232); for (let i = 0; i < 120; i++) stoss(x, z() * 2.1, 0.012, 'band', 2200 + z() * 3000, 1.5, 0.8 * z(), 233 + i); return x; }, // Kies spritzt
    quietschen: () => { const x = leer(2.2), z = zufall(241); let p = 0, q = 0, f = 0; for (let i = 0; i < x.length; i++) { f += (z() - 0.5 - f) * 0.004; p += (1080 * (1 + f * 0.8)) / RATE; q += (1410 * (1 + f * 0.6)) / RATE; x[i] = tanh(2 * sin(2 * PI * p)) * 0.5 + tanh(2 * sin(2 * PI * q)) * 0.35; } return dazu(filter(x, 'tief', 3800), filter(rauschen(2.2, 242), 'band', 1500, 0.8), 0.6); },
    fahrtwind: () => filter(rauschen(3, 251), 'band', 620, 0.5),
    kette: () => { const x = leer(1.6); for (let i = 0; i < 12; i++) { const t = i * 0.1, l = i % 2 ? 0.7 : 1; schlag(x, t, [[430, 0.8, 0.02], [910, 0.7, 0.025], [1720, 0.5, 0.02], [2960, 0.3, 0.012]], l); stoss(x, t, 0.05, 'band', 1200, 0.8, 0.5 * l, 260 + i); } return x.slice(0, round(1.2 * RATE)); },
    wind: () => windig(301, 330, 720, 1),
    sturm: () => windig(311, 260, 940, 2),
    meer: () => { const x = filter(rauschen(8.4, 321), 'tief', 900), y = filter(rauschen(8.4, 322), 'hoch', 1800); for (let i = 0; i < x.length; i++) { const p = ((i / RATE) % 4) / 4, w = p < 0.35 ? p / 0.35 : pow(1 - (p - 0.35) / 0.65, 1.6); x[i] = x[i] * (0.35 + 0.65 * w) + y[i] * w * w * 0.25; } return x; },
    nacht: () => { const x = windig(331, 240, 480, 1), t = leer(6.4); const z = zufall(333); for (let k = 0; k < 9; k++) { const t0 = 0.45 + k * 0.6 + z() * 0.3, f = k % 3 ? 4300 : 3850, l = 0.05 + 0.1 * z(); for (let i = 0; i < 4 + (k % 2) * 2; i++) gleit(t, t0 + i * 0.03, 0.02, f, f * 0.99, l, { an: 0.005, ab: 0.009 }); } return dazu(mal(x, () => 0.6), t, 0.6); },
    stadt: () => { const x = filter(rauschen(6.4, 341), 'tief', 300), y = filter(rauschen(6.4, 342), 'band', 800, 0.7); for (let i = 0; i < x.length; i++) { const p = ((i / RATE) % 3) / 3; x[i] += y[i] * pow(sin(PI * p), 4) * 0.5; } return x; },
    unterwasser: () => { const x = filter(rauschen(6.4, 351), 'tief', 260); return mal(x, (t) => 0.8 + 0.2 * sin((2 * PI * t) / 3)); },
    glut: () => { const x = filter(filter(rauschen(6.4, 361), 'tief', 210), 'hoch', 50), z = zufall(362); for (let i = 0; i < 60; i++) stoss(x, z() * 6.2, 0.02, 'band', 1400 + z() * 2600, 1, 0.4 * z(), 363 + i); return x; },
    weltall: () => { const x = leer(8); for (const [n, l, v] of [[45, 0.5, 1], [52, 0.4, 2], [57, 0.35, 1], [64, 0.2, 3], [68, 0.12, 2]]) { const f = round(note(n) * 8) / 8, p2 = l; for (let i = 0; i < x.length; i++) { const t = i / RATE; x[i] += p2 * sin(2 * PI * f * t) * (0.6 + 0.4 * sin((2 * PI * v * t) / 8)); } } return x; },
  };
  const LAENGE_BLENDE = { kette: 0, weltall: 0 };

  // --- Motoren. Ein Arbeitsspiel hat 720 Grad, zuendung sagt, wann welcher Zylinder zündet [Grad, Stärke].
  // Aus Druckstößen, Auspuffrohr und Schalldämpfer entstehen Schleifen für drei Drehzahlen, die ton.js überblendet.
  // upm: Leerlauf und Höchstdrehzahl. rohr: Laufzeit im Auspuff in ms. rau: Rauschanteil. nageln: Dieselschlag. hart: Verzerrung.
  const gleich = (n, streu = 0.06, saat = n) => { const z = zufall(saat * 77 + 5); return Array.from({ length: n }, (_, i) => [(720 / n) * i, 1 - streu + 2 * streu * z()]); };
  const V8 = [[0, 1], [90, 0.72], [180, 0.95], [262, 0.7], [360, 0.78], [450, 1], [532, 0.74], [630, 0.9]];
  const MOTOREN = {
    dreier: { upm: [950, 6000], zuendung: gleich(3, 0.12), rohr: 2.3, puls: 1.5, rau: 0.25, klang: [[240, 1], [620, 0.7], [1500, 0.3]], hart: 1.3 },
    vierer: { upm: [850, 6300], zuendung: gleich(4, 0.1), rohr: 2.7, puls: 1.3, rau: 0.22, klang: [[210, 1], [540, 0.8], [1350, 0.35]], hart: 1.4 },
    oldie: { upm: [480, 3200], zuendung: gleich(4, 0.2, 3), rohr: 3.9, puls: 2.4, rau: 0.35, klang: [[170, 1], [450, 0.9], [1100, 0.4]], hart: 1.4 },
    boxer: { upm: [850, 6500], zuendung: [[0, 1], [165, 0.65], [360, 0.95], [525, 0.6]], rohr: 3, puls: 1.4, rau: 0.3, klang: [[190, 1], [480, 0.9], [1200, 0.4]], hart: 1.8, turbo: 0.6, knallt: 0.5 },
    renner: { upm: [1000, 7600], zuendung: gleich(6, 0.05), rohr: 2.1, puls: 0.9, rau: 0.2, klang: [[260, 0.9], [720, 1], [1900, 0.5]], hart: 1.8, knallt: 0.5 },
    drift: { upm: [1050, 8000], zuendung: gleich(6, 0.08, 9), rohr: 2.4, puls: 0.9, rau: 0.3, klang: [[230, 1], [650, 1], [1700, 0.6]], hart: 2.3, turbo: 1, knallt: 1 },
    v8: { upm: [650, 5600], zuendung: V8, rohr: 3.6, puls: 1.7, rau: 0.24, klang: [[140, 1.1], [330, 1], [880, 0.5]], hart: 2, knallt: 0.7 },
    monster: { upm: [700, 5400], zuendung: V8, rohr: 4.4, puls: 2, rau: 0.36, klang: [[115, 1.2], [290, 1], [760, 0.6]], hart: 2.6, knallt: 0.8 },
    v12: { upm: [900, 8600], zuendung: gleich(12, 0.05), rohr: 1.8, puls: 0.65, rau: 0.15, klang: [[280, 0.8], [840, 1], [2300, 0.6]], hart: 1.8, knallt: 0.8 },
    formel: { upm: [2600, 13500], zuendung: gleich(10, 0.05), rohr: 1.3, puls: 0.42, rau: 0.18, klang: [[420, 0.7], [1150, 1], [2900, 0.7]], hart: 2.2, knallt: 1 },
    diesel: { upm: [750, 3600], zuendung: gleich(4, 0.08), rohr: 3.4, puls: 2, rau: 0.32, nageln: 0.45, klang: [[170, 1], [430, 0.8], [1250, 0.4]], hart: 1.4 },
    laster: { upm: [560, 2300], zuendung: gleich(6, 0.09), rohr: 4.8, puls: 2.6, rau: 0.36, nageln: 0.4, klang: [[115, 1.1], [300, 1], [950, 0.4]], hart: 1.6, turbo: 0.8 },
    baumaschine: { upm: [600, 2100], zuendung: gleich(4, 0.12), rohr: 5, puls: 3, rau: 0.45, nageln: 0.6, klang: [[125, 1.1], [320, 1], [1050, 0.5]], hart: 2 },
    traktor: { upm: [420, 1900], zuendung: gleich(2, 0.18), rohr: 5.6, puls: 4, rau: 0.4, nageln: 0.45, klang: [[130, 1.1], [350, 1], [900, 0.4]], hart: 1.8 },
    maeher: { upm: [1200, 3600], zuendung: [[0, 1]], rohr: 2.6, puls: 2.2, rau: 0.45, klang: [[230, 1], [610, 0.8], [1700, 0.5]], hart: 1.7 },
    enduro: { upm: [1400, 8200], zuendung: [[0, 1]], rohr: 2.2, puls: 1.5, rau: 0.35, klang: [[250, 1], [680, 1], [1800, 0.5]], hart: 2.2, knallt: 0.5 },
    chopper: { upm: [680, 4300], zuendung: [[0, 1], [315, 0.88]], rohr: 4, puls: 2.6, rau: 0.34, klang: [[130, 1.1], [330, 1], [900, 0.5]], hart: 2.2, knallt: 0.6 },
    zweitakt: { upm: [1500, 7400], zuendung: [[0, 1], [360, 0.86]], rohr: 1.6, puls: 1.1, rau: 0.4, klang: [[380, 0.8], [980, 1], [2500, 0.5]], hart: 1.6 },
    kart: { upm: [2200, 12500], zuendung: [[0, 1], [360, 0.95]], rohr: 1.2, puls: 0.7, rau: 0.35, klang: [[460, 0.7], [1200, 1], [2900, 0.6]], hart: 2.2 },
    saege: { upm: [2700, 11500], zuendung: [[0, 1], [360, 0.8]], rohr: 1.1, puls: 0.8, rau: 0.6, klang: [[520, 0.7], [1350, 1], [3200, 0.8]], hart: 2.8 },
    strom: { art: 'strom', upm: [500, 9000], klang: [[1, 0.5], [2, 0.25], [6, 0.35], [12, 0.12]] },
    schwerstrom: { art: 'strom', upm: [400, 4200], klang: [[1, 0.6], [2, 0.4], [4, 0.35], [9, 0.16]] },
    rakete: { art: 'rakete', upm: [3000, 7000] },
  };
  const FAEHRT_MIT = {
    klein: 'dreier', knirps: 'dreier', kombi: 'vierer', taxi: 'diesel', cabrio: 'vierer', oldtimer: 'oldie', polizei: 'renner', wanne: 'renner', rallye: 'boxer', buggy: 'boxer', coupe: 'renner', sport: 'v12', hyper: 'v12', drift: 'drift', muscle: 'v8', hotrod: 'v8', stretch: 'v8', formel: 'formel',
    transporter: 'diesel', camper: 'boxer', eis: 'diesel', pickup: 'v8', gelaende: 'diesel', foodtruck: 'diesel', wohnmobil: 'diesel', tatue: 'diesel',
    moped: 'zweitakt', enduro: 'enduro', chopper: 'chopper', quad: 'enduro', schneemobil: 'zweitakt', kart: 'kart', saege: 'saege', rasen: 'maeher',
    traktor: 'traktor', bagger: 'baumaschine', raupe: 'baumaschine', panzer: 'baumaschine', bohrer: 'baumaschine', halbkette: 'laster', piste: 'laster', raupenkaefer: 'boxer', monster: 'monster',
    golf: 'strom', elektro: 'strom', mond: 'schwerstrom', stapler: 'schwerstrom', sofa: 'rakete',
  };
  const motorVon = (fz) => FAEHRT_MIT[fz.id] || (fz.klasse === 'laster' ? 'laster' : fz.klasse === 'ketten' ? 'baumaschine' : 'vierer');

  const SPIELE = 12; // Arbeitsspiele je Schleife
  const motorSchleife = (p, upm) => {
    const R = MOTOR_RATE, T = 120 / upm, n = round(SPIELE * T * R), x = new Float32Array(n), z = zufall(17), takt = n / SPIELE;
    if (p.art === 'strom') { for (const [k, a] of p.klang) { const w = (2 * PI * k * SPIELE) / n; for (let i = 0; i < n; i++) x[i] += a * sin(w * i + k); } }
    else if (p.art === 'rakete') { for (let i = 0; i < n; i++) x[i] = z() * 2 - 1; const y = x.slice(); filter(x, 'tief', 420, 0.8, R, true); filter(y, 'band', 1500, 0.8, R, true); for (let i = 0; i < n; i++) x[i] = x[i] * (1 + 0.25 * sin((2 * PI * i * SPIELE) / n)) + y[i] * 0.35; }
    else {
      const w = (p.puls / 1000) * R * min(1, pow(1500 / upm, 0.25)), lang = round(w * 7);
      for (let s = 0; s < SPIELE; s++) for (const [grad, st] of p.zuendung) {
        const a = (s + grad / 720 + (z() - 0.5) * 0.004) * takt, laut = st * (0.93 + 0.14 * z()), i0 = Math.ceil(a);
        for (let i = 0; i < lang; i++) { const q = (i0 + i - a) / w, h = q * exp(1 - q) - 0.32 * q * q * 0.5 * exp(1 - q * 0.7); x[(i0 + i) % n] += laut * h * (1 + p.rau * (z() * 2 - 1) * 1.6); }
        if (p.nageln) { const f = 2300 + 500 * z(); for (let i = 0; i < R * 0.006; i++) x[(i0 + i) % n] += p.nageln * laut * sin((2 * PI * f * i) / R) * exp(-i / (R * 0.0011)); }
      }
      // Auspuffrohr: Welle läuft hin und her, am offenen Ende mit umgekehrtem Vorzeichen
      const D = max(2, round((p.rohr / 1000) * R)), rohr = new Float32Array(D); let q = 0, tief = 0;
      const y = new Float32Array(n); for (let lauf = 0; lauf < 2; lauf++) for (let i = 0; i < n; i++) { tief += (rohr[q] - tief) * 0.5; y[i] = rohr[q] = x[i] - tief * 0.55; q = (q + 1) % D; }
      const teile = p.klang.map(([f, a]) => [filter(y.slice(), 'band', f, 1.3, R, true), a]);
      for (let i = 0; i < n; i++) { let s = y[i] * 0.4; for (const [t, a] of teile) s += t[i] * a * 1.5; x[i] = s; }
    }
    filter(x, 'hoch', 55, 0.707, R, true);
    let e = 0; for (const v of x) e += v * v; const k = 1 / Math.sqrt(e / n + 1e-9), hart = p.hart || 1;
    for (let i = 0; i < n; i++) x[i] = tanh(x[i] * k * 0.45 * hart);
    filter(x, 'tief', 7000, 0.707, R, true); // nimmt der Verzerrung die Schärfe
    e = 0; for (const v of x) e += v * v; const g = 0.25 / Math.sqrt(e / n + 1e-9); for (let i = 0; i < n; i++) x[i] = max(-1, min(1, x[i] * g));
    return x;
  };
  const motor = (name) => { const p = MOTOREN[name], [a, b] = p.upm, stufen = [a, Math.sqrt(a * b), b]; return { ...p, stufen, daten: stufen.map((u) => motorSchleife(p, u)) }; };

  // --- Je Strecke: Untergrund, Hintergrundschleife mit Lautstärke, Rufe und mittlerer Abstand in Sekunden
  const STRECKEN = {
    alm: ['weich', 'wind', 0.5, ['vogel', 'kuhglocke', 'amsel'], 4], watt: ['weich', 'meer', 0.9, ['moewe'], 7], halde: ['rollen', 'nacht', 0.7, ['blechfern', 'hammer'], 7], moor: ['glatt', 'nacht', 1, ['frosch', 'eule', 'frosch'], 4.5],
    firn: ['weich', 'sturm', 0.8, ['adler', 'eisriss'], 11], wolke: ['weich', 'wind', 0.6, ['stern'], 8], wueste: ['weich', 'sturm', 0.7, ['adler'], 11], herbst: ['weich', 'wind', 0.8, ['amsel', 'vogel'], 5],
    baustelle: ['rollen', 'stadt', 0.7, ['hammer', 'blechfern'], 5], savanne: ['rollen', 'wind', 0.5, ['grille', 'trommel', 'adler'], 5], weinberg: ['rollen', 'wind', 0.5, ['amsel', 'grille', 'vogel'], 4], schrott: ['rollen', 'wind', 0.6, ['blechfern', 'hammer'], 6],
    dschungel: ['weich', 'nacht', 0.9, ['affe', 'vogel', 'frosch'], 4], stadt: ['glatt', 'stadt', 1, ['hupeFern'], 7], zimmer: ['glatt', null, 0, ['spieluhr'], 9], canyon: ['rollen', 'wind', 0.8, ['adler', 'grollen'], 10],
    geister: ['weich', 'sturm', 0.7, ['geist', 'eule'], 6], zucker: ['weich', 'wind', 0.25, ['spieluhr', 'stern'], 8], korallen: ['weich', 'unterwasser', 1, ['blasen'], 3], reis: ['weich', 'nacht', 0.6, ['tempel', 'frosch', 'vogel'], 7],
    fruehstueck: ['glatt', null, 0, ['tasse'], 6], polar: ['glatt', 'sturm', 0.9, ['eisriss'], 9], vulkan: ['rollen', 'glut', 1.1, ['grollen', 'knistern'], 5], mars: ['rollen', 'sturm', 0.7, ['funk'], 12],
    mond: ['rollen', 'weltall', 0.35, ['funk'], 10], kosmos: ['glatt', 'weltall', 0.6, ['stern'], 7],
  };
  const GRUSS = { polizei: 'martinshorn', feuerwehr: 'martinshorn', tatue: 'martinshorn', eis: 'eiswagen', zug: 'horn', schulbus: 'hupe', taxi: 'hupe' };

  KK.Klang = { RATE, MOTOR_RATE, MOTOREN, EFFEKTE, SCHLEIFEN, STRECKEN, GRUSS, FAEHRT_MIT, motorVon, motor,
    effekt: (name) => blende(spitze(EFFEKTE[name]())),
    // Schleifen haben alle dieselbe mittlere Lautstärke
    schleife: (name) => { const s = LAENGE_BLENDE[name] ?? 0.4, x = SCHLEIFEN[name](), y = s ? schleife(x, s) : x; let e = 0; for (const v of y) e += v * v; const k = 0.16 / Math.sqrt(e / y.length); for (let i = 0; i < y.length; i++) y[i] = max(-1, min(1, y[i] * k)); return y; } };
})();
