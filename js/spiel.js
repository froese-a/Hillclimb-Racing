// Ablauf: Werkstatt, Fahrt, Eingabe, Anzeige
{
  const { FIGUREN, FAHRZEUGE, STRECKEN, TEILE, AUFTRAEGE, Fahrt, Gelaende, Stand, Ton } = KK;
  const $ = (id) => document.getElementById(id), zahl = (n) => Math.round(n).toLocaleString('de-DE');
  const finde = (l, id) => l.find((e) => e.id === id), ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const bild = $('bild'), c = bild.getContext('2d');
  let w = 0, h = 0, modus = 'menue', reiter = 'strecken', vorschau = Stand.d.fz, vorStrecke = Stand.d.strecke, klasse = 'alle', weit = false, fahrt, kam, staub = [], gas = false, bremse = false, uhr = 0, rest = 0, letzte = 0, kette = 0, ketteZeit = 0, gebucht = 0, etappeStart = 0, etappen = 0, erledigt = [], wackel = 0, gesichert = 0;

  // --- Bildfläche und Kamera
  let schaerfe = 2, langsam = 0; // sinkt, wenn das Gerät nicht mitkommt
  const groesse = () => { const r = Math.min(schaerfe, devicePixelRatio || 1); w = innerWidth; h = innerHeight; bild.width = w * r; bild.height = h * r; c.setTransform(r, 0, 0, r, 0, 0); };
  addEventListener('resize', groesse); groesse();
  const quer = () => w > h && h <= 560;
  // Querformat: Der Boden hinter dem Tacho soll immer über dessen Oberkante liegen. Erst rückt das Bild nach oben, dann wird weiter herausgezoomt.
  const freieSicht = (k) => {
    const t = $('tacho'), oben = h - t.offsetHeight - 22, halb = t.offsetWidth / 2 + 14, hoechstens = 0.46, mindestens = 0.3;
    for (let n = 0; n < 6; n++) {
      let tief = 0; const mitte = k.x + (0.5 - k.ax) * (w / k.z), rand = halb / k.z;
      for (let i = 0; i <= 10; i++) tief = Math.max(tief, k.y - fahrt.boden.hoehe(mitte + rand * (i / 4 - 1))); // reicht etwas weiter nach vorn, damit die Kamera rechtzeitig reagiert
      k.ay = Math.min(hoechstens, Math.max(mindestens, (oben - tief * k.z) / h));
      if (k.ay * h + tief * k.z <= oben + 1 || n === 5) return;
      k.z *= 0.9;
    }
  };
  const kamera = (dt) => {
    const menue = modus === 'menue', q = quer(); let ziel;
    if (menue) {
      const t = $('buehne').getBoundingClientRect(), [lang, hoch] = fahrt.fz.mass, z = Math.min(t.width / Math.max(4.9, lang + 0.9), Math.max(90, t.height - $('fzName').parentElement.offsetHeight - 12) / Math.max(2.75, hoch + 0.65), 120);
      ziel = { x: fahrt.x, y: fahrt.y - 0.75, z, ax: (t.left + t.width / 2) / w, ay: (t.bottom - Math.min(46, t.height * 0.16)) / h };
      kam = ziel; return;
    }
    const v = Math.max(0, fahrt.vx), z = Math.min(w / 12.5, h / (q ? 10.4 : 12), 62) * (1 - Math.min(0.26, v * 0.011));
    ziel = { x: fahrt.x + Math.min(2.2, v * 0.1), y: fahrt.y, z, ax: q ? 0.36 : 0.32, ay: 0.54, horizont: w > h ? 0.42 : 0.54 };
    if (w > h) freieSicht(ziel);
    if (!kam || kam.neu) { kam = ziel; return; }
    const f = (s) => 1 - Math.exp(-dt * s);
    kam.x += (ziel.x - kam.x) * f(14); kam.y += (ziel.y - kam.y) * f(9); kam.z += (ziel.z - kam.z) * f(ziel.z < kam.z && w > h ? 5 : 1.6); kam.ax = ziel.ax; kam.horizont = ziel.horizont; kam.ay += (ziel.ay - kam.ay) * f(5);
  };

  // --- Werkstatt
  const REITER = [['strecken', 'Strecken'], ['fahrzeuge', 'Garage'], ['figuren', 'Figuren'], ['tuning', 'Tuning'], ['auftraege', 'Aufträge']];
  const stelleHin = () => { fahrt = new Fahrt(finde(STRECKEN, vorStrecke), finde(FAHRZEUGE, vorschau), Stand.d.fahrzeuge[vorschau]); for (let i = 0; i < 480; i++) fahrt.schritt(1 / 240); fahrt.a = 0; kam = null; staub = []; };
  const aktive = () => Stand.d.auftrag.aktiv.map((id) => { const a = finde(AUFTRAEGE, id), n = Stand.d.auftrag.stufen[id] || 0, ziel = a.ziel(n); return { ...a, n, soll: ziel, titel: a.text(ziel), lohn: KK.auftragLohn(n) }; });
  const preis = (p) => (Stand.d.konto >= p ? `Kaufen: ${zahl(p)}` : `Kostet ${zahl(p)}`);
  // Kartenbilder entstehen erst, wenn sie in Sicht kommen, und werden danach wiederverwendet
  const bilder = new Map(), wartend = new WeakMap();
  const waechter = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { const malen = wartend.get(e.target); waechter.unobserve(e.target); if (malen) { wartend.delete(e.target); const k = e.target.getContext('2d'); k.scale(2, 2); malen(k, 168, 100); } } }, { rootMargin: '160px' });
  const thumb = (platz, id, malen) => { let el = bilder.get(id); if (!el) { el = document.createElement('canvas'); el.width = 336; el.height = 200; bilder.set(id, el); wartend.set(el, malen); } if (wartend.has(el)) waechter.observe(el); platz.replaceWith(el); };
  const nachPreis = (l) => [...l].sort((a, b) => a.preis - b.preis), STRECKENLISTE = nachPreis(STRECKEN), GARAGE = nachPreis(FAHRZEUGE);
  const TON = ['#ffe3c4', '#fff0c9', '#bfe3f2', '#d3efd9', '#ffd9d2', '#c9d6f7'];
  const GRUND = { rico: ['#8ff0e4', '#24b5b0'], gerda: ['#ffe08a', '#ffb81c'], luna: ['#d9c6ff', '#8a5ce0'], kalle: ['#bfe4f7', '#4a9fd4'], zwirbel: ['#ffd3bd', '#f2683c'] };
  const portraet = (k, id, b, u, miene) => { const g = k.createLinearGradient(0, 0, 0, u); GRUND[id].forEach((f, n) => g.addColorStop(n, f)); k.fillStyle = g; k.fillRect(0, 0, b, u); k.translate(b / 2 + u * 0.03, u * 0.66); k.scale(u * 0.88, u * 0.88); KK.zeichneFigur(k, id, 1, miene, 0.4); };
  const puppe = (fz, spoiler) => ({ fz, spoiler, a: 0, zeit: 0.4, raeder: fz.raeder.map((q) => ({ ...q, c: 0.08, phi: 0.3 })) });

  const zeigeInhalt = (rollen) => {
    const d = Stand.d, i = $('inhalt'), vorher = i.querySelector('.reihe'), alt = [vorher?.scrollLeft || 0, vorher?.scrollTop || 0], altListe = i.querySelector('.tuning')?.scrollTop || 0, altFilter = i.querySelector('.klassen')?.scrollLeft || 0;
    const alleKnopf = `<button data-weit aria-pressed="${weit}">${weit ? 'Schließen' : 'Übersicht'}</button>`;
    if (reiter === 'strecken') {
      i.innerHTML = `<div class="filter"><p>${STRECKEN.filter((s) => d.strecken[s.id]).length} von ${STRECKEN.length} Strecken freigeschaltet</p>${alleKnopf}</div><div class="reihe">${STRECKENLISTE.map((s) => { const m = d.strecken[s.id]; return `<button data-strecke="${s.id}" class="${m ? '' : 'zu'} ${vorStrecke === s.id ? 'wahl' : ''}" aria-pressed="${vorStrecke === s.id}"><canvas></canvas><span>${s.name}</span><small>${s.info}</small><em>${m ? (m.rekord ? `Rekord ${zahl(m.rekord)} m` : 'Noch ohne Rekord') : preis(s.preis)}</em></button>`; }).join('')}</div>`;
      i.querySelectorAll('canvas').forEach((el, n) => { const s = STRECKENLISTE[n]; thumb(el, s.id, (k, b, u) => { const boden = new Gelaende(s); KK.zeichneSzene(k, b, u, s, boden, { x: 92, y: boden.hoehe(92), z: 9, ax: 0.5, ay: 0.66 }, 1, null, { menue: true }); }); });
    } else if (reiter === 'fahrzeuge') {
      const liste = GARAGE.filter((f) => klasse === 'alle' || (klasse === 'meine' ? d.fahrzeuge[f.id] : klasse === 'spoiler' ? f.spoiler : f.klasse === klasse));
      i.innerHTML = `<div class="filter"><div class="klassen">${[KK.KLASSEN[0], ['meine', 'Meine'], ...KK.KLASSEN.slice(1)].map(([id, n]) => `<button data-klasse="${id}" aria-pressed="${klasse === id}">${n}</button>`).join('')}</div>${alleKnopf}</div><div class="reihe">${liste.map((f) => { const m = d.fahrzeuge[f.id]; return `<button data-fz="${f.id}" class="${m ? '' : 'zu'} ${vorschau === f.id ? 'wahl' : ''}" aria-pressed="${vorschau === f.id}"><canvas></canvas><span>${f.name}</span><small>${f.typ}, bis ${Math.round(f.vmax * 3.6)} km/h</small><em>${m ? (d.fz === f.id ? 'Fährst du gerade' : 'Gehört dir') : preis(f.preis)}</em></button>`; }).join('')}</div>`;
      i.querySelector('.klassen').scrollLeft = altFilter;
      i.querySelectorAll('canvas').forEach((el, n) => { const f = liste[n], figur = d.figur, stufe = d.fahrzeuge[f.id]?.spoiler || 0; thumb(el, `${f.id}/${figur}/${stufe}`, (k, b, u) => { const g = k.createLinearGradient(0, 0, 0, u); g.addColorStop(0, TON[GARAGE.indexOf(f) % TON.length]); g.addColorStop(1, '#ffffff'); k.fillStyle = g; k.fillRect(0, 0, b, u); const z = Math.min(37, 152 / f.mass[0], 88 / (f.mass[1] + 0.85)); k.translate(b / 2, 92 - 0.78 * z); k.scale(z, z); KK.Z.oval(k, 0, 0.8, f.mass[0] * 0.48, 0.13, 'rgba(12,22,40,.25)'); KK.zeichneFahrzeug(k, puppe(f, stufe), false, false, figur); }); });
    } else if (reiter === 'figuren') {
      i.innerHTML = `<div class="reihe">${FIGUREN.map((f) => `<button data-figur="${f.id}" class="${d.figur === f.id ? 'wahl' : ''}" aria-pressed="${d.figur === f.id}"><canvas></canvas><span>${f.name}</span><small>${f.info}</small><em>${d.figur === f.id ? 'Sitzt am Steuer' : 'Auswählen'}</em></button>`).join('')}</div>`;
      i.querySelectorAll('canvas').forEach((el, n) => thumb(el, `figur/${FIGUREN[n].id}`, (k, b, u) => portraet(k, FIGUREN[n].id, b, u)));
    } else if (reiter === 'tuning') {
      const f = finde(FAHRZEUGE, d.fz), s = d.fahrzeuge[f.id];
      i.innerHTML = `<div class="tuning">${KK.teileFuer(f).map((t) => { const n = s[t.id] || 0, p = KK.teilPreis(f, t, n), voll = n >= KK.MAX_STUFE; return `<button data-teil="${t.id}" aria-label="${t.name}, Stufe ${n} von 8, ${voll ? 'fertig' : `verbessern für ${zahl(p)} Taler`}" ${voll || d.konto < p ? 'disabled' : ''}><b>${t.name}</b><small>${t.info}</small><span class="stufen">${Array.from({ length: 8 }, (_, q) => `<i class="${q < n ? 'an' : ''}"></i>`).join('')}</span><em>${voll ? 'Fertig' : zahl(p)}</em></button>`; }).join('')}</div>`; if (!rollen) i.firstElementChild.scrollTop = altListe;
    } else i.innerHTML = `<div class="liste">${aktive().map((a) => `<div class="auftrag"><div>${a.titel}<small>in einer einzigen Fahrt</small></div><b>+${zahl(a.lohn)}</b></div>`).join('')}</div>`;
    const reihe = i.querySelector('.reihe'); if (reihe) { [reihe.scrollLeft, reihe.scrollTop] = rollen === 'anfang' ? [0, 0] : alt; if (rollen === true) { const q = reihe.querySelector('.wahl'); if (q) { reihe.scrollLeft = q.offsetLeft - reihe.clientWidth / 2 + 84; reihe.scrollTop = q.offsetTop - reihe.clientHeight / 2 + 90; } } }
  };
  const zeigeMenue = (rollen) => {
    const d = Stand.d, f = finde(FAHRZEUGE, vorschau), s = finde(STRECKEN, vorStrecke), ware = d.strecken[s.id] ? (d.fahrzeuge[f.id] ? null : f) : s;
    if (reiter !== 'strecken' && reiter !== 'fahrzeuge') weit = false; $('menue').classList.toggle('weit', weit);
    $('konto').textContent = zahl(d.konto); $('fzName').textContent = ware === s ? s.name : `${f.name}, ${f.typ}`; $('fzInfo').textContent = ware === s ? s.info : f.info;
    $('reiter').innerHTML = REITER.map(([id, n]) => `<button role="tab" data-reiter="${id}" aria-selected="${reiter === id}">${n}</button>`).join('');
    $('ton').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/>${d.ton ? '<path d="M17 9q2.5 3 0 6"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'}</svg>`; $('ton').setAttribute('aria-pressed', d.ton);
    const los = $('los'); los.disabled = !!ware && d.konto < ware.preis;
    los.textContent = !ware ? 'Losfahren' : los.disabled ? `Dir fehlen ${zahl(ware.preis - d.konto)} Taler` : `${ware.name} kaufen: ${zahl(ware.preis)}`; los.classList.toggle('lang', los.textContent.length > 22);
    $('warnung').hidden = Stand.speicherbar;
    zeigeInhalt(rollen);
  };
  const oeffneMenue = () => { modus = 'menue'; $('hud').hidden = $('karte').hidden = true; $('menue').hidden = false; vorschau = Stand.d.fz; vorStrecke = Stand.d.strecke; weit = false; Ton.menue(finde(STRECKEN, vorStrecke)); stelleHin(); zeigeMenue(true); };
  const kaufe = (p) => { if (Stand.d.konto < p) return false; Stand.d.konto -= p; return true; };

  $('menue').addEventListener('click', (e) => {
    const b = e.target.closest('button'), d = Stand.d; if (!b) return; Ton.start();
    if (b.dataset.reiter || b.dataset.klasse || 'weit' in b.dataset || b.dataset.strecke) Ton.klick();
    if (b.dataset.reiter) { reiter = b.dataset.reiter; if (vorschau !== d.fz || vorStrecke !== d.strecke) { vorschau = d.fz; vorStrecke = d.strecke; Ton.menue(finde(STRECKEN, vorStrecke)); stelleHin(); } return zeigeMenue(true); }
    if ('weit' in b.dataset) { weit = !weit; return zeigeMenue(true); }
    if (b.dataset.klasse) { klasse = b.dataset.klasse; return zeigeMenue('anfang'); }
    if (b.dataset.strecke) { vorStrecke = b.dataset.strecke; Ton.menue(finde(STRECKEN, vorStrecke)); if (d.strecken[vorStrecke]) { d.strecke = vorStrecke; Stand.sichern(); } const zu = weit; weit = false; stelleHin(); return zeigeMenue(zu); }
    if (b.dataset.fz) { vorschau = b.dataset.fz; Ton.probe(finde(FAHRZEUGE, vorschau)); if (d.fahrzeuge[vorschau]) { d.fz = vorschau; Stand.sichern(); } const zu = weit; weit = false; stelleHin(); return zeigeMenue(zu); }
    if (b.dataset.figur) { d.figur = b.dataset.figur; Stand.sichern(); Ton.figur(); return zeigeMenue(); }
    if (b.dataset.teil) { const t = finde(TEILE, b.dataset.teil), s = d.fahrzeuge[d.fz], n = s[t.id] || 0; if (n < KK.MAX_STUFE && kaufe(KK.teilPreis(finde(FAHRZEUGE, d.fz), t, n))) { Ton.schraube(); s[t.id] = n + 1; if (t.id === 'spoiler') fahrt.spoiler = n + 1; Stand.sichern(); zeigeMenue(); document.querySelector(`[data-teil=${t.id}]`)?.focus({ preventScroll: true }); } return; }
    if (b.id === 'ton') { d.ton = !d.ton; Ton.setze(d.ton); Ton.klick(); Stand.sichern(); return zeigeMenue(); }
    if (b.id === 'los') { if (!d.strecken[vorStrecke]) { if (!kaufe(finde(STRECKEN, vorStrecke).preis)) return; Ton.kauf(); d.strecken[vorStrecke] = { rekord: 0, etappe: 0 }; d.strecke = vorStrecke; Stand.sichern(); return zeigeMenue(); }
      if (!d.fahrzeuge[vorschau]) { if (!kaufe(finde(FAHRZEUGE, vorschau).preis)) return; Ton.kauf(); Ton.probe(finde(FAHRZEUGE, vorschau), 0.5); d.fahrzeuge[vorschau] = {}; d.fz = vorschau; Stand.sichern(); return zeigeMenue(); } starte(); }
  });

  // --- Fahrt
  const starte = () => {
    const d = Stand.d; Ton.setze(d.ton);
    fahrt = new Fahrt(finde(STRECKEN, d.strecke), finde(FAHRZEUGE, d.fz), d.fahrzeuge[d.fz]);
    Ton.losfahren(fahrt.fz, fahrt.strecke); tacho.start(fahrt); modus = 'fahrt'; kam = null; staub = []; rest = 0; gebucht = 0; etappen = 0; erledigt = []; etappeStart = d.strecken[d.strecke].etappe; gas = bremse = false; pedale();
    $('menue').hidden = $('karte').hidden = true; $('hud').hidden = false; $('ruf').innerHTML = '';
    if (!d.gesamt) ruf('Rechts Gas, links Bremse. In der Luft drehst du damit.');
  };
  const ruf = (t) => { const p = document.createElement('p'); p.textContent = t; $('ruf').append(p); while ($('ruf').children.length > 3) $('ruf').firstChild.remove(); setTimeout(() => p.remove(), 1800); };
  // Eingesammeltes sofort gutschreiben, damit beim Schließen der Seite nichts verloren geht
  const buche = (sichern = true) => { const d = Stand.d, s = d.strecken[fahrt.strecke.id], neu = fahrt.korken - gebucht; if (neu <= 0 && fahrt.weite <= s.rekord) return; d.konto += neu; d.gesamt += neu; gebucht = fahrt.korken; s.rekord = Math.max(s.rekord, Math.floor(fahrt.weite)); if (sichern) Stand.sichern(); };
  const ereignis = (e) => {
    if (e.typ === 'korken') { kette = uhr - ketteZeit < 0.6 ? kette + 1 : 0; ketteZeit = uhr; Ton.taler(kette, e.gross); }
    else if (e.typ === 'kanne') { Ton.kanne(); }
    else if (e.typ === 'trick') { Ton.trick(e.text); ruf(`${e.text} +${zahl(e.wert)}`); }
    else if (e.typ === 'spoiler') { Ton.spoiler(e.rest); }
    else if (e.typ === 'ende') { Ton.ende(e.grund); }
  };
  const pruefe = () => {
    const d = Stand.d, s = d.strecken[fahrt.strecke.id], n = Math.floor(fahrt.weite / KK.ETAPPE);
    while (s.etappe < n) { s.etappe++; const l = KK.etappenLohn(fahrt.strecke, s.etappe); fahrt.korken += l; etappen += l; Ton.etappe(); ruf(`Etappe ${s.etappe * KK.ETAPPE} m +${zahl(l)}`); buche(); }
    for (const a of aktive()) if (!erledigt.some((q) => q.id === a.id) && Math.max(fahrt[a.feld], a.feld === 'luft' ? fahrt.luft : 0) >= a.soll) { erledigt.push(a); Ton.auftrag(); ruf(`Auftrag geschafft +${zahl(a.lohn)}`); }
  };
  const schluss = () => {
    modus = 'ende'; const d = Stand.d, s = d.strecken[fahrt.strecke.id], alt = rekordStart; buche(false);
    for (const a of erledigt) { d.konto += a.lohn; d.gesamt += a.lohn; const q = d.auftrag; q.stufen[a.id] = a.n + 1; const frei = AUFTRAEGE.filter((x) => !q.aktiv.includes(x.id)).sort((x, y) => (q.stufen[x.id] || 0) - (q.stufen[y.id] || 0)); q.aktiv[q.aktiv.indexOf(a.id)] = frei[0].id; }
    Stand.sichern(); anzeige(); const extra = erledigt.reduce((t, a) => t + a.lohn, 0), rek = fahrt.weite > alt && alt > 0; Ton.ergebnis(rek);
    const zeilen = [['Strecke', `${zahl(Math.floor(fahrt.weite))} m`], ['Gesammelt', zahl(fahrt.korken - fahrt.bonus - etappen)], ['Kunststücke', zahl(fahrt.bonus)]]; if (etappen) zeilen.push(['Neue Etappen', zahl(etappen)]); if (extra) zeilen.push(['Aufträge', zahl(extra)]);
    karte({ sprit: 'Tank leer', kopf: 'Aufs Dach gefallen', liegt: 'Festgefahren' }[fahrt.ende], `<p>${rek ? '' : `Rekord auf ${fahrt.strecke.name}: ${zahl(s.rekord)} m`}</p>${rek ? `<p class="neu">Neuer Rekord, ${zahl(Math.floor(fahrt.weite) - alt)} m weiter</p>` : ''}<dl>${zeilen.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}<dt class="summe">Taler</dt><dd class="summe">+${zahl(fahrt.korken + extra)}</dd></dl>${fahrt.spoilerWeg ? '<p>Dein Spoiler ist bei der nächsten Fahrt wieder dran.</p>' : ''}`, 'Nochmal fahren', rek ? 'rekord' : fahrt.ende);
  };
  let rekordStart = 0;
  const karte = (titel, text, knopf, art) => { const g = $('kFigur').getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); portraet(g, Stand.d.figur, 220, 220, art === 'kopf' ? 'schreck' : art === 'rekord' ? 'jubel' : 'froh'); $('kSpruch').textContent = `„${finde(FIGUREN, Stand.d.figur).sprueche[art]}“`; $('kTitel').textContent = titel; $('kText').innerHTML = text; $('kWeiter').textContent = knopf; $('karte').hidden = false; $('kWeiter').focus({ preventScroll: true }); };
  const pausiere = () => { if (modus !== 'fahrt') return; modus = 'pause'; gas = bremse = false; finger.clear(); tasten.clear(); pedale(); Ton.stille(); buche(); karte('Pause', `<p>${fahrt.strecke.name}, ${zahl(fahrt.weite)} m. Die gesammelten Taler sind schon sicher.</p>`, 'Weiterfahren', 'pause'); };
  $('pause').addEventListener('click', pausiere);
  const weiter = () => { Ton.start(); if (modus === 'pause') { $('karte').hidden = true; modus = 'fahrt'; Ton.weiter(); } else if (modus === 'ende') los(); };
  const los = () => { starte(); };
  $('kWeiter').addEventListener('click', weiter); $('kMenue').addEventListener('click', oeffneMenue);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pausiere(); Ton.schlafe(); } else Ton.wache(); });
  for (const n of ['touchend', 'click', 'keydown']) addEventListener(n, () => Ton.start(), { capture: true, passive: true }); // weckt den Ton beim ersten Antippen und nach Unterbrechungen
  addEventListener('blur', pausiere);
  addEventListener('pagehide', () => { if (modus === 'fahrt') buche(); });

  // --- Eingabe: mehrere Finger gleichzeitig, dazu Tastatur
  const finger = new Map(), tasten = new Set();
  const pedale = () => { $('gas').classList.toggle('an', gas); $('bremse').classList.toggle('an', bremse); };
  const lies = () => { const f = [...finger.values()]; gas = f.includes('gas') || tasten.has('gas'); bremse = f.includes('bremse') || tasten.has('bremse'); pedale(); };
  // Untere Bildhälfte zählt links als Bremse, rechts als Gas: Daneben tippen geht also nicht
  const hud = $('hud');
  hud.addEventListener('pointerdown', (e) => { if (e.target.closest('#pause') || e.clientY < h * 0.4) return; e.preventDefault(); Ton.start(); finger.set(e.pointerId, e.clientX < w / 2 ? 'bremse' : 'gas'); try { hud.setPointerCapture(e.pointerId); } catch {} lies(); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) hud.addEventListener(n, (e) => { finger.delete(e.pointerId); if (modus === 'fahrt') lies(); });
  for (const n of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(n, (e) => e.preventDefault());
  hud.addEventListener('touchstart', (e) => { if (!e.target.closest('#pause')) e.preventDefault(); }, { passive: false });
  const TASTE = { ArrowRight: 'gas', KeyD: 'gas', ArrowUp: 'gas', KeyW: 'gas', ArrowLeft: 'bremse', KeyA: 'bremse', ArrowDown: 'bremse', KeyS: 'bremse' };
  addEventListener('keydown', (e) => { const t = TASTE[e.code]; if (modus === 'fahrt' && t) { e.preventDefault(); tasten.add(t); lies(); } else if (!e.repeat && (e.code === 'KeyP' || e.code === 'Escape')) modus === 'pause' ? weiter() : pausiere(); });
  addEventListener('keyup', (e) => { const t = TASTE[e.code]; if (t && tasten.delete(t)) lies(); });

  // --- Bildschleife: feste Physikschritte, Bild so oft wie möglich
  const DT = 1 / 240;
  const tacho = new KK.Tacho($('tacho'));
  const anzeige = (dt = 0) => {
    const f = fahrt, n = (Math.floor(f.weite / KK.ETAPPE) + 1) * KK.ETAPPE;
    $('weite').textContent = `${zahl(Math.floor(f.weite))} m`; $('etappe').textContent = `nächste Fahne ${zahl(n)} m`; $('lauf').textContent = zahl(Stand.d.konto + f.korken - gebucht); // Gesamtkonto samt dem, was noch nicht gutgeschrieben ist
    $('sprit').style.transform = `scaleX(${f.sprit})`; $('sprit').parentElement.classList.toggle('leer', f.sprit < 0.25); $('spritText').textContent = f.sprit <= 0 ? 'Tank leer' : f.sprit < 0.25 ? 'Sprit wird knapp' : 'Sprit';
    tacho.zeige(f, gas, dt);
  };
  const schritt = (dt) => {
    uhr += dt;
    if (modus === 'fahrt') {
      if (fahrt.zeit === 0) rekordStart = Stand.d.strecken[fahrt.strecke.id].rekord;
      rest = Math.min(rest + dt, 0.1);
      while (rest >= DT) { fahrt.schritt(DT, gas, bremse); rest -= DT; }
      for (const e of fahrt.ereignisse.splice(0)) ereignis(e);
      if (fahrt.stoss > 4) { Ton.stoss(fahrt.stoss); if (!ruhig) wackel = Math.min(9, fahrt.stoss * 0.8); } fahrt.stoss = 0;
      Ton.fahre(fahrt, tacho.dreh, tacho.gang, gas);
      for (const r of fahrt.raeder) if (r.kontakt && (r.schlupf > 1.2 || Math.random() < fahrt.vx * 0.012) && staub.length < 50) { const s = Math.sin(fahrt.a), k = Math.cos(fahrt.a); staub.push({ x: fahrt.x + r.x * k - r.y * s - 0.1, y: fahrt.y + r.x * s + r.y * k - r.r * 0.9, vx: -1 - Math.random() * 1.5, vy: 0.6 + Math.random() * 1.4, r: 0.09 + Math.random() * 0.12, l: 1 }); }
      if (!fahrt.ende) pruefe(); anzeige(dt);
      if (uhr - gesichert > 5) { gesichert = uhr; buche(); }
      if (fahrt.ende && fahrt.zeit - fahrt.endeZeit > 1.1) schluss();
    } else if (modus === 'menue') { fahrt.zeit += ruhig ? 0 : dt; Ton.menueTakt(); }
    for (const p of staub) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 2 * dt; p.l -= dt * 1.8; } staub = staub.filter((p) => p.l > 0);
    kamera(dt); wackel *= Math.exp(-dt * 9);
  };
  const male = () => { c.save(); KK.zeichneSzene(c, w, h, fahrt.strecke, fahrt.boden, kam, uhr, fahrt, { menue: modus === 'menue', wackel: wackel > 0.3 ? Math.sin(uhr * 55) * wackel : 0, gas: gas && fahrt.sprit > 0, staub, rekord: rekordStart, figur: Stand.d.figur }); c.restore(); };
  const bildlauf = (t) => { requestAnimationFrame(bildlauf); const dt = Math.min(0.1, (t - letzte) / 1000 || 0); letzte = t; if (modus === 'fahrt') { langsam = Math.max(0, langsam + (dt > 0.024 ? 1 : -0.5)); if (langsam > 45 && schaerfe > 1.1) { schaerfe *= 0.8; langsam = 0; groesse(); } } if (modus === 'menue' && weit) return; if (modus !== 'pause') schritt(dt); male(); };

  document.querySelectorAll('.korken').forEach((el) => { const k = el.getContext('2d'); k.translate(33, 33); KK.zeichneTaler(k, 28, 2, false); });
  Ton.an = Stand.d.ton; oeffneMenue(); requestAnimationFrame(bildlauf);
  const GK = window.GamesKonto;
  if (GK) { const k = $('kontoKnopf'); k.hidden = false; k.addEventListener('click', () => GK.oeffne()); Stand.games(() => k.classList.toggle('drin', !!GK.angemeldet())); }
  Stand.verbinden(() => { if (modus === 'menue') oeffneMenue(); });
  // Für automatische Tests
  KK.test = { get fahrt() { return fahrt; }, get kamera() { return kam; }, get modus() { return modus; }, druecke(g, b) { gas = g; bremse = b; pedale(); }, laufe(sek) { for (let i = 0; i < sek * 60; i++) schritt(1 / 60); male(); } };
}
