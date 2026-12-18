/*
 * Zmittag-Radar – Datensatz
 * --------------------------------------------------------------
 * DEMO-DATEN: Namen, Preise, Coupons und Telefonnummern sind erfunden.
 * Die Standorte liegen auf echten Strassen rund um die BBW, damit die
 * Karte realistisch wirkt. In Phase 1 ersetzt das Team diese Einträge
 * durch die vor Ort erhobenen Daten (gleiche Struktur beibehalten).
 *
 * hours:  Index 0 = Sonntag … 6 = Samstag, "HH:MM-HH:MM" mit Komma getrennt
 * rush:   typischer Andrang 0–100 für 11:00, 11:30, 12:00, 12:30, 13:00, 13:30
 * veg:    'vegan' | 'ja' | 'optionen' | 'nein'
 */
(function (root) {
  'use strict';

  const BBW = Object.freeze({
    name: 'BBW Pionierpark',
    address: 'Pionierstrasse 28, 8400 Winterthur',
    lat: 47.49807,
    lon: 8.71998
  });

  const DATA_DATE = '2026-11-27';

  /** Gleiche Öffnungszeiten Mo–Fr, optional Sa/So. */
  const wk = (weekday, sat = '', sun = '') =>
    [sun, weekday, weekday, weekday, weekday, weekday, sat];

  const SPOTS = [
    {
      id: 'pionier-kebab', name: 'Pionier Kebab', category: 'Kebab & Dürüm', icon: 'wrap',
      address: 'Pionierstrasse 10', lat: 47.497098, lon: 8.720283,
      priceMin: 10, priceMax: 14, veg: 'optionen', takeaway: true, seats: 'Stehtische',
      hours: wk('10:30-21:00', '11:00-21:00'), rush: [30, 55, 95, 80, 45, 20],
      menu: [
        ['Döner Kebab im Brot', 10, false], ['Falafel-Dürüm', 10.5, true],
        ['Dürüm Kebab', 11, false], ['Kebab-Teller mit Pommes', 14, false]
      ],
      phone: '052 000 10 01', reservation: 'Nicht nötig – Take-away',
      coupon: { offer: '−10 %', title: '10 % Rabatt für Lernende', text: 'Auf alle Dürüm und Kebabs. Lernendenausweis an der Kasse zeigen.', code: 'ZR-PK10', valid: 'Mo–Fr, ganzer Tag' }
    },
    {
      id: 'schuetzi-bowls', name: 'Schützi Bowls', category: 'Bowls & Salate', icon: 'bowl',
      address: 'Schützenstrasse 10', lat: 47.499517, lon: 8.719706,
      priceMin: 13.5, priceMax: 17.5, veg: 'vegan', takeaway: true, seats: '20 Plätze',
      hours: wk('11:00-14:30'), rush: [20, 50, 90, 85, 40, 15],
      menu: [
        ['Caesar Salad', 13.5, false], ['Falafel-Hummus-Bowl (vegan)', 15.5, true],
        ['Teriyaki-Chicken-Bowl', 16.5, false], ['Smoothie 0.3 l', 6.5, true]
      ],
      phone: '052 000 10 02', reservation: 'Keine Reservation, schnelle Theke'
    },
    {
      id: 'pauls-pasta', name: "Paul's Pasta Bar", category: 'Pasta', icon: 'noodles',
      address: 'Paulstrasse 5', lat: 47.50012, lon: 8.721614,
      priceMin: 11.5, priceMax: 16, veg: 'ja', takeaway: true, seats: '35 Plätze',
      hours: wk('11:00-14:00,17:30-21:30', '17:30-22:00'), rush: [15, 45, 85, 90, 50, 20],
      menu: [
        ['Spaghetti Pomodoro', 11.5, true], ['Penne Arrabbiata', 12.5, true],
        ['Tagliatelle Bolognese', 14.5, false], ['Lasagne al forno', 16, false]
      ],
      phone: '052 000 10 03', reservation: 'Ab 4 Personen telefonisch reservieren'
    },
    {
      id: 'mama-wok', name: 'Mama Wok', category: 'Thai & Wok', icon: 'noodles',
      address: 'Zürcherstrasse 12', lat: 47.4987, lon: 8.7226,
      priceMin: 14, priceMax: 19, veg: 'optionen', takeaway: true, seats: '40 Plätze',
      hours: wk('11:00-14:00,17:00-22:00', '17:00-22:00'), rush: [25, 60, 100, 90, 55, 25],
      menu: [
        ['Gebratener Reis mit Gemüse', 14, true], ['Pad Thai', 16.5, false],
        ['Green Curry (auch vegi)', 17.5, true], ['Frühlingsrollen (4 Stk.)', 6.5, true]
      ],
      phone: '052 000 10 04', reservation: 'Ab 12:00 empfohlen'
    },
    {
      id: 'arch-beck', name: 'Arch-Beck', category: 'Bäckerei & Sandwiches', icon: 'sandwich',
      address: 'Archstrasse 5', lat: 47.498094, lon: 8.723893,
      priceMin: 6.5, priceMax: 11, veg: 'ja', takeaway: true, seats: '8 Plätze',
      hours: wk('06:30-18:30', '07:00-16:00'), rush: [40, 70, 85, 60, 30, 15],
      menu: [
        ['Laugen-Sandwich Käse', 6.5, true], ['Tomate-Mozzarella-Ciabatta', 8.5, true],
        ['Poulet-Curry-Sandwich', 8.9, false], ['Sandwich + Getränk', 11, false]
      ],
      phone: '052 000 10 05', reservation: 'Nicht nötig'
    },
    {
      id: 'gleis-burger', name: 'Gleis Burger', category: 'Burger', icon: 'burger',
      address: 'Bahnhofplatz 5', lat: 47.49952, lon: 8.72325,
      priceMin: 15, priceMax: 22, veg: 'optionen', takeaway: true, seats: '50 Plätze',
      hours: ['12:00-21:00', '11:00-22:00', '11:00-22:00', '11:00-22:00', '11:00-22:00', '11:00-23:00', '11:00-23:00'],
      rush: [20, 55, 95, 95, 60, 30],
      menu: [
        ['Classic Burger', 15, false], ['Veggie Burger', 16.5, true],
        ['Cheese Bacon Burger', 18.5, false], ['Lunch-Menü inkl. Pommes', 19.5, false]
      ],
      phone: '052 000 10 06', reservation: 'Online-Warteliste vor Ort'
    },
    {
      id: 'lagerhaus-kantine', name: 'Lagerhaus Kantine', category: 'Tagesmenü', icon: 'plate',
      address: 'Lagerhausstrasse 6', lat: 47.497688, lon: 8.725484,
      priceMin: 12, priceMax: 15.5, veg: 'ja', takeaway: true, seats: '120 Plätze',
      hours: wk('11:15-13:45'), rush: [10, 40, 100, 95, 50, 10],
      menu: [
        ['Tagesmenü Vegi mit Salat', 12, true], ['Tagesmenü Fleisch mit Salat', 15.5, false],
        ['Tagessuppe mit Brot', 7, true], ['Dessert des Tages', 4.5, true]
      ],
      phone: '052 000 10 07', reservation: 'Gruppen ab 8 Personen bis 10:00'
    },
    {
      id: 'untertor-poke', name: 'Untertor Poke', category: 'Poke & Sushi', icon: 'bowl',
      address: 'Untertor 10', lat: 47.499404, lon: 8.725805,
      priceMin: 14.9, priceMax: 21, veg: 'vegan', takeaway: true, seats: '18 Plätze',
      hours: wk('11:00-20:30', '11:00-20:30'), rush: [20, 50, 80, 85, 50, 20],
      menu: [
        ['Mini Poke', 14.9, false], ['Tofu Poke (vegan)', 15.9, true],
        ['Salmon Poke', 18.9, false], ['Sushi-Box 12 Stk.', 21, false]
      ],
      phone: '052 000 10 08', reservation: 'Nicht möglich'
    },
    {
      id: 'pizzeria-fumo', name: 'Pizzeria Fumo', category: 'Pizza', icon: 'pizza',
      address: 'Turnerstrasse 5', lat: 47.500589, lon: 8.725207,
      priceMin: 13, priceMax: 19, veg: 'ja', takeaway: true, seats: '60 Plätze',
      hours: ['17:00-22:30', '11:00-14:00,17:30-22:30', '11:00-14:00,17:30-22:30', '11:00-14:00,17:30-22:30', '11:00-14:00,17:30-22:30', '11:00-14:00,17:30-22:30', '17:00-22:30'],
      rush: [10, 35, 75, 90, 60, 25],
      menu: [
        ['Mittagspizza Margherita + Salat', 13, true], ['Pizza Funghi', 16, true],
        ['Pizza Diavola', 17, false], ['Pizzastück to go', 5.5, true]
      ],
      phone: '052 000 10 09', reservation: 'Telefonisch, auch für Klassen'
    },
    {
      id: 'curry-house', name: 'Neuwiesen Curry House', category: 'Indisch', icon: 'bowl',
      address: 'Neuwiesenstrasse 20', lat: 47.50238, lon: 8.7215,
      priceMin: 13.5, priceMax: 18, veg: 'vegan', takeaway: true, seats: '45 Plätze',
      hours: wk('11:00-14:00,17:30-22:00', '17:30-22:00'), rush: [15, 40, 80, 80, 45, 15],
      menu: [
        ['Lunch-Thali vegi', 13.5, true], ['Dal Makhani (vegan)', 14.5, true],
        ['Chicken Tikka Masala', 17, false], ['Mango Lassi', 5, true]
      ],
      phone: '052 000 10 10', reservation: 'Telefonisch',
      coupon: { offer: 'Gratis', title: 'Mango Lassi geschenkt', text: 'Zu jedem Lunch-Menü gibt es einen Mango Lassi gratis dazu.', code: 'ZR-LASSI', valid: 'Mo–Fr, 11:00–14:00' }
    },
    {
      id: 'boerek-bude', name: 'Börek Bude', category: 'Börek & Gebäck', icon: 'wrap',
      address: 'Jägerstrasse 5', lat: 47.494324, lon: 8.716085,
      priceMin: 7, priceMax: 12, veg: 'ja', takeaway: true, seats: 'Nur Take-away',
      hours: wk('07:00-19:00', '07:00-19:00'), rush: [30, 55, 75, 60, 30, 15],
      menu: [
        ['Spinat-Börek', 7, true], ['Käse-Börek', 7, true],
        ['Hackfleisch-Börek', 8.5, false], ['Börek-Menü mit Ayran & Salat', 12, false]
      ],
      phone: '052 000 10 11', reservation: 'Nicht nötig'
    },
    {
      id: 'stadthaus-ramen', name: 'Stadthaus Ramen', category: 'Ramen', icon: 'noodles',
      address: 'Stadthausstrasse 10', lat: 47.500474, lon: 8.726822,
      priceMin: 17, priceMax: 23, veg: 'optionen', takeaway: false, seats: '28 Plätze',
      hours: wk('11:30-14:00,18:00-22:00', '12:00-22:00'), rush: [0, 40, 95, 100, 70, 30],
      menu: [
        ['Lunch-Ramen klein', 17, false], ['Veggie Miso Ramen', 18, true],
        ['Shoyu Ramen', 19, false], ['Tantanmen', 21, false]
      ],
      phone: '052 000 10 12', reservation: 'Empfohlen – oft voll'
    },
    {
      id: 'rudolfs', name: 'Rudolfs Schnitzelstube', category: 'Schweizer Küche', icon: 'plate',
      address: 'Rudolfstrasse 10', lat: 47.502564, lon: 8.724486,
      priceMin: 18, priceMax: 28, veg: 'optionen', takeaway: false, seats: '70 Plätze',
      hours: wk('11:00-14:00,17:30-23:00', '17:30-23:00'), rush: [10, 30, 70, 85, 70, 35],
      menu: [
        ['Mittagsmenü des Tages', 18, false], ['Rösti mit Spiegelei', 18.5, true],
        ['Älplermagronen', 19.5, true], ['Wiener Schnitzel mit Pommes', 26, false]
      ],
      phone: '052 000 10 13', reservation: 'Telefonisch, auch für Gruppen',
      coupon: { offer: '15.–', title: 'Lernenden-Menü für CHF 15', text: 'Mittagsmenü des Tages für CHF 15 statt 18. Lernendenausweis zeigen.', code: 'ZR-RUDI15', valid: 'Mo–Fr, 11:00–14:00' }
    },
    {
      id: 'gruenzeug', name: 'Grünzeug Salatbar', category: 'Salat & Suppen', icon: 'bowl',
      address: 'Merkurstrasse 5', lat: 47.501567, lon: 8.726163,
      priceMin: 10, priceMax: 16, veg: 'vegan', takeaway: true, seats: '24 Plätze',
      hours: wk('10:30-15:00'), rush: [20, 50, 85, 80, 40, 15],
      menu: [
        ['Salatbuffet (pro 100 g)', 2.9, true], ['Tagessuppe mit Brot', 9.5, true],
        ['Kombi Suppe + kleiner Salat', 12.5, true], ['Quinoa-Bowl (vegan)', 14.5, true]
      ],
      phone: '052 000 10 14', reservation: 'Nicht nötig'
    },
    {
      id: 'agnes-dumplings', name: 'Agnes Dumplings', category: 'Dumplings', icon: 'bowl',
      address: 'Agnesstrasse 5', lat: 47.49416, lon: 8.714568,
      priceMin: 12.5, priceMax: 17, veg: 'ja', takeaway: true, seats: '22 Plätze',
      hours: wk('11:00-14:00,17:00-21:00'), rush: [10, 35, 70, 75, 40, 10],
      menu: [
        ['8 Gemüse-Dumplings', 12.5, true], ['8 Pork-Dumplings', 13.5, false],
        ['Dumpling-Suppe', 15, false], ['Lunch-Set mit Salat', 17, false]
      ],
      phone: '052 000 10 15', reservation: 'Telefonisch'
    },
    {
      id: 'toessfeld-falafel', name: 'Tössfeld Falafel', category: 'Falafel & Mezze', icon: 'wrap',
      address: 'Tössfeldstrasse 10', lat: 47.493537, lon: 8.71544,
      priceMin: 9, priceMax: 14, veg: 'vegan', takeaway: true, seats: '12 Plätze',
      hours: wk('11:00-20:00', '11:00-17:00'), rush: [15, 40, 70, 65, 35, 15],
      menu: [
        ['Falafel im Pita', 9, true], ['Hummus-Box mit Brot', 9.5, true],
        ['Halloumi-Wrap', 11.5, true], ['Falafel-Teller', 14, true]
      ],
      phone: '052 000 10 16', reservation: 'Nicht nötig',
      coupon: { offer: '2 für 15', title: 'Mit Gspänli: 2 Pita für 15.–', text: 'Zwei Falafel im Pita für CHF 15 statt 18. Einfach zu zweit bestellen.', code: 'ZR-DUO15', valid: 'Mo–Sa, ganzer Tag' }
    },
    {
      id: 'bar-steinberg', name: 'Bar Steinberg', category: 'Panini & Café', icon: 'sandwich',
      address: 'Steinberggasse 20', lat: 47.498413, lon: 8.729024,
      priceMin: 9.5, priceMax: 13, veg: 'ja', takeaway: true, seats: '30 Plätze',
      hours: wk('07:00-19:00', '08:00-17:00'), rush: [25, 45, 75, 70, 40, 20],
      menu: [
        ['Panino Caprese', 9.5, true], ['Panino Salami', 10.5, false],
        ['Focaccia mit Antipasti', 12, true], ['Panino + Espresso', 13, false]
      ],
      phone: '052 000 10 17', reservation: 'Nicht nötig'
    },
    {
      id: 'taqueria-marktgasse', name: 'Taquería Marktgasse', category: 'Tacos & Burritos', icon: 'taco',
      address: 'Marktgasse 20', lat: 47.499928, lon: 8.729922,
      priceMin: 12, priceMax: 17, veg: 'ja', takeaway: true, seats: '26 Plätze',
      hours: wk('11:00-21:00', '11:00-21:00'), rush: [15, 40, 75, 85, 55, 25],
      menu: [
        ['3 Tacos vegi', 12, true], ['3 Tacos al Pastor', 14, false],
        ['Burrito Bowl', 15.5, true], ['Burrito Carne', 16.5, false]
      ],
      phone: '052 000 10 18', reservation: 'Ab 6 Personen',
      coupon: { offer: '−3.–', title: 'CHF 3 weniger auf Burritos', text: 'Auf jeden Burrito und jede Burrito Bowl. Lernendenausweis zeigen.', code: 'ZR-TACO3', valid: 'Mo–Fr, 11:00–14:00' }
    }
  ];

  const api = Object.freeze({ BBW, DATA_DATE, SPOTS: Object.freeze(SPOTS) });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.ZR = Object.assign(root.ZR || {}, { data: api });
  }
})(typeof window !== 'undefined' ? window : globalThis);
