// Alle Geräusche werden mit WebAudio erzeugt. Start erst nach einer Berührung, sonst bleibt iOS stumm.
(() => {
  const KK = (globalThis.KK ||= {});
  let ac, haupt, osz, osz2, filter, motorG;
  const T = (KK.Ton = { an: true,
    start() {
      if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return;
      try {
        ac = new AC(); haupt = ac.createGain(); haupt.gain.value = T.an ? 0.5 : 0; haupt.connect(ac.destination);
        filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 400; motorG = ac.createGain(); motorG.gain.value = 0; filter.connect(motorG).connect(haupt);
        osz = ac.createOscillator(); osz.type = 'sawtooth'; osz2 = ac.createOscillator(); osz2.type = 'square'; osz.connect(filter); osz2.connect(filter); osz.start(); osz2.start();
      } catch { ac = null; }
    },
    setze(an) { T.an = an; if (ac) haupt.gain.setTargetAtTime(an ? 0.5 : 0, ac.currentTime, 0.02); },
    motor(dreh, gas, masse) { if (!ac) return; const t = ac.currentTime, f = (34 + dreh * 80) / Math.sqrt(masse); osz.frequency.setTargetAtTime(f, t, 0.05); osz2.frequency.setTargetAtTime(f * 0.502, t, 0.05); filter.frequency.setTargetAtTime(gas ? 900 : 320, t, 0.06); motorG.gain.setTargetAtTime(gas ? 0.2 : 0.09, t, 0.05); },
    stille() { if (ac) motorG.gain.setTargetAtTime(0, ac.currentTime, 0.08); },
    pieps(f, dauer = 0.09, typ = 'triangle', laut = 0.25, ziel = f, ab = 0) { if (!ac) return; const t = ac.currentTime + ab, o = ac.createOscillator(), g = ac.createGain(); o.type = typ; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(ziel, t + dauer); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.001, t + dauer); o.connect(g).connect(haupt); o.start(t); o.stop(t + dauer + 0.02); },
    korken(n) { T.pieps(780 + 55 * Math.min(10, n), 0.08); },
    kanne() { [330, 440, 590].forEach((f, i) => T.pieps(f, 0.13, 'triangle', 0.3, f * 1.05, i * 0.07)); },
    trick() { [520, 660, 880].forEach((f, i) => T.pieps(f, 0.12, 'square', 0.1, f, i * 0.06)); },
    stoss(s) { T.pieps(110, 0.14, 'sine', Math.min(0.6, s * 0.06), 45); },
    aus() { T.pieps(300, 0.6, 'sawtooth', 0.2, 70); },
    kauf() { [440, 554, 660, 880].forEach((f, i) => T.pieps(f, 0.14, 'triangle', 0.3, f, i * 0.08)); },
  });
})();
