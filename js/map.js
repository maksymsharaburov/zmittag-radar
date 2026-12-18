/* Zmittag-Radar – 3D-Karte (MapLibre + OpenStreetMap-Daten von OpenFreeMap) mit Radar, Ringen und Pins. */
(function (root) {
  'use strict';
  const ZR = root.ZR;
  const { core, data, icon, mapStyle } = ZR;

  const STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';
  const RADII = [300, 500, 1000];
  const PITCH_3D = 58;
  const BEARING_3D = -18;
  const COMPACT_BELOW_ZOOM = 15.4; // darunter zeigen Pins nur das Icon
  const FLY_MS = 550;               // Kameraflug bei Umkreis/Spot-Wechsel
  const INTRO_MS = 2200;
  const PITCH_ZOOM_BONUS = 0.25;    // geneigt wirkt alles kleiner – etwas näher ran
  const PITCH_HEIGHT = 0.6;         // so viel Höhe braucht ein Kreis bei 58° Neigung
  const NEAR_LIFT = 0.2;            // vordere Kreishälfte wirkt grösser: Mitte etwas anheben
  const EARTH_M = 40075016.686;
  const PAD = Object.freeze({ top: 76, bottom: 44, side: 32 });
  const M_PER_DEG = 111195;
  const reduceMotion = root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const center = { lat: data.BBW.lat, lon: data.BBW.lon };
  const centerLngLat = [center.lon, center.lat];
  const markers = new Map();
  const ringTags = new Map();

  let gl = null;
  let map = null;
  let sweep = null;
  let routeTag = null;
  let ready = false;
  let is3d = true;
  let introDone = false;
  let t0 = 0;
  let wanted = { radius: 1000, padRight: 0, focus: null };

  const lonScale = Math.cos((center.lat * Math.PI) / 180) * M_PER_DEG;
  const ringText = (r) => `${r < 1000 ? `${r} m` : '1 km'} · ${core.walkMin(r)} Min`;

  function boundsAround(points, minMeters) {
    const lats = points.map((p) => p[1]);
    const lons = points.map((p) => p[0]);
    const padLat = minMeters / M_PER_DEG;
    const padLon = minMeters / lonScale;
    return [[Math.min(...lons) - padLon, Math.min(...lats) - padLat], [Math.max(...lons) + padLon, Math.max(...lats) + padLat]];
  }

  function domMarker(cls, html, lngLat) {
    const el = document.createElement('div');
    el.className = cls;
    el.innerHTML = html;
    return new gl.Marker({ element: el, anchor: 'center' }).setLngLat(lngLat).addTo(map);
  }

  /** Endlos-Animation im selben Takt wie der Radar-Sweep. */
  function syncedLoop(el, keyframes, offsetMs) {
    if (reduceMotion || !el.animate) return;
    const anim = el.animate(keyframes, { duration: mapStyle.SWEEP_MS, iterations: Infinity });
    anim.startTime = t0 + offsetMs;
  }

  function pinHtml(spot, index) {
    const deal = spot.coupon ? '<span class="pin__deal" aria-hidden="true">%</span>' : '';
    return `<div class="pin${spot.coupon ? ' pin--deal' : ''}" style="--float:${(index % 6) * -0.5}s;--hue:${ZR.hue(spot.icon)}">
      <span class="pin__shadow"></span><span class="pin__ping"></span><span class="pin__dot"></span>
      <span class="pin__body"><span class="pin__bubble">${icon(spot.icon)}</span><span class="pin__price">${core.chf(spot.priceMin)}</span>${deal}</span>
    </div>`;
  }

  function addSpotMarker(spot, index, onSelect) {
    const marker = domMarker('pin-wrap', pinHtml(spot, index), [spot.lon, spot.lat]);
    const el = marker.getElement();
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `${spot.name}, ${spot.walk} Min., ab CHF ${core.chf(spot.priceMin)}`);
    el.addEventListener('click', (event) => { event.stopPropagation(); onSelect(spot.id); });
    el.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(spot.id); }
    });
    syncedLoop(el.querySelector('.pin__ping'), [
      { transform: 'scale(.4)', opacity: 0.9, offset: 0 },
      { transform: 'scale(2.6)', opacity: 0, offset: 0.22 },
      { transform: 'scale(2.6)', opacity: 0, offset: 1 }
    ], (spot.bearing / 360) * mapStyle.SWEEP_MS);
    markers.set(spot.id, marker);
  }

  function addStaticMarkers() {
    domMarker('bbw-wrap', '<div class="bbw"><span class="bbw__beam"></span><span class="bbw__pulse"></span><span class="bbw__tag">BBW</span></div>', centerLngLat)
      .getElement().style.zIndex = 900;
    RADII.forEach((r) => {
      const tag = domMarker('ring-tag-wrap', `<span class="ring-tag">${ringText(r)}</span>`, [center.lon, center.lat + r / M_PER_DEG]);
      ringTags.set(r, tag);
    });
  }

  /* ---------- Kamera ---------- */
  const camBearing = () => {
    if (!is3d) return 0;
    const current = map.getBearing();
    return introDone && Math.abs(current) > 1 ? current : BEARING_3D;
  };

  function fly(camera, duration = FLY_MS) {
    map.flyTo({
      ...camera,
      bearing: camBearing(),
      pitch: is3d ? PITCH_3D : 0,
      duration: reduceMotion ? 0 : duration,
      curve: 1.25,
      essential: true
    });
  }

  /** Zoom, bei dem der Umkreis die Karte füllt; in 3D zählt vor allem die Breite. */
  function zoomForRadius(radius, padRight) {
    const el = map.getContainer();
    const width = el.clientWidth - 2 * PAD.side - padRight;
    const height = (el.clientHeight - PAD.top - PAD.bottom) / (is3d ? PITCH_HEIGHT : 1);
    const metersPerPx = (2 * radius * (is3d ? 1.2 : 1.06)) / Math.max(120, Math.min(width, height));
    return Math.log2((EARTH_M * Math.cos((center.lat * Math.PI) / 180)) / (512 * metersPerPx));
  }

  function flyToBounds(bounds, padRight, maxZoom) {
    const cam = map.cameraForBounds(bounds, { padding: { top: PAD.top, bottom: PAD.bottom, left: PAD.side, right: PAD.side + padRight }, bearing: camBearing() });
    if (!cam) return;
    fly({ center: cam.center, zoom: Math.min(cam.zoom + (is3d ? PITCH_ZOOM_BONUS : 0), maxZoom) });
  }

  function applyRadius(duration) {
    mapStyle.setActiveRing(map, wanted.radius);
    sweep.setRadius(wanted.radius);
    ringTags.forEach((tag, r) => tag.getElement().classList.toggle('is-active', r === wanted.radius));
    if (wanted.focus) return;
    const lift = is3d ? Math.round(map.getContainer().clientHeight * NEAR_LIFT) : 0;
    fly({ center: centerLngLat, zoom: zoomForRadius(wanted.radius, wanted.padRight), padding: { top: 0, bottom: lift, left: 0, right: wanted.padRight } }, duration);
  }

  function applyFocus() {
    const spot = wanted.focus;
    if (routeTag) { routeTag.remove(); routeTag = null; }
    if (!spot) { mapStyle.setRoute(map, null, null); return; }
    const to = [spot.lon, spot.lat];
    mapStyle.setRoute(map, centerLngLat, to);
    const mid = [(center.lon + spot.lon) / 2, (center.lat + spot.lat) / 2];
    routeTag = domMarker('route-tag-wrap', `<span class="route-tag">${icon('walk')}${spot.walk} Min</span>`, mid);
    routeTag.getElement().style.zIndex = 1100;
    flyToBounds(boundsAround([centerLngLat, to], 90), wanted.padRight, 17.4);
  }

  function onLoad() {
    const attrib = map.getContainer().querySelector('.maplibregl-ctrl-attrib');
    if (attrib) attrib.classList.remove('maplibregl-compact-show');
    mapStyle.restyle(map);
    const before = map.getLayer('building-3d') ? 'building-3d' : undefined;
    mapStyle.addRings(map, center, RADII, before);
    sweep = mapStyle.addSweep(map, center, wanted.radius, t0, reduceMotion, before);
    mapStyle.addRoute(map);
    ready = true;
    applyRadius(INTRO_MS);
    if (wanted.focus) applyFocus();
    introDone = true;
  }

  /**
   * @param {HTMLElement} el Container
   * @param {{onSelect:(id:string)=>void, spots:Array<object>}} opts
   * @returns {boolean} false, wenn MapLibre/WebGL nicht verfügbar ist
   */
  function init(el, opts) {
    gl = root.maplibregl;
    if (!gl) return false;
    t0 = performance.now();
    map = new gl.Map({
      container: el,
      style: STYLE_URL,
      center: centerLngLat,
      zoom: 13.4,
      pitch: 0,
      bearing: 0,
      maxPitch: 72,
      minZoom: 12.5,
      maxZoom: 19,
      maxBounds: boundsAround([centerLngLat], 9000),
      attributionControl: { compact: true },
      dragRotate: true,
      cooperativeGestures: false
    });
    map.scrollZoom.setWheelZoomRate(1 / 200); // Standard 1/450 – Mausrad zoomt doppelt so schnell
    map.scrollZoom.setZoomRate(1 / 45);       // Standard 1/100 – Trackpad zoomt schneller
    map.addControl(new gl.NavigationControl({ visualizePitch: true, showCompass: true }), 'bottom-right');
    const markDensity = () => el.classList.toggle('is-far', map.getZoom() < COMPACT_BELOW_ZOOM);
    map.on('zoom', markDensity);
    markDensity();
    map.on('load', onLoad);
    map.on('error', (event) => root.console.error('Kartenfehler', event && event.error));

    addStaticMarkers();
    opts.spots.forEach((spot, i) => addSpotMarker(spot, i, opts.onSelect));
    return true;
  }

  /** Hebt Treffer hervor, graut den Rest aus, markiert den aktiven Spot. */
  function update(matchIds, activeId) {
    markers.forEach((marker, id) => {
      const el = marker.getElement();
      const isMatch = matchIds.has(id);
      const isActive = id === activeId;
      el.classList.toggle('is-ghost', !isMatch && !isActive);
      el.classList.toggle('is-active', isActive);
      el.style.zIndex = isActive ? 1000 : isMatch ? 500 : 100;
    });
  }

  function setRadius(radius, padRight = 0) {
    wanted = { ...wanted, radius, padRight };
    if (ready) applyRadius(FLY_MS);
  }

  function focus(spot, padRight = 0) {
    wanted = { ...wanted, focus: spot, padRight };
    if (ready) applyFocus();
  }

  function clearFocus() {
    const hadFocus = Boolean(wanted.focus);
    wanted = { ...wanted, focus: null, padRight: 0 };
    if (!ready) return;
    applyFocus();
    if (hadFocus && introDone) applyRadius(FLY_MS);
  }

  /** Wechselt zwischen 3D (geneigt, gedreht) und 2D (Draufsicht). @returns {boolean} 3D aktiv */
  function toggle3d() {
    if (!map) return is3d;
    is3d = !is3d;
    if (!ready) return is3d;
    if (wanted.focus) applyFocus(); else applyRadius(FLY_MS);
    return is3d;
  }

  function invalidate() {
    if (map) map.resize();
  }

  ZR.mapView = Object.freeze({ init, update, setRadius, focus, clearFocus, toggle3d, invalidate });
})(window);
