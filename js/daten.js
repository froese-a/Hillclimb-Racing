// Spieldaten: Fahrzeuge, Strecken, Tuning, Aufträge. Alles, was man fürs Balancing dreht, steht hier.
(() => {
  const KK = (globalThis.KK ||= {});

  // Einheiten: Meter, Sekunden, Masse relativ zum Kleinwagen (= 1).
  // kraft = maximale Beschleunigung, vmax = Endtempo in m/s, tank = Sekunden, luft = Drehkraft in der Luft.
  // raeder: x/y der Nabe bei ausgefederter Achse, r Radius, a Antriebsanteil.
  // huelle: Punkte der Karosserie, die am Boden anstoßen. kopf: Prüfkreis am Dach [x, y, Radius], Bodenberührung beendet die Fahrt.
  KK.FAHRZEUGE = [
    { id: 'klein', name: 'Pico', typ: 'Kleinwagen', info: 'Klein, wendig und sehr gutmütig.', preis: 0, tuning: 1,
      masse: 1, traegheit: 0.66, kraft: 4.9, vmax: 14, tank: 17, grip: 1.05, luft: 3.6, federweg: 0.26,
      raeder: [{ x: -0.95, y: -0.42, r: 0.34, a: 0.6 }, { x: 0.98, y: -0.42, r: 0.34, a: 0.4 }],
      huelle: [[-1.36, -0.24], [1.45, -0.24], [1.4, 0.3], [-1.35, 0.5]], kopf: [-0.4, 0.86, 0.22] },
    { id: 'kombi', name: 'Lademeister', typ: 'Familienkombi', info: 'Langer Radstand, viel Platz und schnell auf der Geraden.', preis: 3200, tuning: 1.4,
      masse: 1.15, traegheit: 0.95, kraft: 5.6, vmax: 18, tank: 18, grip: 1.1, luft: 4, federweg: 0.26,
      raeder: [{ x: -1.12, y: -0.42, r: 0.35, a: 0.6 }, { x: 1.14, y: -0.42, r: 0.35, a: 0.4 }],
      huelle: [[-1.62, -0.22], [1.68, -0.22], [1.6, 0.26], [-1.6, 0.4]], kopf: [-0.4, 0.8, 0.22] },
    { id: 'transporter', name: 'Paketprofi', typ: 'Transporter', info: 'Schwer und hoch gebaut, dafür mit großem Tank und viel Halt.', preis: 7800, tuning: 2,
      masse: 1.7, traegheit: 1.3, kraft: 6.5, vmax: 15, tank: 23, grip: 1.35, luft: 3.4, federweg: 0.24,
      raeder: [{ x: -1.08, y: -0.44, r: 0.37, a: 0.6 }, { x: 1.14, y: -0.44, r: 0.37, a: 0.4 }],
      huelle: [[-1.6, -0.22], [1.66, -0.22], [1.58, 0.26], [-1.62, 0.8]], kopf: [-0.3, 1.18, 0.22] },
    { id: 'pickup', name: 'Brocken', typ: 'Pick-up', info: 'Kräftiger Motor, dicke Reifen und eine volle Ladefläche.', preis: 15500, tuning: 2.9,
      masse: 1.5, traegheit: 1.3, kraft: 6.8, vmax: 21, tank: 19, grip: 1.3, luft: 4, federweg: 0.32,
      raeder: [{ x: -1.16, y: -0.48, r: 0.43, a: 0.6 }, { x: 1.16, y: -0.48, r: 0.43, a: 0.4 }],
      huelle: [[-1.7, -0.14], [1.7, -0.14], [1.6, 0.42], [-1.7, 0.42]], kopf: [-0.15, 0.96, 0.22] },
    { id: 'gelaende', name: 'Steinbock', typ: 'Geländewagen', info: 'Langer Federweg und Allrad. Klettert fast überall hoch.', preis: 28500, tuning: 4,
      masse: 1.6, traegheit: 1.25, kraft: 7.5, vmax: 19, tank: 23, grip: 1.45, luft: 4.2, federweg: 0.4,
      raeder: [{ x: -0.98, y: -0.56, r: 0.47, a: 0.5 }, { x: 1, y: -0.56, r: 0.47, a: 0.5 }],
      huelle: [[-1.4, -0.12], [1.44, -0.12], [1.38, 0.46], [-1.42, 0.7]], kopf: [-0.5, 1.04, 0.22] },
    { id: 'sport', name: 'Zitronenblitz', typ: 'Sportwagen', info: 'Flach, laut und irre schnell. Nur mit Gefühl am Gas.', preis: 52000, tuning: 5.5,
      masse: 1.2, traegheit: 1.05, kraft: 8.6, vmax: 28, tank: 18, grip: 1.45, luft: 5, federweg: 0.25,
      raeder: [{ x: -1.14, y: -0.4, r: 0.36, a: 0.65 }, { x: 1.18, y: -0.4, r: 0.36, a: 0.35 }],
      huelle: [[-1.64, -0.24], [1.76, -0.24], [1.6, 0.08], [-1.6, 0.4]], kopf: [-0.25, 0.6, 0.22] },
  ];

  // Figuren sind kostenlos und ändern nur Aussehen und Sprüche
  KK.FIGUREN = [
    { id: 'rico', name: 'Rico', info: 'Frech, laut und nie ohne Kaugummi', sprueche: { sprit: 'Tank leer? Ich war’s nicht.', kopf: 'War genau so geplant!', liegt: 'Ich parke nur kreativ.', pause: 'Beeil dich, mir ist langweilig.', rekord: 'Zu leicht. Hast du was Schwereres?' } },
    { id: 'gerda', name: 'Gerda', info: '78 und schneller als ihr Neffe', sprueche: { sprit: 'Tanken? Das macht sonst mein Neffe.', kopf: 'Die Frisur sitzt noch. Weiter!', liegt: 'Hier parke ich jetzt.', pause: 'Kurz die Brille putzen.', rekord: 'Und das mit 78!' } },
    { id: 'luna', name: 'Luna', info: 'Fährt nur, wenn der Beat stimmt', sprueche: { sprit: 'Musik läuft, Motor nicht.', kopf: 'Das war mein bester Drop.', liegt: 'Okay, Pause im Song.', pause: 'Ich such kurz ein neues Lied.', rekord: 'Lauter! Und nochmal!' } },
    { id: 'kalle', name: 'Kalle', info: 'Fischer mit Bart und Bodenhaftung', sprueche: { sprit: 'Flaute im Tank.', kopf: 'Mann über Bord!', liegt: 'Auf Grund gelaufen.', pause: 'Erstmal ’n Fischbrötchen.', rekord: 'Dicker Fang, mien Jung!' } },
    { id: 'zwirbel', name: 'Prof. Zwirbel', info: 'Testet die Schwerkraft persönlich', sprueche: { sprit: 'Energie gleich null. Faszinierend.', kopf: 'Schwerkraft bestätigt.', liegt: 'Reibung ist auch nur eine Theorie.', pause: 'Ich notiere das kurz.', rekord: 'Das widerspricht meinen Formeln!' } },
  ];

  KK.TEILE = [
    // nur für Fahrzeuge mit dem Feld spoiler, siehe KK.teileFuer
    { id: 'spoiler', name: 'Spoiler', info: 'Halt bei Tempo', basis: 280 },
    { id: 'motor', name: 'Motor', info: 'Kraft und Endtempo', basis: 380 },
    { id: 'reifen', name: 'Reifen', info: 'Mehr Halt am Hang', basis: 300 },
    { id: 'druck', name: 'Anpressdruck', info: 'Klebt am Boden', basis: 280 },
    { id: 'federung', name: 'Federung', info: 'Weichere Landungen', basis: 260 },
    { id: 'tank', name: 'Tank', info: 'Reicht weiter', basis: 340 },
    { id: 'kreisel', name: 'Kreisel', info: 'Flinker in der Luft', basis: 220 },
  ];
  KK.MAX_STUFE = 8;
  KK.teileFuer = (fz) => KK.TEILE.filter((t) => t.id !== 'spoiler' || fz.spoiler);
  KK.teilPreis = (fz, teil, stufe) => Math.round((teil.basis * fz.tuning * Math.pow(1.48, stufe)) / 10) * 10;

  // Maße des Spoilers je Tuningstufe (y nach unten): Blattmitte X/Y, Länge b, Anzahl der Blätter. SPOILER_HALT: so viele Landungen hält er aus.
  KK.SPOILER_HALT = 10;
  KK.WHEELIE = [12, 0.7]; // Drehschub ohne Spoiler in rad/s² und Winkel, ab dem er aufhört
  KK.spoilerMass = ([x, y, , grund = 0.17], n) => ({ X: x - 0.08 - 0.012 * n, Y: y - grund - 0.034 * n, b: 0.5 + 0.045 * n, blaetter: 1 + (n >= 4) + (n >= 6) });

  // Fertige Fahrwerte aus Fahrzeug + Tuningstufen
  KK.werte = (fz, s = {}) => {
    const l = (k) => s[k] || 0;
    return {
      kraft: fz.kraft * (1 + 0.11 * l('motor')), vmax: fz.vmax * (1 + 0.05 * l('motor')),
      grip: fz.grip * (1 + 0.07 * l('reifen')), federweg: fz.federweg * (1 + 0.06 * l('federung')),
      daempfung: 0.34 + 0.035 * l('federung'), tank: fz.tank * (1 + 0.1 * l('tank')),
      luft: fz.luft * (1 + 0.12 * l('kreisel')),
      druck: 0.07 * l('druck'), // Anpressdruck in g, bei jedem Tempo
      abtrieb: fz.spoiler ? 0.075 * l('spoiler') : 0, // Anpressdruck in g bei 20 m/s
    };
  };

  // Weiches Zufallsrauschen, für jede Strecke mit festem Startwert, damit die Strecke immer gleich ist
  const hash = (n) => { let t = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); t ^= t >>> 13; t = Math.imul(t, 0xc2b2ae35); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
  const rausch = (x, saat) => { const i = Math.floor(x), f = x - i, u = f * f * f * (f * (f * 6 - 15) + 10); const a = hash(i + saat * 7919), b = hash(i + 1 + saat * 7919); return (a + (b - a) * u) * 2 - 1; };
  const rampe = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  Object.assign(KK, { hash, rausch, rampe });

  // hoehe(x): Geländehöhe in Metern. schwer(x) wächst mit der Strecke.
  const schwer = (x, l) => rampe(x, 8, 45) * (0.85 + 0.8 * Math.min(4, x / l));
  KK.STRECKEN = [
    { id: 'alm', name: 'Glockenalm', info: 'Sanfte Wiesen, neugierige Kühe', preis: 0, g: 9.8, grip: 1, zaeh: 0, wert: 1,
      hoehe: (x) => schwer(x, 900) * (8 * rausch(x / 34, 1) + 2.1 * rausch(x / 12, 2)) },
    { id: 'watt', name: 'Wattkante', info: 'Dünen, Schlick und Gegenwind', preis: 3800, g: 9.8, grip: 0.82, zaeh: 0.35, wert: 1.35,
      hoehe: (x) => { const p = x / 31 + 0.35 * rausch(x / 70, 3), i = Math.floor(p), f = p - i;
        const duene = f < 0.68 ? rampe(f, 0, 0.68) : 1 - rampe(f, 0.68, 1);
        return schwer(x, 800) * ((2.4 + 3.4 * hash(i + 77)) * duene + 0.5 * rausch(x / 7, 4)); } },
    { id: 'halde', name: 'Halde Sieben', info: 'Nachtschicht zwischen Förderturm und Schlacke', preis: 9000, g: 9.8, grip: 0.95, zaeh: 0.1, wert: 1.75,
      hoehe: (x) => { const r = 5.6 * rausch(x / 42, 5), s = 2.3, k = Math.floor(r / s), f = r / s - k;
        return schwer(x, 900) * ((k + rampe(f, 0.1, 0.9)) * s + 1.1 * rausch(x / 13, 6)); } },
    { id: 'moor', name: 'Irrlichtmoor', info: 'Knüppeldamm im Nebel, es holpert', preis: 17500, g: 9.8, grip: 0.86, zaeh: 0.45, wert: 2.3,
      hoehe: (x) => schwer(x, 800) * (5.5 * rausch(x / 37, 7) + 1.3 * rausch(x / 9.5, 8) + 0.16 * Math.abs(Math.sin(x * 1.15)) * rampe(rausch(x / 25, 9), -0.2, 0.4)) },
    { id: 'firn', name: 'Firnfeld', info: 'Lange, glatte Anstiege unterm Gipfel', preis: 31000, g: 9.8, grip: 0.52, zaeh: 0, wert: 3,
      hoehe: (x) => schwer(x, 1000) * (13 * rausch(x / 58, 10) + 2.2 * rausch(x / 17, 11)) },
    { id: 'wolke', name: 'Wolke Sieben', info: 'Wenig Schwerkraft, viel Watte', preis: 232000, g: 4.6, grip: 1.05, zaeh: 0.15, wert: 4,
      hoehe: (x) => { const p = x / 24 + 0.4 * rausch(x / 60, 12), i = Math.floor(p), f = p - i;
        return schwer(x, 900) * ((2 + 2.8 * hash(i + 300)) * Math.pow(Math.sin(Math.PI * f), 1.6) + 5 * rausch(x / 75, 13)); } },
  ];

  // Etappen: alle 200 m eine Fahne, die beim ersten Erreichen einmalig etwas bringt
  KK.ETAPPE = 200;
  KK.etappenLohn = (strecke, n) => Math.round((60 + 40 * n) * strecke.wert / 10) * 10;

  // Aufträge gelten immer für eine einzelne Fahrt; feld verweist auf die Fahrtstatistik.
  KK.AUFTRAEGE = [
    { id: 'weit', feld: 'weite', ziel: (n) => 250 + 150 * n, text: (z) => `Fahr ${z} m weit` },
    { id: 'korken', feld: 'korken', ziel: (n) => 200 + 250 * n, text: (z) => `Sammle ${z} Taler` },
    { id: 'salto', feld: 'saltos', ziel: (n) => 1 + n, text: (z) => (z === 1 ? 'Lande einen Salto' : `Lande ${z} Saltos`) },
    { id: 'luft', feld: 'luft', ziel: (n) => 1.5 + 0.5 * n, text: (z) => `Bleib ${String(z).replace('.', ',')} s am Stück in der Luft` },
    { id: 'kannen', feld: 'kannen', ziel: (n) => 3 + 2 * n, text: (z) => `Schnapp dir ${z} Spritkanister` },
    { id: 'maennchen', feld: 'maennchen', ziel: (n) => 3 + 2 * n, text: (z) => `Fahr insgesamt ${z} s auf dem Hinterrad` },
  ];
  KK.auftragLohn = (n) => 150 + 150 * n;
})();
