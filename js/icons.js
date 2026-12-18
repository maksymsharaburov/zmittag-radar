/* Zmittag-Radar – eigenes Icon-Set (24×24, Linien). icon('bowl') → SVG-String */
(function (root) {
  'use strict';

  const DOT = (cx, cy, r = 1.1) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor" stroke="none"/>`;
  const BOWL = '<path d="M3 11.5h18c0 4.7-4 8.5-9 8.5s-9-3.8-9-8.5z"/><path d="M8.5 20h7"/>';

  const PATHS = {
    // Essen
    wrap: '<path d="M6.2 20.4 16 6.1c1.3-1.6 4.2.2 3.3 2.1L9.6 22c-1.2 1.4-4.4.1-3.4-1.6z"/><path d="M10.2 13.4l3.4 2.1M12.6 9.9l3.3 2.1"/><path d="M15 4.5c.7-.9 1.6-1.3 2.6-1.2"/>',
    bowl: `${BOWL}<path d="M9 8c0-1.2 1.2-1.6 1.2-2.8M13.4 8c0-1.2 1.2-1.6 1.2-2.8"/>`,
    noodles: `${BOWL}<path d="M14.5 2.8 10.6 11M20 4l-6.6 7"/><path d="M6.5 11.5c.6-1.6 1.8-1.6 2.4 0 .6-1.6 1.8-1.6 2.4 0"/>`,
    pizza: `<path d="M12 3 3.6 19.2c5.3 2.6 11.5 2.6 16.8 0z"/><path d="M5.7 15.6c4 1.8 8.6 1.8 12.6 0"/>${DOT(11.4, 10.2)}${DOT(13.6, 13.8)}${DOT(9.6, 14.2, 0.9)}`,
    burger: '<path d="M4 10.5a8 6.2 0 0 1 16 0z"/><path d="M3 14h18"/><path d="M4.5 14c1.2 1.3 2.4 1.3 3.6 0s2.4-1.3 3.6 0 2.4 1.3 3.6 0 2.4-1.3 3.6 0"/><path d="M4 17.5h16v.8A2.2 2.2 0 0 1 17.8 20.5H6.2A2.2 2.2 0 0 1 4 18.3z"/>',
    sandwich: '<path d="M3 16.5 12 5l9 11.5z"/><path d="M3 16.5v2.7h18v-2.7"/><path d="M6.5 13.6c1.8.6 3.6.6 5.5 0s3.7-.6 5.5 0"/>',
    taco: '<path d="M2.5 18a9.5 9.5 0 0 1 19 0z"/><path d="M5.6 13.4c1.2-.8 2.2.3 3.3-.5s2.2.3 3.3-.5 2.2.3 3.3-.5 1.8 0 2.6-.1"/>',
    plate: '<circle cx="12" cy="13" r="6"/><circle cx="12" cy="13" r="3"/><path d="M2.6 4v4.6a1.4 1.4 0 0 0 2.8 0V4M4 8.6V21"/><path d="M21.4 4c-1.6.9-2.2 3-2.2 6.4h2.2V21"/>',
    // Bedienung
    walk: '<circle cx="13.5" cy="4.3" r="1.8"/><path d="M9.8 21l2.3-6.6 3 2.7V21"/><path d="M7.2 11.6l2.6-2.9 3.4-.6 2.2 3.5 2.9 1.2"/><path d="M12.2 14.4l1-6.2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    cash: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v.01M17.5 14.5v.01"/>',
    leaf: '<path d="M5 19.5C4.6 11 9.7 5.3 19.5 4.5 20 14 14.6 19.6 6 19.4"/><path d="M4.5 20 13 11.5"/>',
    bag: '<path d="M5.5 8.5h13l-1 12h-11z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>',
    ticket: '<path d="M3.5 7h17v3.2a1.9 1.9 0 0 0 0 3.6V17h-17v-3.2a1.9 1.9 0 0 0 0-3.6z"/><path d="M14.5 7.5v1.6M14.5 11.2v1.6M14.5 14.9v1.6"/>',
    phone: '<path d="M5.2 3.5h3.6l1.9 4.8-2.4 1.5a11.5 11.5 0 0 0 5.9 5.9l1.5-2.4 4.8 1.9v3.6a2 2 0 0 1-2.2 2A17 17 0 0 1 3.2 5.7a2 2 0 0 1 2-2.2z"/>',
    route: '<circle cx="6" cy="18.5" r="2"/><circle cx="18" cy="5.5" r="2"/><path d="M8 18.5h8a3.3 3.3 0 0 0 0-6.6H8a3.3 3.3 0 0 1 0-6.4h8"/>',
    compare: '<path d="M7 3.5 3 7.5l4 4"/><path d="M3 7.5h13.5"/><path d="M17 12.5l4 4-4 4"/><path d="M21 16.5H7.5"/>',
    dice: `<rect x="3.5" y="3.5" width="17" height="17" rx="4"/>${DOT(8.5, 8.5, 1.3)}${DOT(12, 12, 1.3)}${DOT(15.5, 15.5, 1.3)}`,
    info: `<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/>${DOT(12, 7.8, 1.1)}`,
    radar: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.8"/><path d="M12 12l6.4-6.4"/>${DOT(12, 12, 1.4)}`,
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    shield: '<path d="M12 3 20 6v6c0 5-3.4 8.1-8 9-4.6-.9-8-4-8-9V6z"/><path d="M8.6 12l2.4 2.4 4.4-4.6"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M2.8 20a6.2 6.2 0 0 1 12.4 0"/><circle cx="17.2" cy="9" r="2.5"/><path d="M16 14.2a5 5 0 0 1 5.4 4.9"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    flame: '<path d="M12 3c1 4 5.2 5.4 5.2 10.2a5.2 5.2 0 0 1-10.4 0c0-2.6 1.5-4.2 2.6-5.1.3 2 1.3 3 2.6 3-1.1-3 0-5.8 0-8.1z"/>',
    sort: '<path d="M7 4v16M3.5 7.5 7 4l3.5 3.5"/><path d="M17 20V4M13.5 16.5 17 20l3.5-3.5"/>',
    reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
    play: '<path d="M7.5 5v14l11-7z"/>'
  };

  /**
   * @param {string} name Icon-Name aus PATHS
   * @param {string} [cls] zusätzliche CSS-Klasse
   * @returns {string} SVG-Markup
   */
  function icon(name, cls = '') {
    const body = PATHS[name] || PATHS.info;
    return `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
  }

  /** Eigene Farbe pro Küche – für Cover-Kacheln, Pins und Kopfbereiche (wie Album-Cover). */
  const HUES = Object.freeze({
    wrap: '#ff7a45', bowl: '#ff4f81', noodles: '#ffb020', pizza: '#ff5a4e',
    burger: '#f7c02b', sandwich: '#3ecf8e', taco: '#b06cff', plate: '#4cc9ff'
  });
  const hue = (name) => HUES[name] || '#b8ff3c';

  root.ZR = Object.assign(root.ZR || {}, { icon, hue });
})(window);
