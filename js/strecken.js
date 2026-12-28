// 20 weitere Strecken: Höhenprofile und Fahrwerte. Aussehen in streckenbild.js.
// Neue Strecken immer hinten anfügen, die Lage der Taler hängt an der Reihenfolge.
(() => {
  const KK = (globalThis.KK ||= {}), { hash, rausch, rampe } = KK;
  const schwer = (x, l) => rampe(x, 8, 45) * (0.85 + 0.8 * Math.min(4, x / l));
  // Bausteine für Profile, s ist der Startwert für den Zufall
  const huegel = (a, w, s) => (x) => a * rausch(x / w, s);
  const stufen = (a, w, hoch, s) => (x) => { const r = (a * rausch(x / w, s)) / hoch, k = Math.floor(r); return (k + rampe(r - k, 0.1, 0.9)) * hoch; };
  const duenen = (a, w, s, first = 0.68) => (x) => { const p = x / w + 0.35 * rausch(x / (w * 2.3), s), i = Math.floor(p), f = p - i; return a * (0.6 + 0.8 * hash(i + s * 91)) * (f < first ? rampe(f, 0, first) : 1 - rampe(f, first, 1)); };
  const bogen = (a, w, s, hoch = 1.5) => (x) => { const p = x / w + 0.4 * rausch(x / (w * 2.5), s), i = Math.floor(p); return a * (0.5 + 0.7 * hash(i + s * 57)) * Math.pow(Math.sin(Math.PI * (p - i)), hoch); };
  const krater = (a, w, s) => (x) => { const p = x / w, i = Math.floor(p), f = (p - i - 0.5) * 2, q = Math.abs(f), t = 0.5 + 0.6 * hash(i + s * 33); return a * t * (q < 0.62 ? (q / 0.62) ** 2 - 1 + 0.35 : 0.35 * (1 - rampe(q, 0.62, 1))); };
  const wellen = (a, w, s) => (x) => a * Math.sin(x * w) * rampe(rausch(x / 28, s), -0.3, 0.4);

  // Strecken mit wenig Schwerkraft kosten das Vierfache. Der Wert der Taler richtet sich nach dem Grundpreis.
  const LEICHT = 4;
  // [id, Name, Info, Grundpreis, Schwerkraft, Halt, Zähigkeit, Länge bis zur doppelten Härte, ...Profile]
  const L = [
    ['wueste', 'Glutdüne', 'Heißer Sand und viele Kakteen', 1500, 9.8, 0.9, 0.3, 850, duenen(4.6, 36, 21, 0.6), huegel(1.1, 11, 22)],
    ['herbst', 'Blätterwald', 'Buntes Laub, Kürbisse und eine Windmühle', 2600, 9.8, 0.95, 0.1, 850, huegel(7.4, 31, 23), huegel(1.8, 10.5, 24)],
    ['baustelle', 'Umleitung', 'Rampen, Rohre und keiner arbeitet', 5500, 9.8, 1, 0.1, 850, stufen(5.4, 38, 1.9, 25), huegel(1.4, 14, 26)],
    ['savanne', 'Löwenruh', 'Weite Steppe mit neugierigen Giraffen', 7000, 9.8, 1, 0.1, 800, huegel(9, 46, 27), huegel(1.6, 11, 28)],
    ['weinberg', 'Rebenhang', 'Terrassen, Fässer und ein Schlösschen', 12000, 9.8, 1, 0.05, 850, stufen(7.5, 44, 2.6, 29), huegel(1.2, 12, 30)],
    ['schrott', 'Schrottplatz', 'Reifenstapel und Autos, die es nicht schafften', 14500, 9.8, 0.95, 0.15, 800, huegel(5.6, 27, 31), huegel(2, 9.5, 32)],
    ['dschungel', 'Lianengrund', 'Matsch, Palmen und eine alte Ruine', 21000, 9.8, 0.84, 0.4, 800, huegel(8, 33, 33), huegel(2, 10.5, 34)],
    ['stadt', 'Neonallee', 'Nachtfahrt durch die Großstadt', 25000, 9.8, 1.1, 0, 900, stufen(6.5, 48, 2.2, 35), huegel(1.6, 15, 36)],
    ['zimmer', 'Kinderzimmer', 'Bauklötze, Bälle und kein Aufräumen', 36000, 9.8, 1.05, 0, 850, bogen(4.4, 25, 37), stufen(3.6, 60, 1.8, 38)],
    ['canyon', 'Rostschlucht', 'Tafelberge und tiefe Kerben', 42000, 9.8, 1, 0.1, 850, stufen(9.5, 50, 3, 39), huegel(1.7, 12, 40)],
    ['geister', 'Geisterstunde', 'Grabsteine, Kürbisse und kichernde Laken', 48000, 9.8, 0.92, 0.2, 800, huegel(8.4, 32, 41), wellen(0.22, 0.9, 42), huegel(1.8, 10, 43)],
    ['zucker', 'Zuckerschock', 'Lollis, Donuts und klebriger Boden', 66000, 9.8, 1.25, 0.5, 800, bogen(5.6, 28, 44), huegel(3, 30, 45)],
    ['korallen', 'Korallentiefe', 'Unter Wasser, alles schwebt ein bisschen', 76000, 5.6, 0.95, 0.5, 850, huegel(8.6, 36, 46), huegel(2, 11.5, 47)],
    ['reis', 'Nebelterrassen', 'Bambus, Laternen und eine Pagode', 87000, 9.8, 0.9, 0.25, 850, stufen(10, 52, 2.4, 48), huegel(1.4, 12, 49)],
    ['fruehstueck', 'Frühstückstisch', 'Zwischen Tasse, Käse und Spiegelei', 98000, 9.8, 1, 0, 800, bogen(6, 30, 50, 1.8), huegel(2.4, 16, 51)],
    ['polar', 'Nordlicht', 'Eisglatt unter grünem Himmel', 112000, 9.8, 0.5, 0, 950, huegel(12, 55, 52), huegel(2.2, 16, 53)],
    ['vulkan', 'Aschegipfel', 'Lavaströme und Glut in der Luft', 128000, 9.8, 0.95, 0.2, 800, huegel(10.5, 38, 54), huegel(2.3, 11, 55)],
    ['mars', 'Roter Staub', 'Halbe Schwerkraft, doppelte Sprünge', 146000, 5.2, 0.95, 0.15, 850, krater(5, 30, 56), huegel(7, 48, 57)],
    ['mond', 'Krater Neun', 'Kaum Schwerkraft, dafür Aussicht auf die Erde', 165000, 3.4, 1.05, 0.05, 900, krater(4.6, 26, 58), huegel(6, 52, 59)],
    ['kosmos', 'Sternenstaub', 'Eine Bahn aus Kristall quer durchs All', 190000, 3.8, 1, 0, 900, bogen(5.4, 30, 60, 1.7), huegel(7, 60, 61)],
  ];
  for (const [id, name, info, preis, g, grip, zaeh, l, ...profile] of L)
    KK.STRECKEN.push({ id, name, info, preis: preis * (g < 9 ? LEICHT : 1), g, grip, zaeh, wert: Math.round((1 + 3 * Math.pow(preis / 58000, 0.7)) * 20) / 20, hoehe: (x) => schwer(x, l) * profile.reduce((s, p) => s + p(x), 0) });
})();
