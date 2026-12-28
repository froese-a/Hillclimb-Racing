// Spielstand: liegt im Browser und, wenn das Spiel als Claude-Artifact läuft, zusätzlich privat im Konto des Spielers.
(() => {
  const KK = (globalThis.KK ||= {}), NAME = 'kraxelkiste.v1';
  const neu = () => ({ v: 2, konto: 0, gesamt: 0, zug: 0, fz: 'klein', figur: 'rico', strecke: 'alm', ton: true, fahrzeuge: { klein: {} }, strecken: { alm: { rekord: 0, etappe: 0 } }, auftrag: { stufen: {}, aktiv: ['weit', 'korken', 'kannen'] } });
  // Stände aus der ersten Version (Kraxelkiste) übernehmen: jedes alte Fahrzeug wird zum Auto derselben Preisklasse
  const UMZUG = { kiste: 'klein', roller: 'kombi', trudl: 'transporter', wanne: 'pickup', kaefer: 'gelaende', sofa: 'sport' };
  const heben = (s) => { if (s && !KK.FIGUREN.some((f) => f.id === s.figur)) s.figur = 'rico'; if (s?.v === 1 && s.fahrzeuge) { s.fahrzeuge = Object.fromEntries(Object.entries(s.fahrzeuge).map(([k, v]) => [UMZUG[k] || k, v])); s.fz = UMZUG[s.fz] || s.fz; s.v = 2; } return s; };
  const ok = (s) => s && s.v === 2 && Number.isFinite(s.konto) && s.fahrzeuge?.klein && s.strecken?.alm && s.auftrag?.aktiv?.length === 3 && s.fahrzeuge[s.fz] && s.strecken[s.strecke];
  let doc = null, offen = false, laeuft = false;
  const lies = () => { try { const s = heben(JSON.parse(localStorage.getItem(NAME))); return ok(s) ? s : null; } catch { return null; } };
  const S = (KK.Stand = { d: lies() || neu(),
    // false, wenn der Browser nichts behalten kann, etwa im privaten Modus mancher Browser
    speicherbar: (() => { try { localStorage.setItem(NAME + '.probe', '1'); const ok = localStorage.getItem(NAME + '.probe') === '1'; localStorage.removeItem(NAME + '.probe'); return ok; } catch { return false; } })(),
    // zug zählt jede Änderung mit; der weiter gespielte Stand gewinnt beim Abgleich
    sichern() { if (globalThis.GamesKonto?.ruht) return; S.d.zug++; try { localStorage.setItem(NAME, JSON.stringify(S.d)); globalThis.GamesKonto?.gespeichert(); } catch {} offen = true; schiebe(); },
    // Games-Konto: eine Anmeldung für alle Spiele. Die Datei kommt von der Games-Seite und fehlt ohne Internet.
    games(beiAenderung) {
      globalThis.GamesKonto?.spiel({
        id: 'ridge-rascals', schluessel: NAME, beiAenderung,
        beschreibe: (s) => { const n = Object.keys(s.fahrzeuge).length; return `${s.konto.toLocaleString('de-DE')} Taler und ${n} ${n === 1 ? 'Fahrzeug' : 'Fahrzeuge'}`; },
        lohnt: (s) => s.gesamt > 0 || Object.keys(s.fahrzeuge).length > 1,
      });
    },
    async verbinden(neuGeladen) {
      try {
        const cl = globalThis.claude; if (!cl?.use) return;
        const [db, user] = await Promise.all([cl.use('db'), cl.use('user')]); if (!db || !user) return;
        const id = await user.id(); if (!id) return;
        S.speicherbar = true;
        const ref = db.doc(`data/users/${id}/spielstand`), snap = await ref.get();
        if (snap.metadata?.fromCache) return;
        const fern = snap.exists ? heben(JSON.parse(JSON.stringify(snap.data()))) : null;
        doc = ref;
        if (ok(fern) && fern.zug > S.d.zug) { S.d = fern; try { localStorage.setItem(NAME, JSON.stringify(fern)); } catch {} neuGeladen(); }
        else if (S.d.zug > (fern?.zug || 0)) { offen = true; schiebe(); }
      } catch (e) { console.warn('Kein Abgleich mit dem Konto', e); }
    } });
  // Bittet den Browser, den Stand nicht automatisch aufzuräumen
  try { navigator.storage?.persist?.().catch(() => {}); } catch {}
  async function schiebe() {
    if (!doc || laeuft) return; laeuft = true;
    while (offen) { offen = false; try { await doc.set(JSON.parse(JSON.stringify(S.d))); } catch (e) { console.warn('Speichern im Konto fehlgeschlagen', e); break; } await new Promise((r) => setTimeout(r, 1500)); }
    laeuft = false;
  }
})();
