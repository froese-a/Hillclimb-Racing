# Gerda gibt Gas

Ein 2D-Fahrspiel mit Hügeln, Federung und Tuning für Handy und Computer. Eigene Fahrzeuge, Strecken, Figuren, Preise und Geräusche; alle Bilder und Töne entstehen im Code.

- **Starten:** `index.html` im Browser öffnen. Kein Build, keine Abhängigkeiten.
- **Steuern:** Pedale auf dem Touchscreen oder Pfeiltasten / A und D, Pause mit P.
- **Balancing:** `js/daten.js` enthält Fahrzeuge, Strecken, Preise, Tuning und Aufträge.
- **Prüfen:** `node test/bot.js` lässt einen einfachen Fahrer alle Kombinationen fahren.

| Datei | Inhalt |
| --- | --- |
| `js/daten.js` | Spielwerte und Höhenprofile |
| `js/physik.js` | Fahrphysik, Sprit, Einsammeln, Kunststücke |
| `js/autos.js` | Autos und Fahrerin Gerda |
| `js/bild.js` | Landschaften |
| `js/ton.js` | Geräusche |
| `js/stand.js` | Spielstand |
| `js/spiel.js` | Werkstatt, Eingabe, Ablauf |
