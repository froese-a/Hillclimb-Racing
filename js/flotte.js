// Die große Flotte: 51 weitere Fahrzeuge. Fahrwerte ergeben sich aus dem Preis und werden je Fahrzeug nachgeschärft.
// Maße in Metern, y nach unten (wie beim Zeichnen). Das Aussehen steht in flottebild.js.
(() => {
  const KK = (globalThis.KK ||= {});
  // Formen: pkw(hinten, vorn, Haube, Heck, Dach, a, b, c, d) mit a/b = Heckscheibe unten/oben, c/d = Frontscheibe oben/unten
  const pkw = (hl, vl, bug, heck, dach, a, b, c, d, s = 0.22) => ({ t: 'pkw', hl, vl, bug, heck, dach, a, b, c, d, s, h: -dach });
  // lkw(hinten, vorn, Dach, Rückwand der Kabine, Höhe der Ladung, Nase = Länge der Haube)
  const lkw = (hl, vl, dach, kab, hoch, nase = 0.2, s = 0.24) => ({ t: 'lkw', hl, vl, dach, kab, hoch, nase, s, h: Math.max(-dach, hoch) });
  // offen(hinten, vorn, Kopf x, Kopf y, Größe, Lenker x, Lenker y)
  const offen = (hl, vl, kx, ky, kg, lx, ly, s = 0.2) => ({ t: 'offen', hl, vl, sitz: [kx, ky, kg], lenker: [lx, ly], s, h: -ky + 0.55 * kg });

  // [id, Name, Typ, Info, Klasse, Preis, Räder [[x, Radius, Antrieb]], Form, Abweichungen]
  // Abweichungen: k Kraft, v Tempo, t Tank, g Grip, l Luftdrehung, f Federweg (alles Faktoren), m Masse, u Bodenabstand der Radunterkante, rad Felgenart, kette [erstes, letztes Rad]
  const L = [
    ['knirps', 'Knirps', 'Stadtflitzer', 'Passt in jede Parklücke und auf jede Hügelkuppe.', 'pkw', 900, [[-0.72, 0.3], [0.74, 0.3]], pkw(-1, 1.08, -0.4, -0.45, -1.14, -0.98, -0.78, 0.2, 0.74), { m: 0.75, l: 1.25 }],
    ['moped', 'Knatterroller', 'Motorroller', 'Leicht, kurz und nervös. Macht gern Wheelies.', 'zwei', 1600, [[-0.66, 0.3, 2], [0.72, 0.3, 0.4]], offen(-1, 0.9, -0.18, -1.12, 0.95, 0.42, -0.72), { m: 0.6, l: 1.3, k: 1.1, rad: 'hell' }],
    ['golf', 'Loch Neunzehn', 'Golfwagen', 'Gemütlich, leise und mit Dach gegen Sonnenbrand.', 'offen', 2100, [[-0.8, 0.28], [0.85, 0.28]], offen(-1.15, 1.2, -0.12, -0.92, 0.9, 0.42, -0.5), { v: 0.85, t: 1.15 }],
    ['rasen', 'Rasenrakete', 'Aufsitzmäher', 'Mäht den Hang, während du ihn hochfährst.', 'verrueckt', 2600, [[-0.62, 0.42, 2], [0.72, 0.26]], offen(-1.05, 1.15, -0.45, -1.02, 0.95, 0.22, -0.62), { v: 0.85, g: 1.15 }],
    ['taxi', 'Kurzstrecke', 'Taxi', 'Der Zähler läuft, der Umweg ist gratis.', 'pkw', 4200, [[-1.06, 0.34], [1.1, 0.34]], pkw(-1.62, 1.66, -0.38, -0.42, -1.04, -1.15, -0.72, 0.2, 0.8), {}],
    ['cabrio', 'Sonnendeck', 'Cabrio', 'Dach auf, Frisur weg, gute Laune.', 'pkw', 5200, [[-1.05, 0.34], [1.12, 0.34]], offen(-1.6, 1.68, -0.08, -0.78, 1, 0.5, -0.42), { v: 1.08, rad: 'hell' }],
    ['traktor', 'Ackergaul', 'Traktor', 'Riesige Hinterräder, langsam, aber kaum zu stoppen.', 'gelaende', 6400, [[-0.74, 0.62, 2.2], [1.02, 0.36]], offen(-1.2, 1.45, -0.46, -1.32, 1, 0.08, -0.86), { m: 1.8, v: 0.78, g: 1.3, k: 1.15, u: 0.84, rad: 'acker' }],
    ['camper', 'Sommerbus', 'Campingbus', 'Mit Aufstelldach, Vorhängen und Surfbrett.', 'laster', 8800, [[-1.02, 0.35], [1.12, 0.35]], lkw(-1.6, 1.62, -1.26, 0.2, 1.26, 0.12), { m: 1.5, t: 1.25, v: 0.92 }],
    ['oldtimer', 'Grandezza', 'Oldtimer', 'Lange Haube, viel Chrom und noch mehr Würde.', 'pkw', 9900, [[-1.05, 0.4, 1.4], [1.2, 0.4]], pkw(-1.5, 1.5, -0.5, -0.42, -1.2, -1.3, -1.1, 0.02, 0.24), { v: 0.95, f: 1.15, rad: 'speichen' }],
    ['eis', 'Eiskalt', 'Eiswagen', 'Klingelt auch im Überschlag noch freundlich.', 'laster', 11200, [[-1.02, 0.35], [1.12, 0.35]], lkw(-1.62, 1.62, -1.2, 0.3, 1.35, 0.3), { m: 1.5, t: 1.2 }],
    ['quad', 'Vierkant', 'Quad', 'Kleines Gerät, große Sprünge.', 'gelaende', 12800, [[-0.72, 0.4], [0.76, 0.4]], offen(-1.1, 1.12, -0.18, -1.14, 0.95, 0.4, -0.72), { m: 0.75, l: 1.25, f: 1.3, k: 1.05, rad: 'grob' }],
    ['raupenkaefer', 'Raupenkäfer', 'Kleinwagen auf Ketten', 'Jemand hat die Reifen vergessen. Gut so.', 'ketten', 14000, [[-0.98, 0.24], [-0.5, 0.24], [0, 0.24], [0.5, 0.24], [0.98, 0.24]], pkw(-1.35, 1.4, -0.52, -0.55, -1.24, -1.2, -0.92, 0.15, 0.78, 0.08), { m: 1.4, g: 1.45, v: 0.85, kette: [0, 4] }],
    ['polizei', 'Blaulicht', 'Streifenwagen', 'Endlich mal legal zu schnell.', 'pkw', 16500, [[-1.08, 0.35], [1.14, 0.35]], pkw(-1.66, 1.7, -0.38, -0.42, -1.04, -1.2, -0.76, 0.18, 0.8), { v: 1.08 }],
    ['stapler', 'Stapelheld', 'Gabelstapler', 'Hebt die Laune und notfalls auch Paletten.', 'verrueckt', 18000, [[-0.7, 0.3], [0.7, 0.36, 1.6]], offen(-1.15, 1.05, -0.22, -1.04, 0.92, 0.3, -0.6), { m: 1.7, g: 1.2, v: 0.85 }],
    ['buggy', 'Sandfloh', 'Strandbuggy', 'Käfig, dicke Reifen und Sand in den Zähnen.', 'gelaende', 20000, [[-1, 0.44, 1.6], [1.12, 0.36]], offen(-1.45, 1.5, -0.12, -0.84, 0.95, 0.42, -0.42), { m: 0.95, f: 1.45, l: 1.1, rad: 'grob' }],
    ['schulbus', 'Pausenbus', 'Schulbus', 'Hinten sitzen die Coolen, vorn sitzt der Wahnsinn.', 'laster', 22500, [[-1.25, 0.38], [1.4, 0.38]], lkw(-2.1, 2.05, -1.3, 0.75, 1.32, 0.62), { m: 2.1, t: 1.3, v: 0.95 }],
    ['wanne', 'Wannenwunder', 'Rennbadewanne', 'Emaille auf Rennfahrwerk. Bitte nicht abtrocknen.', 'verrueckt', 24500, [[-1.02, 0.32], [1.05, 0.32]], offen(-1.42, 1.42, -0.5, -0.86, 1, 0.05, -0.5), { v: 1.1, rad: 'gold' }],
    ['bagger', 'Buddelbert', 'Kettenbagger', 'Mit Schaufel, Kette und grenzenloser Geduld.', 'ketten', 27000, [[-0.98, 0.25], [-0.5, 0.25], [0, 0.25], [0.5, 0.25], [0.98, 0.25]], { ...offen(-1.35, 1.3, 0.02, -1.24, 0.95, 0.4, -0.82, 0.05), dachY: -1.86, h: 1.95 }, { m: 2.3, g: 1.55, v: 0.75, k: 1.15, kette: [0, 4] }],
    ['rallye', 'Schotterfux', 'Rallyeauto', 'Fährt am liebsten quer und immer zu früh los.', 'pkw', 30500, [[-1.02, 0.37], [1.06, 0.37]], pkw(-1.42, 1.56, -0.42, -0.5, -1.08, -1.26, -0.98, 0.14, 0.76), { f: 1.3, g: 1.15, v: 1.05, rad: 'weiss' }],
    ['foodtruck', 'Pommes Express', 'Imbisswagen', 'Die Portion auf dem Dach ist echt. Echt groß.', 'laster', 33000, [[-1.1, 0.36], [1.2, 0.36]], lkw(-1.78, 1.7, -1.24, 0.42, 1.4, 0.25), { m: 1.7, t: 1.2 }],
    ['enduro', 'Dreckspatz', 'Enduro', 'Zwei Räder, null Angst, viel Matsch.', 'zwei', 36000, [[-0.8, 0.42, 2.4], [0.86, 0.42, 0.3]], offen(-1.15, 1.15, -0.16, -1.24, 0.95, 0.42, -0.84), { m: 0.62, l: 1.3, f: 1.6, rad: 'speichen' }],
    ['coupe', 'Nachtschwalbe', 'Coupé', 'Schnittig, dunkel und immer ein bisschen zu spät.', 'pkw', 39000, [[-1.08, 0.36], [1.16, 0.36]], pkw(-1.64, 1.72, -0.32, -0.42, -0.94, -1.34, -0.6, 0.08, 0.8), { v: 1.15, rad: 'dunkel' }],
    ['raupe', 'Schiebedachs', 'Planierraupe', 'Wo sie fährt, ist hinterher ein Weg.', 'ketten', 42500, [[-0.96, 0.27], [-0.48, 0.27], [0, 0.27], [0.48, 0.27], [0.96, 0.27]], { ...offen(-1.35, 1.5, -0.42, -1.3, 0.95, 0.02, -0.86, 0.05), dachY: -1.9, h: 1.98 }, { m: 2.6, g: 1.65, v: 0.72, k: 1.25, kette: [0, 4] }],
    ['abschlepp', 'Hakenkarl', 'Abschleppwagen', 'Holt alle ab. Heute ausnahmsweise bergauf.', 'laster', 46000, [[-1.18, 0.4], [1.24, 0.4]], lkw(-1.85, 1.8, -1.2, 0.02, 0.5, 0.62), { m: 1.8, k: 1.1, g: 1.1 }],
    ['muscle', 'Brummbär', 'Muscle-Car', 'Viel Hubraum, wenig Geduld.', 'pkw', 49500, [[-1.1, 0.4, 2], [1.24, 0.36, 0.5]], pkw(-1.72, 1.82, -0.42, -0.42, -0.98, -1.3, -0.7, -0.02, 0.5), { k: 1.12, v: 1.12, rad: 'dunkel' }],
    ['schneemobil', 'Frostfloh', 'Schneemobil', 'Hinten Kette, vorn Kufe, überall Schnee.', 'ketten', 55000, [[-0.95, 0.23, 1.4], [-0.52, 0.23, 1.4], [-0.08, 0.23, 1.4], [1.02, 0.2, 0]], offen(-1.35, 1.35, -0.42, -1.06, 0.95, 0.28, -0.74), { m: 0.85, g: 1.5, l: 1.15, kette: [0, 2] }],
    ['feuerwehr', 'Löschzwerg', 'Feuerwehr', 'Mit Leiter, Blaulicht und sehr viel Tatü.', 'laster', 60000, [[-1.2, 0.42], [1.34, 0.42]], lkw(-1.95, 1.9, -1.28, 0.72, 1.2, 0.12), { m: 2.2, t: 1.25 }],
    ['hotrod', 'Rostlaube', 'Hot-Rod', 'Der Motor passt nicht rein, also bleibt er draußen.', 'pkw', 66000, [[-1.02, 0.5, 2.2], [1.32, 0.34, 0.3]], pkw(-1.45, 0.62, -0.5, -0.5, -1.08, -1.32, -1.12, 0.02, 0.22), { k: 1.2, v: 1.05, rad: 'gold' }],
    ['wohnmobil', 'Schneckenhaus', 'Wohnmobil', 'Zuhause ist, wo die Handbremse hält.', 'laster', 72000, [[-1.15, 0.38], [1.36, 0.38]], lkw(-2, 1.92, -1.12, 0.62, 1.62, 0.4), { m: 2, t: 1.45, v: 0.95 }],
    ['kipper', 'Kieskönig', 'Kipplaster', 'Lädt alles ab, außer Verantwortung.', 'laster', 79000, [[-1.38, 0.42], [-0.5, 0.42], [1.34, 0.42]], lkw(-2, 1.88, -1.24, 0.66, 0.95, 0.14), { m: 2.3, g: 1.25, k: 1.1 }],
    ['chopper', 'Easy Günter', 'Chopper', 'Lange Gabel, tiefer Sitz, keine Eile. Eigentlich.', 'zwei', 86000, [[-0.86, 0.42, 2.4], [1.32, 0.42, 0.2]], offen(-1.2, 1.7, -0.36, -1.02, 0.98, 0.42, -0.82), { m: 0.95, v: 1.1, rad: 'speichen' }],
    ['halbkette', 'Halb und Halb', 'Halbkettenfahrzeug', 'Konnte sich nicht zwischen Rad und Kette entscheiden.', 'ketten', 94000, [[-1.22, 0.24, 1.4], [-0.78, 0.24, 1.4], [-0.34, 0.24, 1.4], [1.2, 0.4, 0.8]], lkw(-1.75, 1.72, -1.14, 0.06, 0.62, 0.6), { m: 1.9, g: 1.4, kette: [0, 2], rad: 'grob' }],
    ['tatue', 'Tatü', 'Rettungswagen', 'Rettet dich, meistens vor deiner eigenen Fahrweise.', 'laster', 102000, [[-1.12, 0.37], [1.24, 0.37]], lkw(-1.76, 1.74, -1.26, 0.45, 1.42, 0.38), { m: 1.6, v: 1.15 }],
    ['kart', 'Bodenfeger', 'Gokart', 'Sitzt tief, fährt schnell, federt gar nicht.', 'offen', 111000, [[-0.82, 0.27, 2], [0.86, 0.24, 0.4]], offen(-1.15, 1.25, -0.2, -0.72, 1, 0.3, -0.32, 0.36), { m: 0.7, v: 1.2, l: 1.2, f: 0.75, u: 0.62, rad: 'gold' }],
    ['muell', 'Müllmonster', 'Müllwagen', 'Riecht streng, fährt strenger.', 'laster', 121000, [[-1.42, 0.41], [-0.54, 0.41], [1.36, 0.41]], lkw(-2.1, 1.88, -1.26, 0.7, 1.38, 0.1), { m: 2.4, t: 1.3, g: 1.15 }],
    ['sofa', 'Sofa-Blitz', 'Raketensofa', 'Zweisitzer mit Düse. Bequem, bis man Gas gibt.', 'verrueckt', 131000, [[-1.05, 0.42, 1.8], [1.1, 0.34, 0.5]], offen(-1.4, 1.45, -0.32, -1.06, 1, 0.3, -0.62), { k: 1.12, v: 1.15, rad: 'gold' }],
    ['elektro', 'Flüsterling', 'Elektroauto', 'Man hört nur den Wind und die eigenen Schreie.', 'pkw', 143000, [[-1.12, 0.38], [1.18, 0.38]], pkw(-1.56, 1.62, -0.42, -0.52, -1.02, -1.46, -0.62, 0.02, 1.08), { k: 1.12, t: 1.25, rad: 'hell' }],
    ['beton', 'Rührwerk', 'Betonmischer', 'Immer in Drehung, meistens nur die Trommel.', 'laster', 156000, [[-1.42, 0.42], [-0.54, 0.42], [1.36, 0.42]], lkw(-2.05, 1.88, -1.24, 0.7, 1.5, 0.12), { m: 2.5, g: 1.25, k: 1.05 }],
    ['piste', 'Pistenkönig', 'Pistenraupe', 'Bügelt jeden Hang glatt, auch senkrechte.', 'ketten', 170000, [[-1.2, 0.27], [-0.72, 0.27], [-0.24, 0.27], [0.24, 0.27], [0.72, 0.27], [1.2, 0.27]], lkw(-1.6, 1.42, -1.36, -0.15, 0.62, 0.3, 0.02), { m: 2.2, g: 1.6, k: 1.1, v: 0.85, kette: [0, 5] }],
    ['mond', 'Kraterhopser', 'Mondrover', 'Sechs Räder, eine Schüssel, kein Empfang.', 'verrueckt', 185000, [[-1.22, 0.36], [0, 0.36], [1.22, 0.36]], offen(-1.5, 1.5, 0.2, -1.04, 0.98, 0.72, -0.6), { f: 1.6, g: 1.2, rad: 'draht' }],
    ['drift', 'Querkopf', 'Driftwagen', 'Vorwärts ist nur eine von vielen Richtungen.', 'pkw', 200000, [[-1.08, 0.37, 2.2], [1.16, 0.37, 0.4]], pkw(-1.66, 1.76, -0.36, -0.46, -0.98, -1.18, -0.7, 0.06, 0.74), { k: 1.1, v: 1.12, rad: 'neon' }],
    ['stretch', 'Langfinger', 'Stretchlimousine', 'Vorne ist schon oben, hinten ist noch unten.', 'pkw', 215000, [[-1.72, 0.36], [0, 0.36, 0.3], [1.76, 0.36]], pkw(-2.4, 2.4, -0.38, -0.42, -1.02, -2.02, -1.6, 0.86, 1.46), { m: 2, t: 1.35, rad: 'hell' }],
    ['tanker', 'Milchmann', 'Milchtanker', 'Kommt oben an und hat Butter dabei.', 'laster', 230000, [[-1.46, 0.41], [-0.58, 0.41], [1.36, 0.41]], lkw(-2.15, 1.9, -1.28, 0.72, 1.12, 0.12), { m: 2.4, t: 1.6 }],
    ['doppel', 'Oberdeck', 'Doppeldeckerbus', 'Beste Aussicht, höchster Schwerpunkt.', 'laster', 246000, [[-1.3, 0.4], [1.36, 0.4]], lkw(-2.05, 1.95, -1.1, 0.9, 2.05, 0.06), { m: 2.3, t: 1.3, g: 1.1 }],
    ['zug', 'Kilometerfresser', 'Zugmaschine', 'Hat den Anhänger unterwegs verloren. Schneller so.', 'laster', 262000, [[-1.36, 0.44, 1.4], [-0.42, 0.44, 1.4], [1.46, 0.44, 0.6]], lkw(-1.95, 2.02, -1.5, 0.02, 0.2, 0.8), { m: 2.2, k: 1.15, v: 1.1, rad: 'chrom' }],
    ['panzer', 'Blechbüffel', 'Kettenpanzer', 'Schießt nur mit Konfetti. Trotzdem Respekt.', 'ketten', 280000, [[-1.25, 0.26], [-0.75, 0.26], [-0.25, 0.26], [0.25, 0.26], [0.75, 0.26], [1.25, 0.26]], offen(-1.75, 1.75, -0.18, -1.36, 0.95, 0.2, -0.86, 0.05), { m: 3, g: 1.75, k: 1.15, v: 0.85, kette: [0, 5] }],
    ['monster', 'Riesenbaby', 'Monstertruck', 'Reifen so groß wie das Selbstbewusstsein.', 'gelaende', 298000, [[-1.12, 0.72], [1.14, 0.72]], pkw(-1.62, 1.6, -0.5, -0.5, -1.2, -0.72, -0.58, 0.18, 0.72, 0.06), { m: 2, f: 1.8, g: 1.3, u: 1.32, rad: 'grob' }],
    ['formel', 'Haarnadel', 'Formelwagen', 'Gebaut für glatten Asphalt. Viel Glück.', 'offen', 315000, [[-1.32, 0.38, 2.2], [1.36, 0.34, 0.3]], offen(-1.85, 2.1, -0.16, -0.62, 0.9, 0.2, -0.3, 0.36), { m: 0.85, v: 1.25, f: 0.8, u: 0.7, rad: 'dunkel' }],
    ['hyper', 'Überschall', 'Supersportwagen', 'Schon da, bevor du Gas gibst.', 'pkw', 340000, [[-1.16, 0.38, 1.6], [1.26, 0.36]], pkw(-1.78, 1.9, -0.22, -0.46, -0.84, -1.5, -0.46, 0.06, 0.92, 0.26), { k: 1.1, v: 1.25, rad: 'neon' }],
    ['bohrer', 'Zuckerwühler', 'Bohrraupe', 'Vorn ein Bohrer, hinten eine Staubwolke.', 'ketten', 375000, [[-1.15, 0.28], [-0.62, 0.28], [-0.08, 0.28], [0.46, 0.28], [1, 0.28]], offen(-1.6, 1.9, -0.12, -1.3, 0.98, 0.34, -0.86, 0.05), { m: 2.7, g: 1.8, k: 1.25, f: 1.2, kette: [0, 4] }],
    ['saege', 'Kettensäge', 'Rennraupe', 'Klingt auch so. Unten Kette, hinten Spoiler.', 'ketten', 24000, [[-1.12, 0.25], [-0.56, 0.25], [0, 0.25], [0.56, 0.25], [1.12, 0.25]], pkw(-1.6, 1.72, -0.4, -0.5, -1.06, -1.2, -0.72, 0.1, 0.84, 0.08), { m: 1.3, g: 1.45, v: 1.15, k: 1.15, l: 1.1, kette: [0, 4] }],
  ];
  const klasse = { klein: 'pkw', kombi: 'pkw', transporter: 'laster', pickup: 'gelaende', gelaende: 'gelaende', sport: 'pkw' };
  for (const f of KK.FAHRZEUGE) { f.klasse = klasse[f.id]; f.mass = [3.4, -Math.min(...f.huelle.map((p) => -p[1]), -f.kopf[1] - 0.2)]; }
  for (const [id, name, typ, info, kl, preis, rs, form, x] of L) {
    const q = Math.pow(preis / 340000, 0.35), n = (k) => x[k] || 1, masse = x.m || 1.2, lang = form.vl - form.hl, u = x.u || 0.78, summe = rs.reduce((s, r) => s + (r[2] ?? 1), 0);
    const raeder = rs.map(([px, r, a = 1]) => ({ x: px, y: -(u - r), r, a: a / summe }));
    const hebt = u - 0.78; let huelle, kopf;
    if (form.t === 'pkw') { huelle = [[form.hl + 0.06, -form.s], [form.vl - 0.06, -form.s], [form.vl - 0.12, -form.bug - 0.06], [form.hl + 0.04, -form.heck - 0.02]]; kopf = [(form.b + form.c) / 2, -form.dach - 0.2, 0.22]; }
    else if (form.t === 'lkw') { huelle = [[form.hl + 0.06, -form.s], [form.vl - 0.06, -form.s], [form.vl - 0.08, 0.45], [form.hl + 0.04, form.hoch - 0.08]]; kopf = [(form.kab + form.vl - form.nase) / 2 - 0.05, -form.dach - 0.2, 0.22]; }
    else { huelle = [[form.hl + 0.06, -form.s], [form.vl - 0.06, -form.s], [form.vl - 0.12, 0.28], [form.hl + 0.08, 0.36]]; kopf = form.dachY ? [form.sitz[0], -form.dachY - 0.2, 0.22] : [form.sitz[0], -form.sitz[1] + 0.05, 0.24 * form.sitz[2]]; }
    KK.FAHRZEUGE.push({ id, name, typ, info, klasse: kl, preis, tuning: Math.round((1 + 4.5 * Math.pow(preis / 52000, 0.62)) * 10) / 10, masse, traegheit: 0.075 * lang * lang * (form.h > 1.5 ? 1.12 : 1),
      kraft: (4.6 + 4.6 * q) * n('k'), vmax: (13.5 + 15 * q) * n('v'), tank: Math.round((17 + 6 * q) * n('t')), grip: (1.05 + 0.4 * q) * n('g'), luft: (3.7 + 1.1 * q) * n('l') * (lang > 3.8 ? 0.85 : 1), federweg: 0.26 * n('f'),
      raeder, huelle, kopf, form, kette: x.kette, rad: x.rad || 'standard', mass: [Math.max(lang, 2.6), form.h] });
  }
  // Ab Werk mit Spoiler: [x, y des Fußes, Farbe, Grundhöhe]. Nur diese Fahrzeuge können ihn tunen.
  const SPOILER = { sport: [-1.5, -0.4, '#22262d'], rallye: [-1.34, -0.46, '#1d56b8'], wanne: [-1.42, -0.5, '#e3b53a'], coupe: [-1.5, -0.4, '#5661b0'], muscle: [-1.56, -0.4, '#22262d'], hotrod: [-1.42, -0.4, '#ffb01c'], kart: [-1.02, -0.1, '#d93a2b', 0.36], drift: [-1.42, -0.44, '#4ff0d0'], formel: [-1.58, 0.05, '#d93a2b', 0.6], hyper: [-1.6, -0.44, '#1b1f26'], saege: [-1.42, -0.46, '#ff7a1c'] };
  for (const f of KK.FAHRZEUGE) if (SPOILER[f.id]) f.spoiler = SPOILER[f.id];
  KK.KLASSEN = [['alle', 'Alle'], ['pkw', 'Autos'], ['laster', 'Laster und Busse'], ['gelaende', 'Gelände'], ['ketten', 'Ketten'], ['spoiler', 'Mit Spoiler'], ['zwei', 'Zweiräder'], ['offen', 'Offen'], ['verrueckt', 'Verrückt']];
})();
