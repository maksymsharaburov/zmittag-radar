/*
 * Zmittag-Radar – reine Logik (ohne DOM). Wird im Browser und in den Tests genutzt.
 * Alle Funktionen sind seiteneffektfrei und geben neue Objekte zurück.
 */
(function (root) {
  'use strict';

  const EARTH_RADIUS_M = 6371000;
  const MIN_PER_KM = 12;            // Projektantrag: 1 km ≈ 12 Min. zu Fuss
  const RUSH_START_MIN = 11 * 60;   // erster Stosszeit-Slot 11:00
  const RUSH_SLOT_MIN = 30;
  const RUSH_LABELS = ['11:00', '11:30', '12:00', '12:30', '13:00', '13:30'];
  const DAY_SHORT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
  const VEG_LABEL = { vegan: 'Vegan & Vegi', ja: 'Vegi-Auswahl', optionen: 'Vegi-Optionen', nein: 'Kein Vegi' };

  const toRad = (deg) => (deg * Math.PI) / 180;

  /** Luftlinie in Metern. @param {{lat:number,lon:number}} a @param {{lat:number,lon:number}} b */
  function distanceM(a, b) {
    const dLat = toRad(b.lat - a.lat);
    const dLon = toRad(b.lon - a.lon);
    const h = Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
  }

  /** Richtung von a nach b in Grad (0 = Nord, im Uhrzeigersinn). */
  function bearingDeg(a, b) {
    const y = Math.sin(toRad(b.lon - a.lon)) * Math.cos(toRad(b.lat));
    const x = Math.cos(toRad(a.lat)) * Math.sin(toRad(b.lat)) -
      Math.sin(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.cos(toRad(b.lon - a.lon));
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  }

  /** Gehzeit in Minuten (aufgerundet, mind. 1). @param {number} meters */
  function walkMin(meters) {
    return Math.max(1, Math.ceil((meters / 1000) * MIN_PER_KM));
  }

  /** "11:00-14:00,17:30-21:30" → [[660, 840], [1050, 1290]] */
  function parseRanges(spec) {
    if (!spec) return [];
    return spec.split(',').map((range) => range.split('-').map(toMinutes));
  }

  function toMinutes(hhmm) {
    const [h, m] = hhmm.trim().split(':').map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) throw new Error(`Ungültige Zeit: ${hhmm}`);
    return h * 60 + m;
  }

  /** 840 → "14:00" */
  function formatHM(minutes) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  const minutesOf = (date) => date.getHours() * 60 + date.getMinutes();

  /**
   * Öffnungsstatus zu einem Zeitpunkt.
   * @returns {{open:boolean, tone:'open'|'soon'|'closed', label:string}}
   */
  function openState(spot, date) {
    const ranges = parseRanges(spot.hours[date.getDay()]);
    const now = minutesOf(date);
    const current = ranges.find(([start, end]) => now >= start && now < end);
    if (current) {
      const closingSoon = current[1] - now <= 30;
      return { open: true, tone: closingSoon ? 'soon' : 'open', label: `offen bis ${formatHM(current[1])}` };
    }
    const next = ranges.find(([start]) => start > now);
    if (next) return { open: false, tone: 'closed', label: `öffnet ${formatHM(next[0])}` };
    return { open: false, tone: 'closed', label: ranges.length ? 'heute geschlossen' : 'heute zu' };
  }

  /** Index des Stosszeit-Slots (0–5) oder -1 ausserhalb 11:00–14:00. */
  function rushSlot(date) {
    const idx = Math.floor((minutesOf(date) - RUSH_START_MIN) / RUSH_SLOT_MIN);
    return idx >= 0 && idx < RUSH_LABELS.length ? idx : -1;
  }

  /** @param {number} value 0–100 @returns {{key:string,label:string}} */
  function rushLevel(value) {
    if (value < 45) return { key: 'low', label: 'ruhig' };
    if (value < 75) return { key: 'mid', label: 'mässig' };
    return { key: 'high', label: 'voll' };
  }

  /** Ruhigster Slot innerhalb der Öffnungszeit (Wert > 0). */
  function quietestSlot(rush) {
    return rush.reduce((best, value, idx) =>
      (value > 0 && (best === -1 || value < rush[best]) ? idx : best), -1);
  }

  /** Ergänzt Distanz, Gehzeit und Richtung ab BBW – gibt neue Objekte zurück. */
  function enrich(spots, origin) {
    return spots.map((spot) => {
      const dist = Math.round(distanceM(origin, spot));
      return { ...spot, dist, walk: walkMin(dist), bearing: bearingDeg(origin, spot) };
    });
  }

  /**
   * @param {Array<object>} spots angereicherte Spots
   * @param {{radius:number,maxPrice:number|null,veg:boolean,takeaway:boolean,deals:boolean,openNow:boolean}} f
   * @param {Date} date
   */
  function applyFilters(spots, f, date) {
    return spots.filter((s) =>
      s.dist <= f.radius &&
      (f.maxPrice == null || s.priceMin <= f.maxPrice) &&
      (!f.veg || s.veg !== 'nein') &&
      (!f.takeaway || s.takeaway) &&
      (!f.deals || Boolean(s.coupon)) &&
      (!f.openNow || openState(s, date).open));
  }

  /** @param {'distance'|'price'} by */
  function sortSpots(spots, by) {
    const compare = by === 'price'
      ? (a, b) => a.priceMin - b.priceMin || a.dist - b.dist
      : (a, b) => a.dist - b.dist;
    return [...spots].sort(compare);
  }

  /** 10 → "10.–", 11.5 → "11.50" */
  function chf(value) {
    return Number.isInteger(value) ? `${value}.–` : value.toFixed(2);
  }

  function formatDist(meters) {
    return meters < 1000 ? `${Math.round(meters / 10) * 10} m` : `${(meters / 1000).toFixed(1)} km`;
  }

  /** "2026-11-27" → "27.11.2026" (ohne UTC-Verschiebung). */
  function formatDate(iso) {
    const [y, m, d] = iso.split('-');
    return `${d}.${m}.${y}`;
  }

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  /** Escaped Text für HTML-Strings. */
  function esc(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ESC[ch]);
  }

  /** Vergleicht zwei Spots und liefert ein kurzes Fazit. */
  function compareSummary(a, b) {
    const parts = [];
    if (a.walk !== b.walk) {
      const [near, far] = a.walk < b.walk ? [a, b] : [b, a];
      parts.push(`${near.name} ist ${far.walk - near.walk} Min. näher`);
    }
    if (a.priceMin !== b.priceMin) {
      const [cheap, pricey] = a.priceMin < b.priceMin ? [a, b] : [b, a];
      parts.push(`${cheap.name} ist ab CHF ${chf(pricey.priceMin - cheap.priceMin)} günstiger`);
    }
    if (Boolean(a.coupon) !== Boolean(b.coupon)) {
      parts.push(`nur ${(a.coupon ? a : b).name} hat einen Lernenden-Deal`);
    }
    return parts.length ? `${parts.join(', ')}.` : 'Beide liegen gleichauf – entscheide nach Lust und Laune.';
  }

  const api = Object.freeze({
    MIN_PER_KM, RUSH_LABELS, DAY_SHORT, DAY_ORDER, VEG_LABEL,
    distanceM, bearingDeg, walkMin, parseRanges, formatHM, openState,
    rushSlot, rushLevel, quietestSlot, enrich, applyFilters, sortSpots,
    chf, formatDist, formatDate, esc, compareSummary
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.ZR = Object.assign(root.ZR || {}, { core: api });
  }
})(typeof window !== 'undefined' ? window : globalThis);
