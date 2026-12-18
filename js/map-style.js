/*
 * Zmittag-Radar – Kartenlook für MapLibre: eigene Farben, 3D-Gebäude, Licht,
 * Umkreis-Ringe, Luftlinie und der Radar-Sweep als animierte Canvas-Ebene am Boden.
 */
(function (root) {
  'use strict';
  const ZR = root.ZR;

  const C = Object.freeze({
    land: '#121418', resid: '#15181d', park: '#123321', wood: '#10301e', water: '#0c2c47',
    road: '#2a2f38', roadCase: '#16191e', major: '#3a404b', majorCase: '#1b1e24', rail: '#262a31',
    bldFlat: '#1c2027', bldLow: '#252a33', bldMid: '#2c323d', bldHigh: '#363d4a',
    label: '#8d94a1', halo: '#0d0f12', white: '#ffffff', accent: '#b8ff3c', dark: '#0d0f12'
  });
  const SWEEP_MS = 5200;
  const SLICES = 120;
  const TAIL_DEG = 100;
  const M_PER_DEG = 111195;
  const HIDDEN = /^(poi_r|road_one_way|highway-shield|road_shield|airport|boundary|natural_earth|landcover_ice|aeroway)/;
  const MAJOR = /motorway|trunk|primary|secondary/;
  const GREEN = new Set(['park', 'landcover_grass', 'landuse_pitch', 'landuse_cemetery', 'landcover_wetland']);

  const paint = (map, id, prop, value) => { if (map.getLayer(id)) map.setPaintProperty(id, prop, value); };

  function roadColor(id) {
    if (/rail/.test(id)) return C.rail;
    if (/casing/.test(id)) return MAJOR.test(id) ? C.majorCase : C.roadCase;
    return MAJOR.test(id) ? C.major : C.road;
  }

  function styleLayer(map, layer) {
    const { id, type } = layer;
    const src = layer['source-layer'];
    if (HIDDEN.test(id)) return map.setLayoutProperty(id, 'visibility', 'none');
    if (type === 'background') return paint(map, id, 'background-color', C.land);
    if (src === 'water' && type === 'fill') return paint(map, id, 'fill-color', C.water);
    if (src === 'waterway' && type === 'line') return paint(map, id, 'line-color', C.water);
    if (GREEN.has(id)) { paint(map, id, 'fill-color', C.park); return paint(map, id, 'fill-opacity', 0.95); }
    if (id === 'park_outline') return map.setLayoutProperty(id, 'visibility', 'none');
    if (id === 'landcover_wood') { paint(map, id, 'fill-color', C.wood); return paint(map, id, 'fill-opacity', 0.9); }
    if (id === 'landuse_residential') return paint(map, id, 'fill-color', C.resid);
    if (id === 'building') { paint(map, id, 'fill-color', C.bldFlat); return paint(map, id, 'fill-outline-color', C.roadCase); }
    if (id === 'road_area_pattern') return map.setLayoutProperty(id, 'visibility', 'none');
    if (type === 'fill' && (src === 'landuse' || src === 'landcover' || src === 'aeroway')) {
      paint(map, id, 'fill-color', C.resid);
      return paint(map, id, 'fill-opacity', 0.9);
    }
    if (type === 'line' && src === 'transportation') {
      paint(map, id, 'line-color', roadColor(id));
      if (/^tunnel/.test(id)) paint(map, id, 'line-opacity', 0.45);
      return undefined;
    }
    if (type === 'symbol') {
      paint(map, id, 'text-color', C.label);
      paint(map, id, 'text-halo-color', C.halo);
      paint(map, id, 'text-halo-width', 1.6);
    }
    return undefined;
  }

  function styleBuildings(map) {
    const id = 'building-3d';
    if (!map.getLayer(id)) return;
    const grow = (prop) => ['interpolate', ['linear'], ['zoom'], 13.8, 0, 15, ['get', prop]];
    paint(map, id, 'fill-extrusion-color',
      ['interpolate', ['linear'], ['get', 'render_height'], 0, C.bldLow, 25, C.bldMid, 70, C.bldHigh]);
    paint(map, id, 'fill-extrusion-height', grow('render_height'));
    paint(map, id, 'fill-extrusion-base', grow('render_min_height'));
    paint(map, id, 'fill-extrusion-opacity', 0.94);
  }

  function styleAtmosphere(map) {
    map.setLight({ anchor: 'viewport', color: '#c9d6ff', intensity: 0.32, position: [1.3, 205, 32] });
    if (typeof map.setSky !== 'function') return;
    map.setSky({
      'sky-color': '#05060a', 'horizon-color': '#1b2a1a', 'fog-color': C.land,
      'sky-horizon-blend': 0.5, 'horizon-fog-blend': 0.6, 'fog-ground-blend': 0.85
    });
  }

  /** Färbt den OpenFreeMap-Stil im Zmittag-Look ein. */
  function restyle(map) {
    map.getStyle().layers.forEach((layer) => styleLayer(map, layer));
    styleBuildings(map);
    styleAtmosphere(map);
  }

  /* ---------- Geometrie ---------- */
  const lonScale = (lat) => M_PER_DEG * Math.cos((lat * Math.PI) / 180);

  /** Punkt in Richtung `deg` (0 = Norden, im Uhrzeigersinn) im Abstand `m` Meter. */
  function offset(center, deg, m) {
    const rad = (deg * Math.PI) / 180;
    return [center.lon + (Math.sin(rad) * m) / lonScale(center.lat), center.lat + (Math.cos(rad) * m) / M_PER_DEG];
  }

  function circle(center, r, steps = 160) {
    return Array.from({ length: steps + 1 }, (_, i) => offset(center, (i / steps) * 360, r));
  }

  /* ---------- Radar-Sweep: Tortenstücke am Boden, die nacheinander aufleuchten ---------- */
  function sweepData(center, r) {
    const step = 360 / SLICES;
    const origin = [center.lon, center.lat];
    const arc = (i) => [0, 1, 2, 3].map((k) => offset(center, (i + k / 3) * step, r));
    return {
      type: 'FeatureCollection',
      features: Array.from({ length: SLICES }, (_, i) => ({
        type: 'Feature',
        id: i,
        properties: {},
        geometry: { type: 'Polygon', coordinates: [[origin, ...arc(i), origin]] }
      }))
    };
  }

  /** Helligkeit eines Stücks: hell an der Vorderkante, verblasst über TAIL_DEG. */
  function sliceAlpha(index, headingDeg) {
    const mid = (index + 0.5) * (360 / SLICES);
    const age = (headingDeg - mid + 720) % 360;
    if (age > TAIL_DEG) return 0;
    return Math.round(0.4 * Math.pow(1 - age / TAIL_DEG, 1.6) * 50) / 50;
  }

  /**
   * @param {object} map MapLibre-Karte
   * @param {{lat:number,lon:number}} center
   * @param {number} t0 gemeinsamer Taktgeber (performance.now) für Sweep und Pins
   * @param {boolean} still ohne Animation (prefers-reduced-motion)
   */
  function addSweep(map, center, radius, t0, still, beforeId) {
    map.addSource('sweep', { type: 'geojson', data: sweepData(center, radius) });
    map.addSource('sweep-disc', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [circle(center, radius, 96)] } } });
    map.addLayer({ id: 'sweep-disc', type: 'fill', source: 'sweep-disc', paint: { 'fill-color': C.accent, 'fill-opacity': 0.06 } }, beforeId);
    map.addLayer({
      id: 'sweep', type: 'fill', source: 'sweep',
      paint: { 'fill-color': C.accent, 'fill-antialias': false, 'fill-opacity': ['coalesce', ['feature-state', 'a'], 0] }
    }, beforeId);

    let shown = new Array(SLICES).fill(-1);
    const paintAt = (heading) => {
      shown = shown.map((prev, i) => {
        const a = sliceAlpha(i, heading);
        if (a !== prev) map.setFeatureState({ source: 'sweep', id: i }, { a });
        return a;
      });
    };
    const tick = () => {
      paintAt((((performance.now() - t0) / SWEEP_MS) * 360) % 360);
      root.requestAnimationFrame(tick);
    };
    if (still) paintAt(40); else root.requestAnimationFrame(tick);

    return {
      setRadius(r) {
        map.getSource('sweep').setData(sweepData(center, r));
        map.getSource('sweep-disc').setData({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [circle(center, r, 96)] } });
        shown = new Array(SLICES).fill(-1);
        if (still) paintAt(40);
      }
    };
  }

  /* ---------- Ringe und Luftlinie ---------- */
  function addRings(map, center, radii, beforeId) {
    map.addSource('rings', {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: radii.map((r) => ({ type: 'Feature', properties: { r }, geometry: { type: 'LineString', coordinates: circle(center, r) } }))
      }
    });
    map.addLayer({ id: 'ring-dash', type: 'line', source: 'rings', paint: { 'line-color': C.white, 'line-width': 1.4, 'line-opacity': 0.4, 'line-dasharray': [2, 3] } }, beforeId);
    map.addLayer({ id: 'ring-glow', type: 'line', source: 'rings', paint: { 'line-color': C.accent, 'line-width': 14, 'line-opacity': 0.28, 'line-blur': 7 } }, beforeId);
    map.addLayer({ id: 'ring-active', type: 'line', source: 'rings', paint: { 'line-color': C.accent, 'line-width': 3.4 } }, beforeId);
  }

  function setActiveRing(map, radius) {
    const isActive = ['==', ['get', 'r'], radius];
    map.setFilter('ring-active', isActive);
    map.setFilter('ring-glow', isActive);
    map.setFilter('ring-dash', ['!', isActive]);
    map.setPaintProperty('ring-dash', 'line-opacity', ['case', ['>', ['get', 'r'], radius], 0.14, 0.38]);
  }

  const EMPTY = { type: 'FeatureCollection', features: [] };

  function addRoute(map) {
    map.addSource('route', { type: 'geojson', data: EMPTY });
    map.addLayer({ id: 'route-casing', type: 'line', source: 'route', layout: { 'line-cap': 'round' }, paint: { 'line-color': C.dark, 'line-width': 8 } });
    map.addLayer({ id: 'route', type: 'line', source: 'route', layout: { 'line-cap': 'round' }, paint: { 'line-color': C.accent, 'line-width': 4, 'line-dasharray': [0.1, 2] } });
  }

  function setRoute(map, from, to) {
    const line = from && to ? { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [from, to] } } : null;
    map.getSource('route').setData(line ? { type: 'FeatureCollection', features: [line] } : EMPTY);
  }

  ZR.mapStyle = Object.freeze({ SWEEP_MS, restyle, addSweep, addRings, setActiveRing, addRoute, setRoute });
})(window);
