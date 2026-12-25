// Lässt einen einfachen Fahrer jede Strecke fahren: node test/bot.js [Strecke] [Fahrzeug]
require('../js/daten.js'); require('../js/strecken.js'); require('../js/flotte.js'); require('../js/physik.js');
const { STRECKEN, FAHRZEUGE, TEILE, Fahrt } = globalThis.KK;
const alle = (n) => Object.fromEntries(TEILE.map((t) => [t.id, n]));
const norm = (a) => Math.atan2(Math.sin(a), Math.cos(a));
globalThis.fahre = (s, f, n, max = 400) => {
  const r = new Fahrt(s, f, alle(n)); let g = 0, b = 0;
  for (let i = 0; i < max * 240 && !r.ende; i++) {
    if (i % 12 === 0) {
      const luft = r.raeder.every((q) => !q.kontakt), ziel = Math.atan(r.boden.steigung(r.x + (luft ? r.vx * 0.5 : 0.5)));
      const e = norm(r.a + r.va * 0.35 - ziel);
      g = luft ? e < -0.12 : e < 0.45; b = luft ? e > 0.12 : e > 0.8 || r.vx > 17;
      if (b) g = 0;
    }
    r.schritt(1 / 240, !!g, !!b);
    if (![r.x, r.y, r.a, r.vx].every(Number.isFinite)) throw Error('NaN');
  }
  return r;
};
if (require.main === module) for (const s of STRECKEN) for (const f of FAHRZEUGE) if ([s.id, undefined].includes(process.argv[2]) && [f.id, undefined].includes(process.argv[3]))
  console.log(s.id.padEnd(11), f.id.padEnd(12), [0, 4, 8].map((n) => { const r = fahre(s, f, n); return `${Math.round(r.weite)}m ${r.korken}k ${Math.round(r.zeit)}s ${r.ende || 'läuft'}`.padEnd(28); }).join('| '));
