// Armaturenbrett fürs Querformat: Drehzahl, Tempo und Tank. Gezeichnet wird in 300 x 116 Einheiten.
(() => {
  const KK = (globalThis.KK ||= {}), { kreis, kasten, linie, poly, lauf } = KK.Z, B = 300, H = 116;
  // Zeiger laufen von links unten über oben nach rechts unten
  const VON = Math.PI * 0.78, BIS = Math.PI * 2.22, winkel = (q) => VON + (BIS - VON) * Math.min(1.02, Math.max(0, q));
  const bogen = (c, x, y, r, a, b, farbe, breite) => { c.beginPath(); c.arc(x, y, r, a, b); c.strokeStyle = farbe; c.lineWidth = breite; c.lineCap = 'butt'; c.stroke(); };
  const text = (c, t, x, y, g, farbe) => { c.fillStyle = farbe; c.font = `${g}px "Lilita One",Nunito,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y); };
  const UHR = { dreh: [60, 58, 50], tempo: [240, 58, 50], tank: [150, 46, 25] };
  // Gänge als Anteil am Endtempo; die Drehzahl steigt in jedem Gang bis zum roten Bereich
  const GANG = [0, 0.2, 0.38, 0.58, 0.8, 1.06];

  const zifferblatt = (c, [x, y, r], max, schritt, rot, teiler = 1) => {
    kreis(c, x, y, r + 5, lauf(c, y - r, y + r, '#f7fafc', '#8d98a6')); kreis(c, x, y, r + 2, lauf(c, y - r, y + r, '#0f1a22', '#243641'));
    if (rot) bogen(c, x, y, r - 3, winkel(rot), winkel(1), '#f2452d', 5);
    for (let v = 0; v <= max; v += schritt / 2) { const a = winkel(v / max), gross = v % schritt === 0, k = Math.cos(a), s = Math.sin(a), i = r - (gross ? 9 : 5); linie(c, [[x + k * i, y + s * i], [x + k * (r - 1), y + s * (r - 1)]], '#fff', gross ? 2 : 1); if (gross) text(c, v / teiler, x + k * (r - 16), y + s * (r - 16), 9.5, '#dfe9ee'); }
  };
  const zeiger = (c, [x, y, r], q) => { const a = winkel(q), k = Math.cos(a), s = Math.sin(a); poly(c, '#ff5a3c', [[x - k * 8 - s * 2.6, y - s * 8 + k * 2.6], [x + k * (r - 6), y + s * (r - 6)], [x - k * 8 + s * 2.6, y - s * 8 - k * 2.6]]); kreis(c, x, y, 5.5, '#f7fafc'); kreis(c, x, y, 3, '#59616e'); };

  KK.Tacho = class {
    constructor(el) { this.el = el; this.c = el.getContext('2d'); this.grund = document.createElement('canvas'); this.stand = ''; }
    start(fahrt) { this.max = Math.ceil((fahrt.w.vmax * 3.6 * 1.25) / 40) * 40; this.dreh = 0; this.tempo = 0; this.tank = 1; this.gang = 1; this.stand = ''; }
    // Einmal je Größe und Fahrzeug zeichnen, danach nur noch Zeiger
    hintergrund(b, h) {
      const g = this.grund; g.width = b; g.height = h; const c = g.getContext('2d'); c.scale(b / B, b / B);
      kasten(c, 4, 22, B - 8, H - 24, 20, lauf(c, 22, H, '#2c4854', '#142a34')); 
      zifferblatt(c, UHR.dreh, 8, 1, 6.6 / 8); zifferblatt(c, UHR.tempo, this.max, this.max > 160 ? 40 : 20);
      const [x, y, r] = UHR.tank; kreis(c, x, y, r + 4, lauf(c, y - r, y + r, '#f7fafc', '#8d98a6')); kreis(c, x, y, r + 1.5, '#13212a'); bogen(c, x, y, r - 3, winkel(0), winkel(0.25), '#f2452d', 4); bogen(c, x, y, r - 3, winkel(0.25), winkel(1), '#36c878', 4);
      text(c, 'E', x - 13, y + 17, 9, '#fff'); text(c, 'F', x + 13, y + 17, 9, '#fff');
      text(c, 'x 1000', UHR.dreh[0], UHR.dreh[1] - 15, 7.5, '#a9bcc6'); text(c, 'km/h', UHR.tempo[0], UHR.tempo[1] + 38, 9, '#a9bcc6'); text(c, 'U/min', UHR.dreh[0], UHR.dreh[1] + 38, 9, '#a9bcc6');
    }
    // Gang und Drehzahl, auch für den Motorklang. Läuft deshalb auch im Hochformat mit
    rechne(f, gas, dt) {
      const rad = Math.max(...f.raeder.map((q) => (q.a > 0 ? Math.abs(q.om * q.r) : 0))) / f.w.vmax, an = f.sprit > 0 && !f.ende;
      while (this.gang < 5 && rad > GANG[this.gang]) this.gang++; while (this.gang > 1 && rad < GANG[this.gang - 1] - 0.05) this.gang--;
      const unten = GANG[this.gang - 1] * 0.55, soll = an ? Math.min(7600, 900 + 6300 * Math.max(0, (rad - unten) / (GANG[this.gang] - unten)) + (gas ? 500 : 0)) : 0;
      const w = (s) => 1 - Math.exp(-dt * s);
      this.dreh += (soll - this.dreh) * w(12);
    }
    zeige(f, gas, dt) {
      this.rechne(f, gas, dt);
      const el = this.el, b = el.clientWidth; if (!b) return; // im Hochformat ausgeblendet
      const r = Math.min(2, devicePixelRatio || 1), W = Math.round(b * r), Hoehe = Math.round((W * H) / B), stand = `${W}/${this.max}/${document.fonts?.status}`;
      if (stand !== this.stand) { this.stand = stand; el.width = W; el.height = Hoehe; this.hintergrund(W, Hoehe); }
      const w = (s) => 1 - Math.exp(-dt * s);
      this.tempo += (Math.hypot(f.vx, f.vy) * 3.6 - this.tempo) * w(14); this.tank += (f.sprit - this.tank) * w(8);
      const c = this.c; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, Hoehe); c.drawImage(this.grund, 0, 0); c.scale(W / B, W / B);
      zeiger(c, UHR.dreh, this.dreh / 8000); zeiger(c, UHR.tempo, this.tempo / this.max); zeiger(c, UHR.tank, this.tank);
      text(c, Math.round(this.dreh / 50) * 50, UHR.dreh[0], UHR.dreh[1] + 23, 15, '#fff'); text(c, Math.round(this.tempo), UHR.tempo[0], UHR.tempo[1] + 22, 19, '#fff');
      const knapp = f.sprit < 0.25, blink = knapp && Math.sin(f.zeit * 9) > -0.2; kasten(c, 121, 84, 58, 19, 7, blink ? '#f2452d' : '#0f1a22'); text(c, f.sprit <= 0 ? 'Leer' : `Tank ${Math.round(f.sprit * 100)} %`, 150, 94, 10.5, '#fff');
      kreis(c, 105, 100, 8, '#0f1a22'); text(c, this.gang, 105, 100.5, 11, '#ffc42e');
    }
  };
})();
