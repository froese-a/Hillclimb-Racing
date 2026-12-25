// Spieldaten: Fahrzeuge, Strecken, Tuning, Aufträge. Alles, was man fürs Balancing dreht, steht hier.
(() => {
  const KK = (globalThis.KK ||= {});

  // Einheiten: Meter, Sekunden, Masse relativ zur Seifenkiste (= 1).
  // kraft = maximale Beschleunigung, vmax = Endtempo in m/s, tank = Sekunden, luft = Drehkraft in der Luft.
  // raeder: x/y der Nabe bei ausgefederter Achse, r Radius, a Antriebsanteil.
  // huelle: Punkte der Karosserie, die am Boden anstoßen. kopf: [x, y, Radius], Berührung beendet die Fahrt.
  KK.FAHRZEUGE = [
    { id: 'kiste', name: 'Seifenkiste', info: 'Obstkiste mit Rasenmähermotor. Gutmütig und ehrlich.', preis: 0, tuning: 1,
      masse: 1, traegheit: 0.62, kraft: 4.9, vmax: 14, tank: 17, grip: 1.05, luft: 3.6, federweg: 0.26,
      raeder: [{ x: -0.95, y: -0.42, r: 0.36, a: 0.65 }, { x: 0.98, y: -0.42, r: 0.36, a: 0.35 }],
      huelle: [[-1.25, -0.12], [1.3, -0.12], [1.35, 0.15], [-1.25, 0.4], [-0.75, 0.75]], kopf: [-0.3, 0.98, 0.26] },
    { id: 'roller', name: 'Knatterroller', info: 'Leicht, kurz und nervös. Macht Männchen, wenn man ihn lässt.', preis: 3200, tuning: 1.4,
      masse: 0.6, traegheit: 0.26, kraft: 5.6, vmax: 18, tank: 17, grip: 1.1, luft: 5.2, federweg: 0.24,
      raeder: [{ x: -0.68, y: -0.42, r: 0.33, a: 0.85 }, { x: 0.74, y: -0.42, r: 0.33, a: 0.15 }],
      huelle: [[-0.95, 0.1], [0.85, -0.05], [0.7, 0.75], [-0.6, 0.35]], kopf: [-0.16, 1.12, 0.25] },
    { id: 'trudl', name: 'Trudl', info: 'Alter Trecker mit Riesenrädern. Langsam, aber kommt überall hoch.', preis: 7800, tuning: 2,
      masse: 1.9, traegheit: 1.35, kraft: 6.5, vmax: 12.5, tank: 22, grip: 1.45, luft: 3, federweg: 0.2,
      raeder: [{ x: -0.78, y: -0.2, r: 0.64, a: 0.7 }, { x: 1.08, y: -0.46, r: 0.38, a: 0.3 }],
      huelle: [[-1.2, 0.3], [1.5, -0.1], [1.5, 0.5], [-0.4, 0.6]], kopf: [-0.5, 1.3, 0.26] },
    { id: 'wanne', name: 'Wannenwunder', info: 'Emaillewanne auf Rennfahrwerk. Tief, stabil und richtig flott.', preis: 15500, tuning: 2.9,
      masse: 1.15, traegheit: 0.85, kraft: 6.5, vmax: 22, tank: 19, grip: 1.2, luft: 4, federweg: 0.24,
      raeder: [{ x: -1.05, y: -0.42, r: 0.33, a: 0.5 }, { x: 1.08, y: -0.42, r: 0.33, a: 0.5 }],
      huelle: [[-1.3, -0.1], [1.3, -0.1], [1.45, 0.42], [-1.45, 0.5]], kopf: [-0.5, 0.86, 0.26] },
    { id: 'kaefer', name: 'Sechsbein', info: 'Expeditionskäfer auf drei Achsen. Schluckt jede Bodenwelle.', preis: 28500, tuning: 4,
      masse: 1.7, traegheit: 1.7, kraft: 7.3, vmax: 19, tank: 22, grip: 1.35, luft: 4.2, federweg: 0.4,
      raeder: [{ x: -1.3, y: -0.52, r: 0.4, a: 0.34 }, { x: 0, y: -0.52, r: 0.4, a: 0.33 }, { x: 1.3, y: -0.52, r: 0.4, a: 0.33 }],
      huelle: [[-1.55, 0], [1.6, 0], [1.5, 0.4], [-1.4, 0.65], [-0.5, 0.95]], kopf: [0.55, 1.08, 0.26] },
    { id: 'sofa', name: 'Sofa-Blitz', info: 'Zweisitzer mit Düse. Bequem, bis man Gas gibt.', preis: 52000, tuning: 5.5,
      masse: 1.3, traegheit: 1.05, kraft: 8.6, vmax: 28, tank: 18, grip: 1.4, luft: 5, federweg: 0.3,
      raeder: [{ x: -1.12, y: -0.32, r: 0.5, a: 0.7 }, { x: 1.18, y: -0.46, r: 0.36, a: 0.3 }],
      huelle: [[-1.4, 0], [1.5, -0.1], [1.3, 0.45], [-1.2, 0.95]], kopf: [-0.3, 1.12, 0.26] },
  ];

  KK.TEILE = [
    { id: 'motor', name: 'Motor', info: 'Mehr Kraft und Endtempo', basis: 190 },
    { id: 'reifen', name: 'Reifen', info: 'Mehr Halt am Hang', basis: 150 },
    { id: 'federung', name: 'Federung', info: 'Weichere Landungen', basis: 130 },
    { id: 'tank', name: 'Tank', info: 'Längere Fahrt pro Füllung', basis: 170 },
    { id: 'kreisel', name: 'Kreisel', info: 'Flinker in der Luft', basis: 110 },
  ];
  KK.MAX_STUFE = 8;
  KK.teilPreis = (fz, teil, stufe) => Math.round((teil.basis * fz.tuning * Math.pow(1.48, stufe)) / 10) * 10;

  // Fertige Fahrwerte aus Fahrzeug + Tuningstufen
  KK.werte = (fz, s = {}) => {
    const l = (k) => s[k] || 0;
    return {
      kraft: fz.kraft * (1 + 0.11 * l('motor')), vmax: fz.vmax * (1 + 0.05 * l('motor')),
      grip: fz.grip * (1 + 0.07 * l('reifen')), federweg: fz.federweg * (1 + 0.06 * l('federung')),
      daempfung: 0.34 + 0.035 * l('federung'), tank: fz.tank * (1 + 0.1 * l('tank')),
      luft: fz.luft * (1 + 0.12 * l('kreisel')),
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
    { id: 'wolke', name: 'Wolke Sieben', info: 'Wenig Schwerkraft, viel Watte', preis: 58000, g: 4.6, grip: 1.05, zaeh: 0.15, wert: 4,
      hoehe: (x) => { const p = x / 24 + 0.4 * rausch(x / 60, 12), i = Math.floor(p), f = p - i;
        return schwer(x, 900) * ((2 + 2.8 * hash(i + 300)) * Math.pow(Math.sin(Math.PI * f), 1.6) + 5 * rausch(x / 75, 13)); } },
  ];

  // Etappen: alle 200 m eine Fahne, die beim ersten Erreichen einmalig etwas bringt
  KK.ETAPPE = 200;
  KK.etappenLohn = (strecke, n) => Math.round((60 + 40 * n) * strecke.wert / 10) * 10;

  // Aufträge gelten immer für eine einzelne Fahrt; feld verweist auf die Fahrtstatistik.
  KK.AUFTRAEGE = [
    { id: 'weit', feld: 'weite', ziel: (n) => 250 + 150 * n, text: (z) => `Fahr ${z} m weit` },
    { id: 'korken', feld: 'korken', ziel: (n) => 200 + 250 * n, text: (z) => `Sammle ${z} Kronkorken` },
    { id: 'salto', feld: 'saltos', ziel: (n) => 1 + n, text: (z) => (z === 1 ? 'Lande einen Salto' : `Lande ${z} Saltos`) },
    { id: 'luft', feld: 'luft', ziel: (n) => 1.5 + 0.5 * n, text: (z) => `Bleib ${String(z).replace('.', ',')} s am Stück in der Luft` },
    { id: 'kannen', feld: 'kannen', ziel: (n) => 3 + 2 * n, text: (z) => `Schnapp dir ${z} Spritkanister` },
    { id: 'maennchen', feld: 'maennchen', ziel: (n) => 3 + 2 * n, text: (z) => `Fahr insgesamt ${z} s auf dem Hinterrad` },
  ];
  KK.auftragLohn = (n) => 150 + 150 * n;
})();
