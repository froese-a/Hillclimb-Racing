// Spielstand: liegt im Browser und, wenn das Spiel als Claude-Artifact läuft, zusätzlich privat im Konto des Spielers.
(() => {
  const KK = (globalThis.KK ||= {}), NAME = 'kraxelkiste.v1';
  const neu = () => ({ v: 1, konto: 0, gesamt: 0, zug: 0, fz: 'kiste', strecke: 'alm', ton: true, fahrzeuge: { kiste: {} }, strecken: { alm: { rekord: 0, etappe: 0 } }, auftrag: { stufen: {}, aktiv: ['weit', 'korken', 'kannen'] } });
  const ok = (s) => s && s.v === 1 && Number.isFinite(s.konto) && s.fahrzeuge?.kiste && s.strecken?.alm && s.auftrag?.aktiv?.length === 3 && s.fahrzeuge[s.fz] && s.strecken[s.strecke];
  let doc = null, offen = false, laeuft = false;
  const lies = () => { try { const s = JSON.parse(localStorage.getItem(NAME)); return ok(s) ? s : null; } catch { return null; } };
  const S = (KK.Stand = { d: lies() || neu(),
    // zug zählt jede Änderung mit; der weiter gespielte Stand gewinnt beim Abgleich
    sichern() { S.d.zug++; try { localStorage.setItem(NAME, JSON.stringify(S.d)); } catch {} offen = true; schiebe(); },
    async verbinden(neuGeladen) {
      try {
        const cl = globalThis.claude; if (!cl?.use) return;
        const [db, user] = await Promise.all([cl.use('db'), cl.use('user')]); if (!db || !user) return;
        const id = await user.id(); if (!id) return;
        const ref = db.doc(`data/users/${id}/spielstand`), snap = await ref.get();
        if (snap.metadata?.fromCache) return;
        const fern = snap.exists ? JSON.parse(JSON.stringify(snap.data())) : null;
        doc = ref;
        if (ok(fern) && fern.zug > S.d.zug) { S.d = fern; try { localStorage.setItem(NAME, JSON.stringify(fern)); } catch {} neuGeladen(); }
        else if (S.d.zug > (fern?.zug || 0)) { offen = true; schiebe(); }
      } catch (e) { console.warn('Kein Abgleich mit dem Konto', e); }
    } });
  async function schiebe() {
    if (!doc || laeuft) return; laeuft = true;
    while (offen) { offen = false; try { await doc.set(JSON.parse(JSON.stringify(S.d))); } catch (e) { console.warn('Speichern im Konto fehlgeschlagen', e); break; } await new Promise((r) => setTimeout(r, 1500)); }
    laeuft = false;
  }
})();
