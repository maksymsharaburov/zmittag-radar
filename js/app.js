/* Zmittag-Radar – App: Zustand, Rendering, Ereignisse. Zustand wird nie verändert, nur ersetzt. */
(function (root) {
  'use strict';
  const ZR = root.ZR;
  const { core, data, icon, mapView, views, pages } = ZR;

  const VIEWS = ['radar', 'deals', 'vergleich', 'info'];
  const ONBOARD_KEY = 'zr.onboarding.v1';
  const DEMO_TIME = [11, 50];
  const DRAWER_W = 470;
  const DEFAULT_FILTERS = Object.freeze({ radius: 1000, maxPrice: null, veg: false, takeaway: false, deals: false, openNow: false });
  const SPOTS = core.enrich(data.SPOTS, data.BBW);
  const byId = new Map(SPOTS.map((s) => [s.id, s]));
  const mobileQuery = root.matchMedia('(max-width: 899px)');
  const wideQuery = root.matchMedia('(min-width: 1280px)'); // nur hier liegt die Schublade über der Karte

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];

  const storage = {
    get(key) { try { return root.localStorage.getItem(key); } catch (e) { return null; } },
    set(key, value) { try { root.localStorage.setItem(key, value); } catch (e) { /* privater Modus: ohne Speicherung weiter */ } }
  };

  const viewFromHash = () => (VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'radar');

  let state = Object.freeze({
    view: viewFromHash(), ...DEFAULT_FILTERS, sort: 'distance', activeId: null,
    compare: [], demo: false, onboarding: storage.get(ONBOARD_KEY) !== 'done'
  });
  let lastListIds = '';
  let lastFocus = null;
  let toastTimer = 0;
  let mapReady = false;

  /** Aktuelle Zeit – im Demo-Modus immer 11:50 an einem Werktag. */
  function now() {
    const real = new Date();
    if (!state.demo) return real;
    const demo = new Date(real);
    demo.setHours(DEMO_TIME[0], DEMO_TIME[1], 0, 0);
    const back = { 0: 2, 6: 1 }[demo.getDay()] || 0;
    demo.setDate(demo.getDate() - back);
    return demo;
  }

  function setState(patch) {
    const prev = state;
    state = Object.freeze({ ...state, ...patch });
    render(prev);
  }

  const drawerPad = () => (wideQuery.matches && state.activeId ? DRAWER_W : 0);

  /* ---------- Rendering ---------- */
  function renderView(prev) {
    $$('[data-view]').forEach((el) => { el.hidden = el.dataset.view !== state.view; });
    $$('[data-tab]').forEach((el) => el.toggleAttribute('aria-current', el.dataset.tab === state.view));
    document.body.dataset.screen = state.view;
    if (prev && prev.view !== state.view) root.scrollTo({ top: 0 });
    if (state.view === 'radar' && mapReady) requestAnimationFrame(mapView.invalidate);
  }

  function renderFilters() {
    $$('[data-action="radius"]').forEach((b) => b.setAttribute('aria-checked', String(+b.dataset.value === state.radius)));
    $$('[data-action="price"]').forEach((b) => {
      const value = b.dataset.value ? +b.dataset.value : null;
      b.setAttribute('aria-checked', String(value === state.maxPrice));
    });
    $$('[data-action="toggle"]').forEach((b) => b.setAttribute('aria-pressed', String(state[b.dataset.key])));
    $$('[data-action="sort"]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.value === state.sort)));
  }

  function summaryText() {
    const parts = [state.radius < 1000 ? `${state.radius} m` : '1 km'];
    if (state.maxPrice) parts.push(`bis CHF ${state.maxPrice}`);
    if (state.veg) parts.push('vegi');
    if (state.takeaway) parts.push('Take-away');
    if (state.deals) parts.push('mit Deal');
    if (state.openNow) parts.push('jetzt offen');
    return parts.join(' · ');
  }

  function renderResults(results, ctx) {
    const ids = results.map((s) => s.id).join();
    const listEl = $('[data-list]');
    listEl.dataset.anim = ids !== lastListIds ? 'in' : '';
    lastListIds = ids;
    listEl.innerHTML = views.list(results, ctx);
    $('[data-count]').textContent = results.length;
    $('[data-count-label]').textContent = results.length === 1 ? 'Spot gefunden' : 'Spots gefunden';
    $('[data-summary]').textContent = summaryText();
    $('[data-hud-count]').textContent = results.length;
    $('[data-hud-radius]').textContent = state.radius < 1000 ? `${state.radius} m` : '1 km';
    $('[data-onboarding]').innerHTML = state.onboarding ? views.onboarding() : '';
  }

  function renderDetail(prev, ctx) {
    const drawer = $('[data-drawer]');
    const content = $('[data-drawer-content]');
    const spot = byId.get(state.activeId);
    const opened = spot && prev.activeId !== state.activeId;
    if (spot) {
      const scroll = content.scrollTop;
      content.innerHTML = views.detail(spot, ctx);
      content.scrollTop = opened ? 0 : scroll;
    }
    drawer.classList.toggle('is-open', Boolean(spot));
    drawer.setAttribute('aria-hidden', String(!spot));
    drawer.inert = !spot;
    $('[data-backdrop]').classList.toggle('is-on', Boolean(spot) && mobileQuery.matches);
    document.body.classList.toggle('lock', Boolean(spot) && mobileQuery.matches);
    if (opened) {
      lastFocus = lastFocus || document.activeElement;
      mapView.focus(spot, drawerPad());
      requestAnimationFrame(() => content.querySelector('.dt-close').focus({ preventScroll: true }));
    } else if (!spot && prev.activeId) {
      mapView.clearFocus();
      if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
      lastFocus = null;
    }
  }

  function renderPages(ctx) {
    if (state.view === 'deals') $('[data-page="deals"]').innerHTML = pages.deals(SPOTS);
    if (state.view === 'vergleich') $('[data-page="vergleich"]').innerHTML = pages.compare(SPOTS, ctx);
    if (state.view === 'info') $('[data-page="info"]').innerHTML = pages.info(SPOTS);
  }

  function renderTray() {
    const trayEl = $('[data-tray]');
    const show = state.compare.length > 0 && state.view === 'radar';
    trayEl.classList.toggle('is-on', show);
    trayEl.inert = !show;
    if (show) trayEl.innerHTML = pages.tray(SPOTS, state.compare);
    const badge = $('[data-compare-count]');
    badge.textContent = state.compare.length;
    badge.hidden = state.compare.length === 0;
  }

  function renderClock() {
    const t = now();
    $('[data-clock-time]').textContent = core.formatHM(t.getHours() * 60 + t.getMinutes());
    $('[data-clock-mode]').textContent = state.demo ? 'Demo' : core.DAY_SHORT[t.getDay()];
    $('[data-action="toggle-demo"]').setAttribute('aria-pressed', String(state.demo));
  }

  function render(prev = {}) {
    const t = now();
    const ctx = { now: t, slot: core.rushSlot(t), compare: state.compare, activeId: state.activeId, radius: state.radius };
    const results = core.sortSpots(core.applyFilters(SPOTS, state, t), state.sort);
    if (prev.view !== state.view) renderView(prev);
    renderFilters();
    renderResults(results, ctx);
    mapView.update(new Set(results.map((s) => s.id)), state.activeId);
    if (prev.radius !== state.radius && mapReady) mapView.setRadius(state.radius, drawerPad());
    renderDetail(prev, ctx);
    renderPages(ctx);
    renderTray();
    renderClock();
    if (state.onboarding !== prev.onboarding && !state.onboarding) storage.set(ONBOARD_KEY, 'done');
  }

  /* ---------- Aktionen ---------- */
  function toast(message) {
    const el = $('[data-toast]');
    el.textContent = message;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 3600);
  }

  function toggleCompare(id) {
    const list = state.compare;
    if (list.includes(id)) return setState({ compare: list.filter((x) => x !== id) });
    if (list.length < 2) {
      if (list.length === 1) toast('Zwei Spots gewählt – bereit zum Vergleichen.');
      return setState({ compare: [...list, id] });
    }
    toast(`${byId.get(list[0]).name} ersetzt durch ${byId.get(id).name}.`);
    return setState({ compare: [list[1], id] });
  }

  function surprise(button) {
    const pool = core.applyFilters(SPOTS, state, now()).filter((s) => s.id !== state.activeId);
    if (!pool.length) return toast('Keine weiteren Spots im Radar – lockere die Filter.');
    const pick = pool[Math.floor(Math.random() * pool.length)];
    button.classList.remove('is-rolling');
    void button.offsetWidth; // Animation neu starten
    button.classList.add('is-rolling');
    toast(`Heute mal: ${pick.name} – ${pick.walk} Min. entfernt.`);
    return setState({ activeId: pick.id });
  }

  function showCoupon(id) {
    const spot = byId.get(id);
    const dialog = $('[data-coupon-dialog]');
    if (!spot || !spot.coupon) return;
    dialog.innerHTML = pages.couponDialog(spot, new Date());
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  function closeCoupon() {
    const dialog = $('[data-coupon-dialog]');
    if (dialog.open) dialog.close();
  }

  function playLea() {
    if (location.hash !== '#radar') location.hash = '#radar';
    setState({ ...DEFAULT_FILTERS, radius: 500, maxPrice: 12, demo: true, activeId: null, view: 'radar' });
    toast('11:50 Uhr. Lea hat CHF 12 dabei: 500 m + bis CHF 12 → 4 Spots. Beim Kebab gibt’s 10 % Rabatt.');
    if (mobileQuery.matches) $('.results').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const ACTIONS = {
    radius: (el) => setState({ radius: +el.dataset.value }),
    price: (el) => setState({ maxPrice: el.dataset.value ? +el.dataset.value : null }),
    toggle: (el) => setState({ [el.dataset.key]: !state[el.dataset.key] }),
    sort: (el) => setState({ sort: el.dataset.value }),
    open: (el) => setState({ activeId: el.dataset.id }),
    'open-spot': (el) => { location.hash = '#radar'; setState({ view: 'radar', activeId: el.dataset.id }); },
    'close-detail': () => setState({ activeId: null }),
    compare: (el) => toggleCompare(el.dataset.id),
    'clear-compare': () => setState({ compare: [] }),
    'go-compare': () => { location.hash = '#vergleich'; },
    'show-coupon': (el) => showCoupon(el.dataset.id),
    'close-coupon': closeCoupon,
    'toggle-demo': () => {
      setState({ demo: !state.demo });
      toast(state.demo ? 'Demo-Modus: Es ist 11:50 an einem Werktag.' : 'Live-Zeit aktiv.');
    },
    surprise: (el) => surprise(el),
    widen: () => setState({ radius: 1000 }),
    reset: () => setState({ ...DEFAULT_FILTERS }),
    lea: playLea,
    'map-mode': (el) => el.setAttribute('aria-pressed', String(mapView.toggle3d())),
    'dismiss-onboarding': () => setState({ onboarding: false })
  };

  function onClick(event) {
    const el = event.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const action = ACTIONS[el.dataset.action];
    if (!action) return;
    event.preventDefault();
    action(el);
  }

  function onKey(event) {
    if (event.key === 'Escape' && state.activeId && !$('[data-coupon-dialog]').open) setState({ activeId: null });
  }

  function tick() {
    renderClock();
    const clockEl = document.querySelector('[data-cpn-clock]');
    if (clockEl) clockEl.textContent = pages.TIME_FMT.format(new Date());
  }

  function init() {
    $$('[data-icon]').forEach((el) => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)));
    $('[data-data-date]').textContent = core.formatDate(data.DATA_DATE);
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    root.addEventListener('hashchange', () => setState({ view: viewFromHash() }));
    mobileQuery.addEventListener('change', () => render({ ...state, activeId: state.activeId }));
    $('[data-coupon-dialog]').addEventListener('click', (e) => { if (e.target === e.currentTarget) closeCoupon(); });

    try {
      mapReady = mapView.init($('#map'), { spots: SPOTS, onSelect: (id) => setState({ activeId: id }) });
    } catch (error) {
      mapReady = false;
      root.console.error('Karte konnte nicht initialisiert werden', error);
    }
    if (!mapReady) $('#map').innerHTML = '<p class="map-error">Die Karte konnte nicht geladen werden. Die Liste unten funktioniert trotzdem.</p>';

    render();
    let lastMinute = new Date().getMinutes();
    setInterval(() => {
      tick();
      const minute = new Date().getMinutes();
      if (minute !== lastMinute && !state.demo) { lastMinute = minute; render(state); }
    }, 1000);
  }

  init();
})(window);
