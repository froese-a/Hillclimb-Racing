// Spielt die Klänge aus klang.js ab. iOS erlaubt Ton erst nach einer Berührung, deshalb entsteht der AudioContext beim ersten Antippen.
// Aufbau: Motor, Fahrgeräusche, Effekte und Umgebung laufen in die Gesamtlautstärke und durch einen Begrenzer, damit nichts übersteuert.
(() => {
  const KK = (globalThis.KK ||= {}), K = KK.Klang, { min, max, pow, abs } = Math, begrenzt = (v) => min(1, max(0, v));
  const LAUT = 0.85, PUFFER = new Map(), fertig = new Map();
  let ac, haupt, fx, fahrtBus, umBus, motor, fahrt, luft, ort = null, ortLaut = 1, naechsterRuf = 0, geweckt = -1e9, probe, zuletzt = 0, stossBis = 0, war = {};

  // --- Puffer: erst rechnen, dann als AudioBuffer behalten
  const rechne = (art, name) => { const id = `${art}/${name}`; if (!fertig.has(id)) fertig.set(id, K[art](name)); return fertig.get(id); };
  const puffer = (daten, rate) => { const b = ac.createBuffer(1, daten.length, rate); b.getChannelData(0).set(daten); return b; };
  const hole = (art, name) => { const id = `${art}/${name}`; let b = PUFFER.get(id); if (!b) { const d = rechne(art, name); b = art === 'motor' ? { ...d, daten: null, puffer: d.daten.map((x) => puffer(x, K.MOTOR_RATE)) } : puffer(d, K.RATE); PUFFER.set(id, b); fertig.delete(id); } return b; };
  // Häufige Klänge in Ruhe vorbereiten, damit während der Fahrt nichts ruckelt
  const liste = []; let laeuft = false;
  const weiter = () => { const q = liste.shift(); if (!q) { laeuft = false; return; } if (!PUFFER.has(q.join('/'))) { if (ac) hole(...q); else rechne(...q); } setTimeout(weiter, 25); };
  const vorbereiten = (...neu) => { liste.push(...neu); if (!laeuft) { laeuft = true; setTimeout(weiter, 25); } };

  const verstaerker = (wert, ziel) => { const g = ac.createGain(); g.gain.value = wert; g.connect(ziel); return g; };
  const dauerton = (name, ziel) => { const s = ac.createBufferSource(), g = verstaerker(0, ziel); s.buffer = hole('schleife', name); s.loop = true; s.connect(g); s.start(0, Math.random() * s.buffer.duration); return { s, g, name }; };
  // Regler nur anfassen, wenn sich hörbar etwas ändert. Sonst sammeln sich in Safari tausende Einträge an
  const stelle = (p, wert, zeit = 0.05) => { const alt = p.zuletzt; if (alt !== undefined && abs(alt - wert) <= max(abs(alt), 0.004) * 0.006) return; p.zuletzt = wert; p.setTargetAtTime(wert, ac.currentTime, zeit); };
  const aus = (knoten, g, zeit = 0.08) => { if (!g) return; const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, zeit); for (const k of knoten) try { k.stop(t + zeit * 6); } catch {} };

  // Direkt nach dem Antippen ist der Ton noch am Aufwachen, die Klänge starten dann sofort danach
  const wach = () => ac.state === 'running' || performance.now() - geweckt < 500;
  const spiel = (name, laut = 0.5, { rate = 1, ab = 0, seite = 0, ziel = fx } = {}) => {
    if (!ac || !T.an || !wach()) return;
    const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + ab; s.buffer = hole('effekt', name); s.playbackRate.value = rate; g.gain.value = laut; s.connect(g);
    if (seite && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = seite; g.connect(p).connect(ziel || fx); } else g.connect(ziel || fx);
    s.start(t);
  };

  // --- Motor: drei Schleifen für niedrige, mittlere und hohe Drehzahl laufen im Gleichtakt und werden überblendet
  const baueMotor = (fz, ziel) => {
    const name = K.motorVon(fz), m = hole('motor', name), t = ac.currentTime + 0.02, summe = verstaerker(0, ziel), tief = ac.createBiquadFilter(); tief.type = 'lowpass'; tief.frequency.value = 700; tief.Q.value = 0.5; tief.connect(summe);
    // Gleicher Motor, anderes Fahrzeug: jedes klingt ein wenig anders, schwere etwas tiefer
    const eigen = KK.hash([...fz.id].reduce((s, b) => s * 31 + b.charCodeAt(0), 7) | 0), stimmung = (0.93 + 0.14 * eigen) * pow(max(0.6, fz.masse), -0.05);
    const lagen = m.puffer.map((b) => { const s = ac.createBufferSource(), g = verstaerker(0, tief); s.buffer = b; s.loop = true; s.connect(g); s.start(t); return { s, g, spiele: b.duration / (12 * 120) }; });
    let pfeifen; if (m.turbo) { const o = ac.createOscillator(), g = verstaerker(0, ziel); o.type = 'sine'; o.frequency.value = 2000; o.connect(g); o.start(t); pfeifen = { o, g }; }
    const M = { m, name, summe, lagen, last: 0, druck: 0,
      // q: 0 Leerlauf, 1 Höchstdrehzahl. last: 0 vom Gas, 1 Vollgas
      setze(q, last, laut, zeit = 0.04) {
        const [a, , c] = m.stufen, upm = a + (c - a) * max(-0.6 * a / (c - a), q), lage = max(0, min(2, (2 * Math.log(max(1, upm) / a)) / Math.log(c / a)));
        lagen.forEach((l, i) => { stelle(l.s.playbackRate, upm * l.spiele * stimmung, zeit); stelle(l.g.gain, max(0, 1 - abs(lage - i)), zeit); });
        stelle(tief.frequency, (m.art ? 1800 : 620) + 1500 * q + last * 4200, 0.07); stelle(summe.gain, laut * (0.3 + 0.14 * q + 0.34 * last), 0.05);
        if (pfeifen) { M.druck += (last * q - M.druck) * 0.06; stelle(pfeifen.o.frequency, 1900 + 4300 * M.druck, 0.05); stelle(pfeifen.g.gain, laut * m.turbo * 0.03 * M.druck, 0.05); }
      },
      stopp(zeit) { aus([...lagen.map((l) => l.s)], summe, zeit); if (pfeifen) aus([pfeifen.o], pfeifen.g, zeit); } };
    return M;
  };
  const beendeFahrt = () => { if (!fahrt) return; motor.stopp(); for (const d of fahrt) aus([d.s], d.g); fahrt = motor = null; };

  // --- Umgebung der Strecke
  const baueOrt = () => {
    if (!ac || !ort) return; const [, grund] = K.STRECKEN[ort] || [];
    if (luft && luft.ort !== ort) { if (luft.d) aus([luft.d.s], luft.d.g, 0.3); luft = null; }
    if (!luft) { luft = { ort, d: grund ? dauerton(grund, umBus) : null }; naechsterRuf = ac.currentTime + 0.8 + Math.random() * 1.5; }
    if (luft.d) stelle(luft.d.g.gain, K.STRECKEN[ort][2] * 0.3 * ortLaut, 0.5);
  };
  const rufe = () => {
    if (!luft || ac.currentTime < naechsterRuf) return; const [, , , namen, abstand] = K.STRECKEN[ort];
    naechsterRuf = ac.currentTime + abstand * (0.5 + Math.random());
    spiel(namen[Math.floor(Math.random() * namen.length)], (0.1 + 0.12 * Math.random()) * ortLaut, { rate: 0.94 + Math.random() * 0.12, seite: Math.random() * 1.4 - 0.7, ziel: umBus });
  };

  const TONLEITER = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  const T = (KK.Ton = { an: true,
    // Bei jeder Berührung aufgerufen: anlegen oder nach Anruf, Sperrbildschirm und App-Wechsel wieder aufwecken
    start() {
      if (!T.an) return; geweckt = performance.now();
      if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return;
      try {
        ac = new AC(); const b = ac.createDynamicsCompressor(); b.threshold.value = -10; b.knee.value = 8; b.ratio.value = 10; b.attack.value = 0.003; b.release.value = 0.18; b.connect(ac.destination);
        haupt = verstaerker(LAUT, b); fx = verstaerker(1, haupt); fahrtBus = verstaerker(1, haupt); umBus = verstaerker(1, haupt);
        if (ac.state !== 'running') ac.resume().catch(() => {});
        baueOrt();
      } catch { ac = null; }
    },
    setze(an) { T.an = an; if (an) T.start(); if (!ac) return; haupt.gain.setTargetAtTime(an ? LAUT : 0, ac.currentTime, 0.03); if (!an) setTimeout(() => { if (!T.an) ac.suspend().catch(() => {}); }, 250); },
    schlafe() { if (ac) ac.suspend().catch(() => {}); },
    wache() { if (ac && T.an) ac.resume().catch(() => {}); },
    vorbereiten,

    umgebung(strecke, laut = 1) { ort = strecke.id; ortLaut = laut; if (ac) baueOrt(); else vorbereiten(...[K.STRECKEN[ort]?.[1]].filter(Boolean).map((n) => ['schleife', n])); vorbereiten(...(K.STRECKEN[ort]?.[3] || []).map((n) => ['effekt', n])); },

    // Fahrt beginnt: Anlasser, dann springt der Motor an
    losfahren(fz, strecke) {
      T.umgebung(strecke, 1); if (!ac) return; T.probeAus(); beendeFahrt();
      const boden = K.STRECKEN[strecke.id]?.[0] || 'rollen', rutsch = boden === 'glatt' && strecke.grip > 0.9 ? 'quietschen' : 'rutschen';
      motor = baueMotor(fz, fahrtBus); fahrt = [dauerton(boden, fahrtBus), dauerton(rutsch, fahrtBus), dauerton('fahrtwind', fahrtBus)]; if (fz.kette) fahrt.push(dauerton('kette', fahrtBus));
      stelle(fahrtBus.gain, 1, 0.02); const strom = !!motor.m.art; war = { ab: ac.currentTime + (strom ? 0.1 : 0.34), gang: 1, gas: false, knapp: 1, q: 0, masse: fz.masse };
      if (!strom) spiel('anlasser', 0.3, { rate: 1.12 - 0.12 * min(2.5, fz.masse) });
      if (K.GRUSS[fz.id]) spiel(K.GRUSS[fz.id], 0.22, { ab: 0.45 });
    },
    // In jedem Bild: dreh ist die Drehzahl des Tachos (900 bis 7600)
    fahre(f, dreh, gang, gas) {
      if (!ac) return; rufe(); const t = ac.currentTime; if (!fahrt || t - zuletzt < 0.028) return; zuletzt = t;
      const v = Math.hypot(f.vx, f.vy), an = t > war.ab, voll = gas && f.sprit > 0 && !f.ende, q = begrenzt((dreh - 900) / 6700); motor.last += ((voll ? 1 : 0) - motor.last) * 0.35;
      const laeuft = f.sprit > 0 && !f.ende, laut = !an ? 0 : laeuft ? 1 : begrenzt((dreh - 250) / 900), m = motor.m;
      motor.setze(laeuft ? q : (dreh - 900) / 6700, motor.last, laut * (war.schaltet > t ? 0.45 : 1));
      if (an && laeuft && !m.art) {
        if (gang !== war.gang && v > 2) { if (gang > war.gang && gas) { war.schaltet = t + 0.07; spiel('schalten', 0.1); if (m.knallt && Math.random() < m.knallt * 0.5) spiel('knall', 0.16, { rate: 0.9 + Math.random() * 0.3, ab: 0.03 }); } }
        if (war.gas && !voll && war.q > 0.45) { if (m.turbo) spiel('ablassen', 0.12 * m.turbo); if (m.knallt) for (let i = 0; i < 3; i++) if (Math.random() < m.knallt * 0.55) spiel('knall', 0.1 + Math.random() * 0.12, { rate: 0.85 + Math.random() * 0.5, ab: 0.06 + i * 0.09 + Math.random() * 0.04 }); }
      }
      war.gang = gang; war.gas = voll; war.q = q;
      const auf = f.raeder.filter((r) => r.kontakt), rutsch = auf.reduce((s, r) => max(s, r.schlupf), 0), [rollt, rutscht, wind, kette] = fahrt, boden = auf.length / f.raeder.length;
      stelle(rollt.g.gain, boden ? pow(begrenzt(v / 24), 0.8) * (0.3 + 0.25 * boden) : 0, 0.05); stelle(rollt.s.playbackRate, 0.65 + 0.6 * begrenzt(v / 30), 0.1);
      stelle(rutscht.g.gain, begrenzt((rutsch - 1.5) / 9) * (rutscht.name === 'quietschen' ? 0.26 : 0.42), 0.04); stelle(rutscht.s.playbackRate, 0.85 + 0.3 * begrenzt(rutsch / 14), 0.08);
      stelle(wind.g.gain, pow(begrenzt((v - 5) / 28), 1.4) * (boden ? 0.5 : 0.8), 0.12); stelle(wind.s.playbackRate, 0.7 + 0.7 * begrenzt(v / 32), 0.15);
      if (kette) { stelle(kette.g.gain, begrenzt(v / 7) * (boden ? 0.32 : 0.14), 0.06); stelle(kette.s.playbackRate, 0.35 + min(1.5, v / 11), 0.08); }
      // Sprit wird knapp: zwei kurze Warnungen
      for (const grenze of [0.25, 0.1]) if (f.sprit < grenze && war.knapp > grenze && laeuft) { spiel('knapp', 0.2); } war.knapp = f.sprit;
    },
    menueTakt() { if (ac && ac.state === 'running') rufe(); },
    stille() { if (!ac) return; stelle(fahrtBus.gain, 0, 0.05); if (luft?.d) stelle(luft.d.g.gain, 0, 0.15); },
    weiter() { if (!ac) return; stelle(fahrtBus.gain, 1, 0.05); baueOrt(); },
    menue(strecke) { if (ac) beendeFahrt(); T.umgebung(strecke, 0.6); if (ac) baueOrt(); },

    // Kurzer Gasstoß in der Garage
    probe(fz, ab = 0) {
      if (!ac || !T.an || !wach()) return; T.probeAus(); const g = verstaerker(0.55, haupt), M = (probe = baueMotor(fz, g)); M.uhren = [];
      const plan = (s, q, last, laut, zeit) => M.uhren.push(setTimeout(() => { if (probe === M) M.setze(q, last, laut, zeit); }, (ab + s) * 1000));
      plan(0.02, 0.02, 0.2, 1, 0.03); plan(0.22, 0.6, 1, 1, 0.09); plan(0.55, 0.05, 0, 0.9, 0.16); M.uhren.push(setTimeout(() => { if (probe === M) T.probeAus(); }, (ab + 1.1) * 1000));
    },
    probeAus() { if (!probe) return; probe.uhren.forEach(clearTimeout); probe.stopp(0.12); probe = null; },

    // --- Einzelne Ereignisse
    taler(n, gross) { if (gross) return spiel('talerGross', 0.34); spiel('taler', 0.27, { rate: pow(2, TONLEITER[min(10, n)] / 12) * 0.84 }); },
    kanne() { war.knapp = 1; spiel('kanne', 0.42); },
    trick(text) { /Salto/.test(text) ? spiel('salto', 0.42) : spiel('trick', 0.32); },
    etappe() { spiel('etappe', 0.38); },
    auftrag() { spiel('auftrag', 0.32, { ab: 0.15 }); },
    stoss(s) { if (!ac || ac.currentTime < stossBis) return; stossBis = ac.currentTime + 0.1; const k = begrenzt((s - 3) / 9), rate = (0.94 + Math.random() * 0.12) * pow(war.masse || 1, -0.22); spiel(s > 8.5 ? 'aufprall' : 'stoss', 0.16 + 0.5 * k, { rate }); },
    spoiler(rest) { rest > 0 ? spiel('kratzer', 0.3) : spiel('abriss', 0.45); },
    ende(grund) { if (grund === 'kopf') spiel('crash', 0.6); else if (grund === 'sprit') spiel('leer', 0.4); else spiel('kratzer', 0.35, { rate: 0.7 }); },
    ergebnis(rekord) { if (luft?.d) stelle(luft.d.g.gain, K.STRECKEN[ort][2] * 0.12, 0.3); rekord ? spiel('rekord', 0.45) : spiel('schluss', 0.28); },
    klick() { spiel('klick', 0.2); },
    figur() { spiel('figur', 0.3); },
    kauf() { spiel('kauf', 0.42); },
    schraube() { spiel('schraube', 0.32); spiel('kauf', 0.16, { ab: 0.3 }); },
  });
  setTimeout(() => vorbereiten(...['klick', 'anlasser', 'taler', 'stoss', 'talerGross', 'kanne', 'trick', 'aufprall', 'salto', 'schalten', 'knall', 'ablassen', 'crash', 'leer', 'etappe', 'schluss', 'knapp', 'auftrag', 'rekord', 'kratzer', 'abriss', 'kauf', 'schraube', 'figur'].map((n) => ['effekt', n]), ...['rollen', 'weich', 'rutschen', 'fahrtwind'].map((n) => ['schleife', n])), 700);
})();
