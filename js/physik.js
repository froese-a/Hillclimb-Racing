// Fahrphysik ohne jede Darstellung, damit sie auch in Node getestet werden kann. y zeigt nach oben.
(() => {
  const KK = (globalThis.KK ||= {});
  const RASTER = 0.25;

  // Gelände: Höhenprofil wird einmal abgetastet und leicht geglättet
  class Gelaende {
    constructor(strecke) { this.s = strecke; this.h = []; }
    probe(i) {
      if (i < 0) { const x = i * RASTER, w = -4 - x; return w > 0 ? w * w * 0.7 : 0; }
      let v = this.h[i];
      if (v === undefined) {
        const x = i * RASTER, f = this.s.hoehe;
        v = this.h[i] = (f(x - 0.5) + 2 * f(x - 0.25) + 2 * f(x) + 2 * f(x + 0.25) + f(x + 0.5)) / 8;
      }
      return v;
    }
    hoehe(x) { const p = x / RASTER, i = Math.floor(p), a = this.probe(i); return a + (this.probe(i + 1) - a) * (p - i); }
    steigung(x) { return (this.hoehe(x + 0.15) - this.hoehe(x - 0.15)) / 0.3; }
  }

  class Fahrt {
    constructor(strecke, fz, stufen) {
      this.strecke = strecke; this.fz = fz; this.spoiler = stufen?.spoiler || 0;
      // Spoiler: letzter Punkt der Hülle, bricht nach mehreren Landungen darauf für den Rest der Fahrt ab
      this.huelle = [...fz.huelle]; this.spoilerSchaden = 0; this.spoilerWeg = false; this.spoilerFrei = 1; this.teil = null;
      if (fz.spoiler) { const s = KK.spoilerMass(fz.spoiler, this.spoiler); this.spoilerPunkt = [s.X - s.b * 0.4, 0.08 + 0.13 * (s.blaetter - 1) - s.Y]; this.huelle.push(this.spoilerPunkt); } this.w = KK.werte(fz, stufen);
      this.w.kraft *= 0.45 + 0.55 * Math.min(1, strecke.g / 9.8); // bei wenig Schwerkraft würde sonst jedes Anfahren zum Überschlag
      this.boden = new Gelaende(strecke);
      this.m = fz.masse; this.I = fz.traegheit * fz.masse;
      this.x = 3; this.y = this.boden.hoehe(3) - fz.raeder[0].y + fz.raeder[0].r; this.a = 0;
      this.vx = this.vy = this.va = 0;
      // Federhärte so, dass das Auto im Stand rund 30 % einfedert, auch bei wenig Schwerkraft
      const n = fz.raeder.length, last = (this.m * 9.8) / n;
      this.k = last / (0.3 * this.w.federweg);
      this.d = 2 * this.w.daempfung * Math.sqrt(this.k * this.m / n);
      this.dZug = 2 * (0.55 + 0.04 * (stufen?.federung || 0)) * Math.sqrt(this.k * this.m / n); // beim Ausfedern viel stärker gedämpft, damit das Fahrzeug nach der Landung nur ein bisschen hochkommt
      this.raeder = fz.raeder.map((r) => ({ ...r, c: 0, om: 0, phi: 0, kontakt: false, I: 0.045 * this.m * (r.r / 0.36) ** 2, schlupf: 0 }));
      this.sprit = 1; this.zeit = 0; this.weite = 0; this.korken = 0; this.saltos = 0; this.luft = 0; this.kannen = 0; this.maennchen = 0; this.bonus = 0;
      this.luftZeit = 0; this.absprung = this.absprungA = 0; this.luftMax = 0; this.hinterZeit = 0; this.stillZeit = 0; this.stoss = 0;
      this.ende = null; this.ereignisse = [];
      this.dinge = []; this.gelegt = 14; this.kanneBei = 65; this.kanneNr = 0; this.gruppe = 0;
      this.legen(120);
    }

    melde(typ, daten) { this.ereignisse.push({ typ, ...daten }); }

    // Taler und Kanister voraus verteilen, immer gleich je Strecke
    legen(bis) {
      const h = (n) => KK.hash(n + 5000 + KK.STRECKEN.indexOf(this.strecke) * 1000);
      while (this.gelegt < bis) {
        const g = this.gruppe++, x0 = this.gelegt + 4 + h(g) * 10, n = 3 + Math.floor(h(g + 400) * 5), bogen = h(g + 800) > 0.55 ? 1.1 : 0;
        const stufe = x0 < 250 ? 0 : x0 < 700 ? 1 : x0 < 1400 ? 2 : 3;
        for (let i = 0; i < n; i++) {
          const x = x0 + i * 1.05, gross = i === n - 1 && h(g + 1200) > 0.7;
          const wert = Math.round([5, 8, 14, 25][stufe] * (gross ? 4 : 1) * this.strecke.wert);
          this.dinge.push({ art: 'korken', gross, stufe, wert, x, y: this.boden.hoehe(x) + 0.65 + bogen * Math.sin((Math.PI * i) / Math.max(1, n - 1)) });
        }
        this.gelegt = x0 + n * 1.05 + 5 + h(g + 1600) * 14;
      }
      while (this.kanneBei < bis) {
        this.dinge.push({ art: 'kanne', x: this.kanneBei, y: this.boden.hoehe(this.kanneBei) + 0.7 });
        this.kanneNr++; this.kanneBei += Math.min(420, 95 + this.kanneNr * 16);
      }
    }

    schub(jx, jy, rx, ry) { this.vx += jx / this.m; this.vy += jy / this.m; this.va += (rx * jy - ry * jx) / this.I; }

    schritt(dt, gas, bremse) {
      if (this.ende) gas = bremse = false;
      const b = this.boden, w = this.w, g = this.strecke.g;
      this.zeit += dt;
      if (!this.ende) this.sprit = Math.max(0, this.sprit - (dt / w.tank) * (gas ? 1.12 : 0.8));
      if (this.sprit <= 0) gas = false;
      this.vy -= g * dt;
      const cos = Math.cos(this.a), sin = Math.sin(this.a);
      const tempo = this.vx * cos + this.vy * sin;
      const rueck = bremse && !gas && tempo < 0.8 && this.sprit > 0;
      let boden = 0, hinten = false, vorn = false;

      for (const r of this.raeder) {
        const rx = r.x * cos - r.y * sin, ry = r.x * sin + r.y * cos, hx = this.x + rx, hy = this.y + ry;
        // tiefster Punkt des Rads gegen das Gelände
        let tief = 0, nx = 0, ny = 1;
        for (let i = -4; i <= 4; i++) {
          const dx = (i / 4.4) * r.r, px = hx + dx, st = b.steigung(px), nl = 1 / Math.sqrt(1 + st * st);
          const t = (b.hoehe(px) - hy + Math.sqrt(r.r * r.r - dx * dx)) * nl;
          if (t > tief) { tief = t; nx = -st * nl; ny = nl; }
        }
        // Antrieb und Bremse aufs Rad, Gegenmoment auf die Karosserie
        const omMax = w.vmax / r.r;
        let mom = 0;
        if (gas) mom = w.kraft * this.m * r.a * r.r * Math.max(0, 1 - Math.max(0, r.om) / omMax);
        else if (rueck) mom = -w.kraft * 0.6 * this.m * r.a * r.r * Math.max(0, 1 + Math.min(0, r.om) / (omMax * 0.35));
        r.om += (mom * dt) / r.I;
        this.va += (mom * dt) / this.I * (tief > 0 ? 0.55 : 0.15);
        if (bremse && !rueck) { const max = (9 * this.m * r.r * dt) / this.raeder.length / r.I, vor = r.om; r.om -= Math.sign(r.om) * Math.min(Math.abs(r.om), max); this.va += tief > 0 ? ((r.om - vor) * r.I) / this.I : 0; }

        r.kontakt = tief > 0;
        if (tief > 0) {
          boden++; if (r.x < 0) hinten = true; else if (r.x > 0) vorn = true;
          const vhx = this.vx - this.va * ry, vhy = this.vy + this.va * rx, vn = vhx * nx + vhy * ny;
          const ueber = Math.max(0, tief - w.federweg);
          let N = this.k * Math.min(tief, w.federweg) - (vn > 0 ? this.dZug : this.d) * vn + ueber * this.k * (vn > 0 ? 1.5 : 9) - (ueber > 0 ? this.d * 1.6 * Math.min(0, vn) : 0);
          N = Math.max(0, N);
          if (vn < -4 && r.c < 0.02) this.stoss = Math.max(this.stoss, -vn);
          const tx = ny, ty = -nx, vt = vhx * tx + vhy * ty, schlupf = vt - r.om * r.r;
          const rt = rx * ty - ry * tx, inv = 1 / this.m + (rt * rt) / this.I + (r.r * r.r) / r.I;
          const max = w.grip * this.strecke.grip * N * dt;
          const J = Math.max(-max, Math.min(max, -schlupf / inv));
          const roll = -Math.sign(vt) * Math.min(Math.abs(vt) * 0.2 * this.m, (0.12 + this.strecke.zaeh) * N * dt * 0.25);
          this.schub(nx * N * dt + tx * (J + roll), ny * N * dt + ty * (J + roll), rx, ry);
          r.om -= (J * r.r) / r.I; r.schlupf = Math.abs(schlupf);
        } else { r.schlupf = 0; r.om *= 1 - 0.25 * dt; }
        r.c += (Math.min(tief, w.federweg * 1.15) - r.c) * Math.min(1, dt * (tief > r.c ? 120 : 22));
        r.phi += r.om * dt;
      }

      // Ohne Spoiler steigt die Front beim Gasgeben hoch. Der Schub lässt mit dem Winkel nach, damit man den Wheelie halten kann
      if (this.spoilerWeg && gas && hinten) { const steil = this.a - Math.atan(b.steigung(this.x)); this.va += Math.max(0, 1 - Math.max(0, steil) / KK.WHEELIE[1]) * KK.WHEELIE[0] * Math.min(1, g / 9.8) * dt; }

      if (!boden) {
        if (gas) this.va += w.luft * dt; else if (bremse) this.va -= w.luft * dt;
        this.va *= 1 - (gas || bremse ? 0.5 : 5) * dt; // ohne Pedal kommt jede Drehung in der Luft schnell zur Ruhe
      } else this.va *= 1 - 0.9 * dt;
      this.va = Math.max(-9, Math.min(9, this.va));
      const zug = 1 - 0.012 * dt * Math.hypot(this.vx, this.vy); this.vx *= zug; this.vy *= zug;

      // Der Spoiler drückt das Fahrzeug mit dem Quadrat des Tempos an den Boden, aber nur solange es ihn berührt
      if (boden && w.abtrieb && !this.spoilerWeg) { const q = w.abtrieb * g * Math.min(2, (tempo / 20) ** 2) * dt; this.vx += sin * q; this.vy -= cos * q; }

      // Der getunte Anpressdruck wirkt immer, solange Räder Kontakt haben, und zwar senkrecht zum Hang, damit er beim Klettern nicht bremst
      if (boden && w.druck) { const st = b.steigung(this.x), nl = 1 / Math.sqrt(1 + st * st), q = w.druck * g * dt; this.vx += st * nl * q; this.vy -= nl * q; }

      // Karosserie gegen Boden
      let auf = false, spoilerAuf = false;
      for (const p of this.huelle) {
        const [px, py] = p;
        const rx = px * cos - py * sin, ry = px * sin + py * cos, X = this.x + rx, st = b.steigung(X), nl = 1 / Math.sqrt(1 + st * st);
        const t = (b.hoehe(X) - this.y - ry) * nl;
        if (t <= 0) continue;
        auf = true;
        const nx = -st * nl, ny = nl, vx = this.vx - this.va * ry, vy = this.vy + this.va * rx, vn = vx * nx + vy * ny;
        const rn = rx * ny - ry * nx, J = Math.max(0, (-1.05 * vn + Math.min(1.5, t * 14)) / (1 / this.m + (rn * rn) / this.I));
        if (p === this.spoilerPunkt) { spoilerAuf = true; if (this.spoilerFrei > 0.5 && vn < -2 && !this.ende) this.spoilerSchaden += vn < -11 ? 2 : 1, this.melde('spoiler', { rest: KK.SPOILER_HALT - this.spoilerSchaden }); }
        if (vn < -3) this.stoss = Math.max(this.stoss, -vn);
        const tx = ny, ty = -nx, vt = vx * tx + vy * ty, rt = rx * ty - ry * tx;
        const Jt = Math.max(-0.35 * J, Math.min(0.35 * J, -vt / (1 / this.m + (rt * rt) / this.I)));
        this.schub(nx * J + tx * Jt, ny * J + ty * Jt, rx, ry);
      }
      this.spoilerFrei = spoilerAuf ? 0 : this.spoilerFrei + dt;
      if (this.spoilerSchaden >= KK.SPOILER_HALT && !this.spoilerWeg) {
        const [px, py] = this.spoilerPunkt; this.spoilerWeg = true; this.huelle.pop();
        this.teil = { x: this.x + px * cos - py * sin, y: this.y + px * sin + py * cos, a: this.a, vx: this.vx * 0.5 - 1, vy: Math.max(2.5, this.vy * 0.3 + 3), va: 5, fuss: this.fz.spoiler[1] - KK.spoilerMass(this.fz.spoiler, this.spoiler).Y };
      }
      this.x += this.vx * dt; this.y += this.vy * dt; this.a += this.va * dt;
      if (this.teil) this.fliege(this.teil, dt);
      this.weite = Math.max(this.weite, this.x - 3);
      if (this.x + 130 > this.gelegt) this.legen(this.x + 170);
      if (this.ende) return;

      // Kunststücke
      // Ein Sprung bleibt offen, bis das Fahrzeug wieder auf den Rädern steht. Ob vorher Nase, Heck oder ein einzelnes Rad aufsetzt, ist egal.
      // lage: Winkel zum Hang. Gezählt werden volle Drehungen zwischen Absprung und sicherem Stand.
      const lage = this.a - Math.atan(b.steigung(this.x)), schief = Math.abs(Math.atan2(Math.sin(lage), Math.cos(lage)));
      if (!boden && !auf) this.luftZeit += dt;
      if (!this.luftZeit) { this.absprung = lage; this.absprungA = this.a; this.luftMax = 0; }
      else {
        this.luftMax = Math.max(this.luftMax, Math.abs(this.a - this.absprungA));
        if (boden && ((hinten && vorn) || schief < 0.8)) {
          const runde = 2 * Math.PI, s = Math.max(Math.floor(this.luftMax / runde), Math.round(Math.abs(lage - this.absprung) / runde));
          this.luft = Math.max(this.luft, this.luftZeit);
          if (s > 0) { this.saltos += s; this.lohn(s > 1 ? `${s}-facher Salto` : 'Salto', 120 * s * s); }
          else if (this.luftZeit > 1) this.lohn('Luftsprung', Math.round(this.luftZeit * 3) * 10);
          this.luftZeit = 0;
        }
      }
      if (hinten && !vorn && this.vx > 1.5) { this.hinterZeit += dt; this.maennchen += dt; }
      else if (vorn || !hinten) { if (this.hinterZeit > 1.2) this.lohn('Wheelie', Math.round(this.hinterZeit * 2) * 10); this.hinterZeit = 0; }

      // Einsammeln
      for (const d of this.dinge) {
        if (d.weg || Math.abs(d.x - this.x) > 2.4 || Math.abs(d.y - this.y - 0.2) > 1.7) continue;
        d.weg = true; d.wegZeit = this.zeit;
        if (d.art === 'kanne') { this.sprit = 1; this.kannen++; this.melde('kanne'); }
        else { this.korken += d.wert; this.melde('korken', { wert: d.wert, gross: d.gross }); }
      }
      if (this.dinge.length > 400) this.dinge = this.dinge.filter((d) => d.x > this.x - 40);

      // Ende der Fahrt
      const [kx, ky, kr] = this.fz.kopf, X = this.x + kx * cos - ky * sin, Y = this.y + kx * sin + ky * cos;
      if (b.hoehe(X) > Y - kr * 0.8) return this.schluss('kopf');
      const still = Math.hypot(this.vx, this.vy) < 0.35 && (this.sprit <= 0 || (auf && !boden));
      this.stillZeit = still ? this.stillZeit + dt : 0;
      if (this.stillZeit > 1.4) this.schluss(this.sprit <= 0 ? 'sprit' : 'liegt');
    }

    // Abgefallener Spoiler: fliegt, hüpft und bleibt am Hang liegen
    fliege(q, dt) {
      q.vy -= this.strecke.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt;
      const h = this.boden.hoehe(q.x) + q.fuss; if (q.y >= h) return;
      q.y = h; q.vy = Math.abs(q.vy) > 1 ? Math.abs(q.vy) * 0.35 : 0; q.vx *= 0.6; q.va *= 0.5;
      if (!q.vy) { q.vx = q.va = 0; q.a = Math.atan(this.boden.steigung(q.x)); }
    }

    lohn(text, wert) { wert = Math.round((wert * this.strecke.wert) / 5) * 5; this.korken += wert; this.bonus += wert; this.melde('trick', { text, wert }); }
    schluss(grund) { this.ende = grund; this.endeZeit = this.zeit; this.melde('ende', { grund }); }
  }
  Object.assign(KK, { Gelaende, Fahrt });
})();
