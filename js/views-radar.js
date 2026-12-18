/* Zmittag-Radar – Ansichten für Liste ("Abfahrtstafel") und Detailansicht. Gibt HTML-Strings zurück. */
(function (root) {
  'use strict';
  const ZR = root.ZR;
  const { core, data, icon } = ZR;
  const { esc, chf } = core;

  const telHref = (phone) => `tel:+41${phone.replace(/\s/g, '').slice(1)}`;
  const routeHref = (spot) =>
    `https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route=${data.BBW.lat}%2C${data.BBW.lon}%3B${spot.lat}%2C${spot.lon}`;

  function tags(spot) {
    const out = [];
    if (spot.veg !== 'nein') out.push(`<span class="tag tag--veg">${icon('leaf')}${spot.veg === 'vegan' ? 'Vegan' : 'Vegi'}</span>`);
    if (spot.takeaway) out.push(`<span class="tag">${icon('bag')}Take-away</span>`);
    if (spot.coupon) out.push(`<span class="tag tag--deal">${icon('ticket')}${esc(spot.coupon.offer)}</span>`);
    return out.join('');
  }

  /** Mini-Balken der typischen Stosszeiten, aktueller Slot hervorgehoben. */
  function rushBars(spot, slot) {
    const bars = spot.rush.map((v, i) =>
      `<i class="lvl-${core.rushLevel(v).key}${i === slot ? ' is-now' : ''}" style="--h:${Math.max(v, 8)}%"></i>`).join('');
    return `<span class="bars" aria-hidden="true">${bars}</span>`;
  }

  function rushText(spot, slot) {
    if (slot >= 0) return `typ. ${core.rushLevel(spot.rush[slot]).label}`;
    const peak = spot.rush.indexOf(Math.max(...spot.rush));
    return `Peak ${core.RUSH_LABELS[peak]}`;
  }

  function row(spot, index, ctx) {
    const state = core.openState(spot, ctx.now);
    const inCompare = ctx.compare.includes(spot.id);
    const label = `${spot.name}, ${spot.walk} Minuten zu Fuss, Mittagessen ab CHF ${chf(spot.priceMin)}, ${state.label}`;
    return `<li class="row${spot.id === ctx.activeId ? ' is-active' : ''}" style="--i:${Math.min(index, 12)};--hue:${ZR.hue(spot.icon)}">
      <button class="row__main" type="button" data-action="open" data-id="${spot.id}" aria-label="${esc(label)}">
        <span class="row__time"><b>${spot.walk}</b><small>Min</small></span>
        <span class="row__cover cover">${icon(spot.icon)}</span>
        <span class="row__info">
          <span class="row__name">${esc(spot.name)}</span>
          <span class="row__meta">${esc(spot.category)} · ${core.formatDist(spot.dist)}</span>
          <span class="row__status"><span class="dot dot--${state.tone}"></span>${state.label}<span class="sep"></span>${rushBars(spot, ctx.slot)}${rushText(spot, ctx.slot)}</span>
          <span class="row__tags">${tags(spot)}</span>
        </span>
        <span class="row__price"><small>ab CHF</small><b>${chf(spot.priceMin)}</b></span>
      </button>
      <button class="row__cmp${inCompare ? ' is-on' : ''}" type="button" data-action="compare" data-id="${spot.id}"
        aria-pressed="${inCompare}" aria-label="${esc(spot.name)} zum Vergleich ${inCompare ? 'entfernen' : 'hinzufügen'}">${icon(inCompare ? 'check' : 'compare')}</button>
    </li>`;
  }

  function emptyState(radius) {
    const widen = radius < 1000
      ? '<button class="btn btn--small" type="button" data-action="widen">Auf 1 km erweitern</button>' : '';
    return `<li class="empty">
      <div class="empty__radar" aria-hidden="true">${icon('radar')}</div>
      <p class="empty__title">Nichts auf dem Radar.</p>
      <p>Mit diesen Filtern passt kein Spot. Lockere das Budget oder den Umkreis.</p>
      <div class="empty__actions">${widen}<button class="btn btn--small btn--ghost" type="button" data-action="reset">${icon('reset')}Filter zurücksetzen</button></div>
    </li>`;
  }

  function list(items, ctx) {
    return items.length ? items.map((s, i) => row(s, i, ctx)).join('') : emptyState(ctx.radius);
  }

  function onboarding() {
    return `<aside class="onboard" aria-label="Kurzanleitung">
      <button class="icon-btn onboard__close" type="button" data-action="dismiss-onboarding" aria-label="Anleitung ausblenden">${icon('close')}</button>
      <p class="onboard__title">In 3 Klicks zum Zmittag</p>
      <ol class="onboard__steps">
        <li><span>1</span>Umkreis wählen</li><li><span>2</span>Budget setzen</li><li><span>3</span>Spot antippen</li>
      </ol>
      <button class="btn btn--small btn--dark" type="button" data-action="lea">${icon('play')}Beispiel: Lea, 11:50, CHF 12</button>
    </aside>`;
  }

  function couponTicket(spot) {
    const c = spot.coupon;
    return `<div class="mini-ticket">
      <span class="mini-ticket__offer">${esc(c.offer)}</span>
      <span class="mini-ticket__body"><b>${esc(c.title)}</b><small>${esc(c.valid)}</small></span>
      <button class="btn btn--small btn--dark" type="button" data-action="show-coupon" data-id="${spot.id}">Zeigen</button>
    </div>`;
  }

  function stat(iconName, key, value, sub, tone = '') {
    return `<div class="stat${tone ? ` stat--${tone}` : ''}">
      <span class="stat__k">${icon(iconName)}${key}</span><span class="stat__v">${value}</span><span class="stat__s">${sub}</span>
    </div>`;
  }

  function rushChart(spot, slot) {
    const quiet = core.quietestSlot(spot.rush);
    const cols = spot.rush.map((v, i) => `<div class="rush__col${i === slot ? ' is-now' : ''}">
        <span class="rush__bar lvl-${core.rushLevel(v).key}" style="--h:${Math.max(v, 4)}%"></span>
        <span class="rush__t">${core.RUSH_LABELS[i]}</span></div>`).join('');
    const summary = spot.rush.map((v, i) => `${core.RUSH_LABELS[i]} ${core.rushLevel(v).label}`).join(', ');
    return `<div class="rush" role="img" aria-label="Typischer Andrang: ${summary}">${cols}</div>
      <p class="dt-tip">${icon('clock')}Am ruhigsten um ${core.RUSH_LABELS[quiet]}. Erfahrungswerte, keine Live-Daten.</p>`;
  }

  function hoursList(spot, today) {
    return core.DAY_ORDER.map((d) => {
      const spec = spot.hours[d];
      const text = spec ? spec.split(',').map((r) => r.replace('-', '–')).join(' · ') : 'geschlossen';
      return `<div class="${d === today ? 'is-today' : ''}"><dt>${core.DAY_SHORT[d]}</dt><dd>${text}</dd></div>`;
    }).join('');
  }

  function menuList(spot) {
    return spot.menu.map(([name, price, veg]) => `<li>
      <span class="menu__name">${veg ? icon('leaf', 'menu__veg') : ''}${esc(name)}</span>
      <span class="menu__dots" aria-hidden="true"></span><b>CHF ${chf(price)}</b></li>`).join('');
  }

  function detail(spot, ctx) {
    const open = core.openState(spot, ctx.now);
    const slot = ctx.slot;
    const rushValue = spot.rush[slot >= 0 ? slot : spot.rush.indexOf(Math.max(...spot.rush))];
    const rush = core.rushLevel(rushValue);
    const inCompare = ctx.compare.includes(spot.id);
    return `<header class="dt-head" style="--hue:${ZR.hue(spot.icon)}">
        <button class="icon-btn dt-close" type="button" data-action="close-detail" aria-label="Details schliessen">${icon('close')}</button>
        <div class="dt-hero">
          <span class="dt-cover cover" aria-hidden="true"><span class="dt-cover__rings"></span>${icon(spot.icon)}</span>
          <div class="dt-hero__txt">
            <p class="dt-cat">${esc(spot.category)}</p>
            <h2 class="dt-title" id="dt-title">${esc(spot.name)}</h2>
            <p class="dt-addr">${icon('pin')}${esc(spot.address)}, 8400 Winterthur</p>
          </div>
        </div>
      </header>
      <div class="dt-body">
        <div class="dt-stats">
          ${stat('walk', 'Gehzeit ab BBW', `${spot.walk} Min`, `${core.formatDist(spot.dist)} Luftlinie`)}
          ${stat('cash', 'Mittagessen', `ab ${chf(spot.priceMin)}`, `bis CHF ${chf(spot.priceMax)}`)}
          ${stat('clock', 'Heute', open.open ? 'Offen' : 'Zu', open.label, open.tone)}
          ${stat('flame', 'Andrang', rush.label, slot >= 0 ? `typisch um ${core.RUSH_LABELS[slot]}` : 'zur Stosszeit', `rush-${rush.key}`)}
        </div>
        <div class="dt-tags">
          ${spot.veg !== 'nein' ? `<span class="tag tag--veg">${icon('leaf')}${core.VEG_LABEL[spot.veg]}</span>` : ''}
          <span class="tag">${icon('bag')}${spot.takeaway ? 'Take-away' : 'Nur vor Ort'}</span>
          <span class="tag">${icon('users')}${esc(spot.seats)}</span>
        </div>
        ${spot.coupon ? couponTicket(spot) : ''}
        <section class="dt-sec"><h3>Angebot</h3><ul class="menu">${menuList(spot)}</ul></section>
        <section class="dt-sec"><h3>Typische Stosszeiten</h3>${rushChart(spot, slot)}</section>
        <section class="dt-sec"><h3>Öffnungszeiten</h3><dl class="hours">${hoursList(spot, ctx.now.getDay())}</dl></section>
        <section class="dt-sec"><h3>Kontakt &amp; Reservation</h3>
          <a class="contact" href="${telHref(spot.phone)}">${icon('phone')}<span><b>${esc(spot.phone)}</b><small>${esc(spot.reservation)}</small></span></a>
        </section>
        <p class="dt-meta">${icon('calendar')}Stand der Daten: ${core.formatDate(data.DATA_DATE)} · Demo-Daten im Prototyp</p>
      </div>
      <div class="dt-actions">
        <a class="btn btn--ghost" href="${routeHref(spot)}" target="_blank" rel="noopener">${icon('route')}Route ab BBW</a>
        <button class="btn${inCompare ? ' btn--on' : ''}" type="button" data-action="compare" data-id="${spot.id}" aria-pressed="${inCompare}">
          ${icon(inCompare ? 'check' : 'compare')}${inCompare ? 'Im Vergleich' : 'Vergleichen'}</button>
      </div>`;
  }

  ZR.views = Object.freeze({ list, onboarding, detail, tags });
})(window);
