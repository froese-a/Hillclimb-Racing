// Rechnet alle Klänge einmal durch: node test/klang.js
for (const n of ['daten', 'strecken', 'flotte', 'klang']) require(`../js/${n}.js`);
const assert = require('node:assert/strict'), { Klang: K, FAHRZEUGE, STRECKEN } = globalThis.KK;
const pruefe = (name, x) => { let hoch = 0, summe = 0; for (const v of x) { assert(Number.isFinite(v), `${name}: keine Zahl`); hoch = Math.max(hoch, Math.abs(v)); summe += v * v; } assert(hoch <= 1.001, `${name}: übersteuert`); assert(Math.sqrt(summe / x.length) > 0.02, `${name}: zu leise`); };
for (const n in K.EFFEKTE) pruefe(n, K.effekt(n));
for (const n in K.SCHLEIFEN) pruefe(n, K.schleife(n));
for (const n in K.MOTOREN) K.motor(n).daten.forEach((x, i) => pruefe(`${n} ${i}`, x));
for (const f of FAHRZEUGE) assert(K.MOTOREN[K.motorVon(f)], `${f.id}: Motor fehlt`);
for (const id in K.GRUSS) assert(K.EFFEKTE[K.GRUSS[id]] && FAHRZEUGE.some((f) => f.id === id), id);
for (const id in K.FAEHRT_MIT) assert(FAHRZEUGE.some((f) => f.id === id), id);
for (const s of STRECKEN) { const [boden, grund, , rufe] = K.STRECKEN[s.id]; assert(K.SCHLEIFEN[boden] && (!grund || K.SCHLEIFEN[grund]) && rufe.every((r) => K.EFFEKTE[r]), `${s.id}: Umgebung unvollständig`); }
console.log('Alle Klänge in Ordnung');
