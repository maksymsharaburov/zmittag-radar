// Tests für die reine Logik und die Projektziele aus dem Antrag.
// Ausführen: node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../js/core.js');
const { BBW, SPOTS } = require('../js/data.js');

const spots = core.enrich(SPOTS, BBW);
const noFilter = { radius: 1000, maxPrice: null, veg: false, takeaway: false, deals: false, openNow: false };
const friday = (h, m) => new Date(2026, 11, 11, h, m); // Fr 11.12.2026
const sunday = (h, m) => new Date(2026, 11, 13, h, m);

test('distanceM: 0 für denselben Punkt, ~111 km pro Breitengrad', () => {
  assert.equal(core.distanceM(BBW, BBW), 0);
  const d = core.distanceM({ lat: 47, lon: 8 }, { lat: 48, lon: 8 });
  assert.ok(Math.abs(d - 111195) < 50);
});

test('bearingDeg: Nord = 0°, Ost = 90°', () => {
  assert.ok(core.bearingDeg({ lat: 47, lon: 8 }, { lat: 48, lon: 8 }) < 0.01);
  assert.ok(Math.abs(core.bearingDeg({ lat: 47, lon: 8 }, { lat: 47, lon: 8.01 }) - 90) < 0.1);
});

test('walkMin: 1 km ≈ 12 Min., mindestens 1 Min.', () => {
  assert.equal(core.walkMin(1000), 12);
  assert.equal(core.walkMin(500), 6);
  assert.equal(core.walkMin(300), 4);
  assert.equal(core.walkMin(0), 1);
});

test('parseRanges / formatHM', () => {
  assert.deepEqual(core.parseRanges('11:00-14:00,17:30-21:30'), [[660, 840], [1050, 1290]]);
  assert.deepEqual(core.parseRanges(''), []);
  assert.equal(core.formatHM(840), '14:00');
  assert.throws(() => core.parseRanges('xx-14:00'));
});

test('openState: offen, bald zu, öffnet später, geschlossen', () => {
  const spot = { hours: ['', '11:00-14:00,17:30-21:30', '', '', '', '11:00-14:00,17:30-21:30', ''] };
  assert.deepEqual(core.openState(spot, friday(11, 50)), { open: true, tone: 'open', label: 'offen bis 14:00' });
  assert.equal(core.openState(spot, friday(13, 45)).tone, 'soon');
  assert.equal(core.openState(spot, friday(15, 0)).label, 'öffnet 17:30');
  assert.equal(core.openState(spot, friday(23, 0)).label, 'heute geschlossen');
  assert.equal(core.openState(spot, sunday(12, 0)).label, 'heute zu');
});

test('rushSlot / rushLevel / quietestSlot', () => {
  assert.equal(core.rushSlot(friday(10, 59)), -1);
  assert.equal(core.rushSlot(friday(11, 50)), 1);
  assert.equal(core.rushSlot(friday(13, 59)), 5);
  assert.equal(core.rushSlot(friday(14, 0)), -1);
  assert.equal(core.rushLevel(20).key, 'low');
  assert.equal(core.rushLevel(60).key, 'mid');
  assert.equal(core.rushLevel(90).key, 'high');
  assert.equal(core.quietestSlot([0, 40, 95, 100, 70, 30]), 5);
});

test('enrich verändert die Originaldaten nicht', () => {
  assert.equal(SPOTS[0].dist, undefined);
  assert.equal(typeof spots[0].dist, 'number');
});

test('applyFilters: Umkreis, Preis, Vegi, Take-away, Deals, offen', () => {
  const at = friday(11, 50);
  assert.ok(core.applyFilters(spots, { ...noFilter, radius: 300 }, at).every((s) => s.dist <= 300));
  assert.ok(core.applyFilters(spots, { ...noFilter, maxPrice: 10 }, at).every((s) => s.priceMin <= 10));
  assert.ok(core.applyFilters(spots, { ...noFilter, takeaway: true }, at).every((s) => s.takeaway));
  assert.ok(core.applyFilters(spots, { ...noFilter, deals: true }, at).every((s) => s.coupon));
  assert.ok(core.applyFilters(spots, { ...noFilter, veg: true }, at).every((s) => s.veg !== 'nein'));
  const open = core.applyFilters(spots, { ...noFilter, openNow: true }, sunday(12, 0));
  assert.ok(open.every((s) => core.openState(s, sunday(12, 0)).open));
});

test('sortSpots sortiert ohne Mutation', () => {
  const byPrice = core.sortSpots(spots, 'price');
  assert.notEqual(byPrice, spots);
  for (let i = 1; i < byPrice.length; i++) assert.ok(byPrice[i - 1].priceMin <= byPrice[i].priceMin);
  const byDist = core.sortSpots(spots, 'distance');
  for (let i = 1; i < byDist.length; i++) assert.ok(byDist[i - 1].dist <= byDist[i].dist);
});

test('chf / formatDist / formatDate / esc', () => {
  assert.equal(core.chf(10), '10.–');
  assert.equal(core.chf(11.5), '11.50');
  assert.equal(core.formatDist(112), '110 m');
  assert.equal(core.formatDist(1250), '1.3 km');
  assert.equal(core.formatDate('2026-11-27'), '27.11.2026');
  assert.equal(core.esc('<a href="x">\'&'), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;');
});

test('compareSummary nennt Unterschiede', () => {
  const [a, b] = [spots[0], spots[spots.length - 1]];
  assert.match(core.compareSummary(a, b), /näher/);
  assert.match(core.compareSummary(a, a), /gleichauf/);
});

// ---- Projektziele aus dem Antrag ----
test('F1: mind. 15 Food-Spots im Umkreis von 1 km, Pflichtangaben vollständig', () => {
  assert.ok(spots.length >= 15);
  for (const s of spots) {
    assert.ok(s.dist <= 1000, `${s.name} liegt ${s.dist} m entfernt`);
    assert.equal(s.hours.length, 7, `${s.name}: Öffnungszeiten`);
    assert.equal(s.rush.length, 6, `${s.name}: Stosszeiten`);
    assert.ok(s.menu.length > 0 && s.phone && s.reservation && s.priceMin <= s.priceMax, s.name);
  }
});

test('F5: mind. 3 Coupons, S3: mind. 5 Spots mit Mittagessen bis CHF 12', () => {
  assert.ok(spots.filter((s) => s.coupon).length >= 3);
  assert.ok(spots.filter((s) => s.priceMin <= 12).length >= 5);
});

test('Szenario Lea: 500 m + bis CHF 12 → 4 Spots, Take-away mit Lernenden-Rabatt dabei', () => {
  const result = core.applyFilters(spots, { ...noFilter, radius: 500, maxPrice: 12 }, friday(11, 50));
  assert.equal(result.length, 4);
  assert.ok(result.some((s) => s.takeaway && s.coupon && s.coupon.offer === '−10 %'));
});
