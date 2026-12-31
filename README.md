# Ridge Rascals

Ein 2D-Fahrspiel mit Hügeln, Federung und Tuning für Handy und Computer. Eigene Fahrzeuge, Strecken, Figuren, Preise und Geräusche; alle Bilder und Töne entstehen im Code.

- **Starten:** `index.html` im Browser öffnen. Kein Build, keine Abhängigkeiten.
- **Steuern:** Pedale auf dem Touchscreen oder Pfeiltasten / A und D, Pause mit P.
- **Umfang:** 57 Fahrzeuge (Autos, Laster, Gelände, Ketten, Zweiräder, Kurioses), 26 Strecken, 5 Figuren.
- **Salto:** In der Luft dreht Gas nach hinten und Bremse nach vorn. Ohne Pedal kommt die Drehung schnell zur Ruhe.
- **Spoiler:** Elf sportliche Fahrzeuge haben einen. Er lässt sich tunen und fällt nach zehn Landungen darauf für den Rest der Fahrt ab.
- **Tuning:** Motor, Reifen, Anpressdruck, Federung, Tank und Kreisel für jedes Fahrzeug, je acht Stufen. Alle Stufen gehören zum Spielstand.
- **Spielstand:** im Browser. Mit dem [Games-Konto](https://github.com/froese-a/games#games-konto) (Figur-Symbol in der Werkstatt) zusätzlich im Konto und damit auf jedem Gerät.
- **Balancing:** `js/daten.js`, `js/flotte.js` und `js/strecken.js` enthalten Fahrzeuge, Strecken, Preise, Tuning und Aufträge.
- **Prüfen:** `node test/bot.js` lässt einen einfachen Fahrer alle Kombinationen fahren (dauert lange). Schneller geht es mit einer Strecke und einem Fahrzeug, zum Beispiel `node test/bot.js mond panzer`. `node test/klang.js` rechnet alle Klänge durch.

| Datei | Inhalt |
| --- | --- |
| `js/daten.js` | Spielwerte und Höhenprofile |
| `js/flotte.js`, `js/strecken.js` | Werte der 51 weiteren Fahrzeuge und 20 weiteren Strecken |
| `js/physik.js` | Fahrphysik, Sprit, Einsammeln, Kunststücke |
| `js/autos.js` | Autos und Figuren |
| `js/flottebild.js` | Zeichnungen der weiteren Fahrzeuge |
| `js/bild.js` | Landschaften |
| `js/streckenbild.js` | Aussehen der weiteren Strecken |
| `js/tacho.js` | Drehzahl, Tempo und Tank im Querformat |
| `js/klang.js` | Klangerzeugung: Motoren, Effekte, Umgebung je Strecke |
| `js/ton.js` | Wiedergabe und Mischung der Klänge |
| `js/stand.js` | Spielstand |
| `js/spiel.js` | Werkstatt, Eingabe, Ablauf |
