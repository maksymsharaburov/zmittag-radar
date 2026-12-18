# Zmittag-Radar

Prototyp der Web-App aus dem Projektantrag «Zmittag-Radar» (Modul M336, BBW Winterthur).
Die App zeigt Lernenden alle Food-Spots bis 1 km um die BBW Pionierpark: mit Preis, Gehzeit, Stosszeiten und Deals für Lernende.

## Starten

Über einen kleinen lokalen Server öffnen, damit die OpenStreetMap-Kacheln zuverlässig laden:

```bash
python3 server.py
```

Danach im Browser `http://localhost:8000` aufrufen. Der Server läuft nur auf diesem Computer und sagt dem Browser, nichts zwischenzuspeichern – Änderungen sind nach dem Neuladen sofort sichtbar. Wer CSS oder JS ändert und einen anderen Server nutzt, erhöht in `index.html` die Zahl hinter `?v=`. Ein Doppelklick auf `index.html` funktioniert meist auch, die Karte kann dann aber Kacheln verweigern.

## Projektwebsite (Präsentation)

`http://localhost:8000/projekt.html` ist die Projektwebsite für M336: Team, Auftrag, Projektstrukturplan, Arbeitspakete,
Vorgangsliste, Netzplan und Balkenplan (live aus der Vorgangsliste berechnet), eingebettete App, Fortschrittsbericht mit Ampeln,
Reflexion, KI-Logbuch und alle Unterlagen als PDF (Ordner `docs/`). In der App führt der Tab «Projekt» dorthin.
Mit den Pfeiltasten ← → springt man während der Präsentation von Bereich zu Bereich.

Inhalte ändern: `js/projekt-data.js` (Team, Ziele, Fortschritt, Ampeln, Reflexion, KI-Logbuch, Unterlagen).

## Funktionen (Bezug zum Antrag)

| Ziel | Umsetzung |
| --- | --- |
| Karte mit allen Food-Spots (F1) | 3D-Karte mit MapLibre + OpenStreetMap-Daten (OpenFreeMap), 3D-Gebäude, 18 Spots, Radar-Sweep ab BBW |
| Umkreis 300 m / 500 m / 1 km (F2) | Segment-Auswahl mit Gehzeit, Ringe auf der Karte |
| Filter Preis, Vegi, Take-away (F2) | Budget bis 10 / 12 / 15, Extras «Mit Deal» und «Jetzt offen» |
| Detailansicht | Angebot, Preisspanne, Gehzeit, Öffnungszeiten, typische Stosszeiten, Kontakt/Reservation, Route ab BBW |
| Max. 3 Klicks (F3) | Umkreis → Budget → Spot |
| Vergleich von 2 Spots (Soll) | Seite «Vergleich» mit Punktestand und Fazit |
| Coupons für Lernende (Soll) | Seite «Deals», Coupon im Vollbild zum Vorzeigen mit Live-Uhr |
| Datenschutz | Keine Anmeldung, kein GPS, Suche startet immer bei der BBW |
| «Stand der Daten» (Risiko) | In Liste, Detail und Info sichtbar |

Extras: «Überrasch mich» (zufälliger Spot), Demo-Zeit 11:50 (Klick auf die Uhr) und das Szenario «Lea» aus dem Antrag per Knopfdruck.

## Daten ersetzen

Alle Food-Spots stehen in `js/data.js`. **Namen, Preise, Coupons und Telefonnummern sind Demo-Daten.** Die Standorte liegen auf echten Strassen rund um die BBW.
Für echte Daten einfach die Einträge im Array `SPOTS` ersetzen (gleiche Felder) und `DATA_DATE` anpassen.

## Karte

- Standard ist die 3D-Ansicht: geneigt, leicht gedreht, mit 3D-Gebäuden. Der Schalter «3D / 2D» oben rechts wechselt zur Draufsicht.
- Drehen und Neigen: rechte Maustaste ziehen (Desktop) oder zwei Finger (Handy). Der Kompass-Knopf richtet die Karte wieder nach Norden aus.
- Kartendaten: OpenStreetMap, als Vektorkacheln von OpenFreeMap (gratis, ohne API-Schlüssel). Darstellung mit MapLibre GL JS.

## Design

- Dunkles App-Design: schwarzer Hintergrund, Panels in #121212, Akzent Neon-Lime (#b8ff3c), Deals in Sonnengelb (#ffe234).
- Jede Küche hat eine eigene Farbe (`ZR.hue` in `js/icons.js`). Sie färbt die Cover in der Liste, die Kartenpins, die Deal-Karten und den Vergleich.
- Karte im Nacht-Look: Radar, Ringe und Route leuchten in Lime. Pins sind Bubbles mit Preis-Pille, Spots mit Deal haben einen gelben Ring und ein %-Abzeichen.
- Schriften: Bricolage Grotesque (Titel) und Figtree (Text) von Google Fonts.

## Struktur

```
index.html          Gerüst
css/                base, layout, map, list, detail, pages
js/data.js          Datensatz
js/core.js          Logik ohne DOM (Distanz, Gehzeit, Öffnungszeiten, Filter)
js/map.js           3D-Karte, Kamera, Pins (MapLibre)
js/map-style.js     Kartenfarben, 3D-Gebäude, Ringe, Radar-Sweep
js/views-*.js       HTML-Bausteine
js/app.js           Zustand und Ereignisse
tests/core.test.js  Tests inkl. Projektziele F1, F5, S3 und Szenario Lea
projekt.html        Projektwebsite (M336)
js/projekt-*.js     Daten, Netzplan-Berechnung, Bausteine und Ablauf der Projektwebsite
docs/, assets/team/ Unterlagen (PDF) und Teamfotos
tests/projekt-plan.test.js  Tests der Netzplan-Berechnung
```

## Tests

```bash
node --test tests/*.test.js
```
