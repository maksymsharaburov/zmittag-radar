/* Zmittag-Radar – Seiten: Deals, Vergleich, Info sowie Coupon-Dialog und Vergleichs-Leiste. */
(function (root) {
  'use strict';
  const ZR = root.ZR;
  const { core, data, icon } = ZR;
  const { esc, chf } = core;

  const VEG_SCORE = { vegan: 3, ja: 2, optionen: 1, nein: 0 };
  const DATE_FMT = new Intl.DateTimeFormat('de-CH', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
  const TIME_FMT = new Intl.DateTimeFormat('de-CH', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const footer = () => `<footer class="foot">
    <span class="foot__brand">${icon('radar')}Zmittag-Radar</span>
    <span>Prototyp · Modul M336 · BBW Winterthur</span>
    <span>Kartendaten © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>-Mitwirkende</span>
  </footer>`;

  /* ---------- Deals ---------- */
  function ticket(spot, i) {
    const c = spot.coupon;
    return `<article class="ticket" style="--i:${i};--hue:${ZR.hue(spot.icon)}">
      <div class="ticket__cover cover"><span class="ticket__offer">${esc(c.offer)}</span>${icon(spot.icon, 'ticket__ic')}</div>
      <div class="ticket__body">
        <h3 class="ticket__title">${esc(c.title)}</h3>
        <p class="ticket__spot">${esc(spot.name)} · ${spot.walk} Min ab BBW</p>
        <p class="ticket__text">${esc(c.text)}</p>
        <p class="ticket__valid">${icon('clock')}${esc(c.valid)}</p>
        <div class="ticket__actions">
          <button class="btn btn--small" type="button" data-action="show-coupon" data-id="${spot.id}">${icon('ticket')}Coupon zeigen</button>
          <button class="btn btn--small btn--ghost" type="button" data-action="open-spot" data-id="${spot.id}">Zum Spot${icon('arrow')}</button>
        </div>
      </div>
    </article>`;
  }

  function deals(spots) {
    const withDeal = core.sortSpots(spots.filter((s) => s.coupon), 'distance');
    return `<div class="page">
      <header class="page-head">
        <h1>Deals für Lernende</h1>
        <p>Coupon öffnen, an der Kasse zeigen, sparen. Kein Konto, keine Anmeldung.</p>
      </header>
      <div class="deals">${withDeal.map(ticket).join('')}</div>
      <p class="fine">${icon('info')}Beispiel-Coupons im Prototyp – noch nicht einlösbar. Gültig nur mit Lernendenausweis.</p>
      ${footer()}
    </div>`;
  }

  function couponDialog(spot, now) {
    const c = spot.coupon;
    return `<div class="cpn">
      <button class="icon-btn cpn__close" type="button" data-action="close-coupon" aria-label="Coupon schliessen">${icon('close')}</button>
      <p class="cpn__hint">An der Kasse zeigen</p>
      <div class="cpn__card">
        <span class="cpn__spot">${icon(spot.icon)}${esc(spot.name)}</span>
        <span class="cpn__offer">${esc(c.offer)}</span>
        <span class="cpn__title">${esc(c.title)}</span>
        <span class="cpn__live"><span class="cpn__dot"></span>Live <time data-cpn-clock>${TIME_FMT.format(now)}</time> · ${DATE_FMT.format(now)}</span>
        <span class="cpn__code">${esc(c.code)}</span>
      </div>
      <p class="cpn__text">${esc(c.text)}</p>
      <p class="cpn__valid">${icon('clock')}${esc(c.valid)} · Beispiel-Coupon (Prototyp)</p>
    </div>`;
  }

  /* ---------- Vergleich ---------- */
  function compareRows(slot) {
    const rushIdx = slot >= 0 ? slot : 2;
    return [
      { label: 'Gehzeit', val: (s) => `${s.walk} Min`, score: (s) => -s.walk },
      { label: 'Mittagessen ab', val: (s) => `CHF ${chf(s.priceMin)}`, score: (s) => -s.priceMin },
      { label: 'Preisspanne', val: (s) => `${chf(s.priceMin)} – ${chf(s.priceMax)}` },
      { label: 'Vegi', val: (s) => core.VEG_LABEL[s.veg], score: (s) => VEG_SCORE[s.veg] },
      { label: 'Take-away', val: (s) => (s.takeaway ? 'Ja' : 'Nein'), score: (s) => (s.takeaway ? 1 : 0) },
      { label: 'Lernenden-Deal', val: (s) => (s.coupon ? esc(s.coupon.title) : '–'), score: (s) => (s.coupon ? 1 : 0) },
      { label: `Andrang ${core.RUSH_LABELS[rushIdx]}`, val: (s) => core.rushLevel(s.rush[rushIdx]).label, score: (s) => -s.rush[rushIdx] },
      { label: 'Plätze', val: (s) => esc(s.seats) },
      { label: 'Reservation', val: (s) => esc(s.reservation) }
    ];
  }

  function versus(a, b, ctx) {
    const wins = [0, 0];
    const rows = compareRows(ctx.slot).map((r) => {
      const sa = r.score ? r.score(a) : 0;
      const sb = r.score ? r.score(b) : 0;
      const win = sa === sb ? -1 : sa > sb ? 0 : 1;
      if (win >= 0) wins[win] += 1;
      const cell = (s, side) => `<div class="vs__cell${win === side ? ' is-win' : ''}">${win === side ? icon('check') : ''}<span>${r.val(s)}</span></div>`;
      return `<div class="vs__row">${cell(a, 0)}<div class="vs__label">${r.label}</div>${cell(b, 1)}</div>`;
    }).join('');
    const today = (s) => core.openState(s, ctx.now).label;
    const head = (s, side) => `<div class="vs__team vs__team--${side}" style="--hue:${ZR.hue(s.icon)}">
        <span class="vs__ic cover">${icon(s.icon)}</span>
        <button class="vs__name" type="button" data-action="open-spot" data-id="${s.id}">${esc(s.name)}</button>
        <span class="vs__sub">${esc(s.category)} · ${today(s)}</span>
        <span class="vs__score">${wins[side]}</span>
      </div>`;
    return `<div class="vs">
      <div class="vs__board">${head(a, 0)}<span class="vs__badge">VS</span>${head(b, 1)}</div>
      <p class="vs__verdict">${icon('radar')}${esc(core.compareSummary(a, b))}</p>
      <div class="vs__rows">${rows}</div>
    </div>`;
  }

  function picker(spots, compare) {
    return core.sortSpots(spots, 'distance').map((s) => {
      const on = compare.includes(s.id);
      return `<button class="pick${on ? ' is-on' : ''}" type="button" data-action="compare" data-id="${s.id}" aria-pressed="${on}" style="--hue:${ZR.hue(s.icon)}">
        <span class="pick__ic cover">${icon(on ? 'check' : s.icon)}</span>
        <span class="pick__txt"><b>${esc(s.name)}</b><small>${s.walk} Min · ab ${chf(s.priceMin)}</small></span></button>`;
    }).join('');
  }

  function compare(spots, ctx) {
    const picked = ctx.compare.map((id) => spots.find((s) => s.id === id)).filter(Boolean);
    const slots = [0, 1].map((i) => picked[i]
      ? `<div class="slot is-filled" style="--hue:${ZR.hue(picked[i].icon)}"><span class="slot__cover cover">${icon(picked[i].icon)}</span><b>${esc(picked[i].name)}</b></div>`
      : `<div class="slot">${icon('plus')}<span>${i + 1}. Spot wählen</span></div>`).join('');
    const main = picked.length === 2
      ? versus(picked[0], picked[1], ctx)
      : `<div class="slots">${slots}</div>`;
    return `<div class="page">
      <header class="page-head">
        <h1>Zwei Spots, ein Gewinner</h1>
        <p>Wähle zwei Food-Spots und sieh auf einen Blick, wo du schneller, günstiger oder vegi isst.</p>
      </header>
      ${main}
      <section class="picker-wrap">
        <div class="picker-head"><h2>Spots wählen</h2>${picked.length ? `<button class="btn btn--small btn--ghost" type="button" data-action="clear-compare">${icon('reset')}Auswahl leeren</button>` : ''}</div>
        <div class="picker">${picker(spots, ctx.compare)}</div>
      </section>
      ${footer()}
    </div>`;
  }

  function tray(spots, compareIds) {
    const names = [0, 1].map((i) => {
      const s = spots.find((x) => x.id === compareIds[i]);
      return s ? `<span class="tray__name">${esc(s.name)}</span>` : '<span class="tray__name is-empty">2. Spot wählen</span>';
    }).join('<span class="tray__vs">vs</span>');
    return `<div class="tray__names">${names}</div>
      <button class="btn btn--small" type="button" data-action="go-compare" ${compareIds.length < 2 ? 'disabled' : ''}>Vergleichen${icon('arrow')}</button>
      <button class="icon-btn" type="button" data-action="clear-compare" aria-label="Vergleich leeren">${icon('close')}</button>`;
  }

  /* ---------- Info ---------- */
  function info(spots) {
    const facts = [
      [spots.length, 'Food-Spots im Radar'],
      [spots.filter((s) => s.priceMin <= 12).length, 'mit Zmittag bis CHF 12'],
      [spots.filter((s) => s.coupon).length, 'Deals für Lernende'],
      [Math.max(...spots.map((s) => s.walk)), 'Min. zum weitesten Spot']
    ];
    const card = (ic, title, text) => `<article class="info-card">${icon(ic)}<h3>${title}</h3><p>${text}</p></article>`;
    return `<div class="page">
      <section class="vision">
        <div class="vision__text">
          <h1>Zmittag finden in unter zwei Minuten.</h1>
          <p>Zmittag-Radar zeigt allen Lernenden der BBW, welche Food-Spots in Gehdistanz liegen, was ein Menü kostet und wo es Vergünstigungen gibt. Passend zu deiner Zeit und deinem Budget.</p>
          <button class="btn" type="button" data-action="lea">${icon('play')}Beispiel ansehen: Lea, 11:50, CHF 12</button>
        </div>
        <ol class="steps">
          <li>${icon('radar')}<b>Umkreis wählen</b><span>300 m, 500 m oder 1 km ab der BBW</span></li>
          <li>${icon('cash')}<b>Budget setzen</b><span>bis CHF 10, 12 oder 15</span></li>
          <li>${icon('walk')}<b>Spot antippen</b><span>Angebot, Gehzeit, Stosszeiten, Deals</span></li>
        </ol>
      </section>
      <div class="facts">${facts.map(([n, l]) => `<div class="fact"><b>${n}</b><span>${l}</span></div>`).join('')}</div>
      <div class="info-grid">
        ${card('shield', 'Ohne Anmeldung, ohne Standort', 'Kein Konto, keine Personendaten, kein GPS. Die Suche startet immer bei der BBW Pionierpark.')}
        ${card('walk', 'Gehzeit ab BBW', '1 km entspricht rund 12 Minuten zu Fuss. Gemessen wird die Luftlinie ab der Pionierstrasse 28.')}
        ${card('flame', 'Typische Stosszeiten', 'Die Balken zeigen Erfahrungswerte, keine Live-Auslastung. So weisst du, wann es ruhiger ist.')}
        ${card('calendar', 'Stand der Daten', `Preise und Angebote ändern sich. Letzte Aktualisierung: ${core.formatDate(data.DATA_DATE)} (Demo-Daten).`)}
      </div>
      <section class="project">
        <h2>Über das Projekt</h2>
        <dl class="project__facts">
          <div><dt>Modul</dt><dd>M336, BBW Winterthur</dd></div>
          <div><dt>Projektteam</dt><dd>Alicia, Maksym &amp; Yabi</dd></div>
          <div><dt>Auftraggeber/in</dt><dd>T. Piana</dd></div>
          <div><dt>Projektdauer</dt><dd>21.10.2026 – 20.01.2027</dd></div>
          <div><dt>Werkzeuge</dt><dd>MapLibre, OpenStreetMap, Figma, Microsoft Forms</dd></div>
        </dl>
        <div class="partner">
          <h3>Du führst einen Food-Spot in der Nähe?</h3>
          <p>Erreiche täglich Lernende aus der Nachbarschaft und fülle ruhige Zeiten mit einem Deal. Sprich das Projektteam an der BBW an.</p>
        </div>
        <p class="fine">${icon('info')}Prototyp eines Schulprojekts. Alle Angaben ohne Gewähr. Die BBW übernimmt keine Verantwortung für Angebote und Preise der Betriebe.</p>
      </section>
      ${footer()}
    </div>`;
  }

  ZR.pages = Object.freeze({ deals, couponDialog, compare, tray, info, footer, TIME_FMT });
})(window);
