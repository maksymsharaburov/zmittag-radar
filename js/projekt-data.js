/* Zmittag-Radar · Projektwebsite – Inhalte aus den Projektunterlagen (Gruppe 3, M336) */
(function (root) {
  "use strict";

  const PEOPLE = Object.freeze({
    maksym: { name: "Maksym", full: "Maksym Sharaburov", color: "#b8ff3c" },
    yabi: { name: "Yeabsera", full: "Yeabsera (Yabi)", color: "#4cc9ff" },
    alicia: { name: "Alicia", full: "Alicia", color: "#ff4f81" },
  });

  const TEAM = Object.freeze([
    {
      id: "maksym",
      photo: "assets/team/maksym.jpg",
      role: "Analyse, Daten & Qualität",
      text: "Analysiert Problem und Zielgruppe, legt Ziele und nicht-funktionale Anforderungen fest, pflegt die Food-Spots ein und verantwortet Funktionstests sowie Vorgangsliste, Netzplan und Balkenplan.",
    },
    {
      id: "yabi",
      photo: "assets/team/yeabsera.jpg",
      role: "Recherche, Entwicklung & Nutzertests",
      text: "Erfasst Berufsfachschulen und Food-Spots, befragt Lernende, schreibt Use Cases, entwickelt die Grundfunktionen und Kartenansicht und führt die Nutzertests durch.",
    },
    {
      id: "alicia",
      photo: "assets/team/alicia.jpg",
      role: "Konzept, Design & Präsentation",
      text: "Definiert funktionale Anforderungen, gestaltet Wireframes, plant Datenmodell und Datenschutz, setzt Filter und Coupons um und verantwortet Präsentation und Projektwebsite.",
    },
  ]);

  /* Projektstrukturplan (PSP) */
  const PHASES = Object.freeze([
    { id: "1", name: "Analyse", color: "#b8ff3c", groups: [
      { id: "1.1", name: "Ausgangslage", items: ["1.1.1", "1.1.2", "1.1.3"] },
      { id: "1.2", name: "Datenerhebung", items: ["1.2.1", "1.2.2", "1.2.3"] } ] },
    { id: "2", name: "Konzeption", color: "#4cc9ff", groups: [
      { id: "2.1", name: "Anforderungen", items: ["2.1.1", "2.1.2", "2.1.3"] },
      { id: "2.2", name: "Lösungsideen", items: ["2.2.1", "2.2.2", "2.2.3"] } ] },
    { id: "3", name: "Umsetzung", color: "#ffe234", groups: [
      { id: "3.1", name: "Entwicklung", items: ["3.1.1", "3.1.2", "3.1.3"] },
      { id: "3.2", name: "Daten & Inhalte", items: ["3.2.1", "3.2.2", "3.2.3"] } ] },
    { id: "4", name: "Tests", color: "#ffb020", groups: [
      { id: "4.1", name: "Testdurchführung", items: ["4.1.1", "4.1.2", "4.1.3"] },
      { id: "4.2", name: "Auswertung", items: ["4.2.1", "4.2.2", "4.2.3"] } ] },
    { id: "5", name: "Dokumentation", color: "#ff4f81", groups: [
      { id: "5.1", name: "Projektdokumentation", items: ["5.1.1", "5.1.2", "5.1.3"] },
      { id: "5.2", name: "Abschluss", items: ["5.2.1", "5.2.2", "5.2.3"] } ] },
  ]);

  /* Vorgangsliste: Dauer & Verantwortung aus der Vorgangsliste, Vorgänger aus dem Netzplan */
  const TASKS = Object.freeze([
    { id: "1.1.1", name: "Problem und Bedürfnisse analysieren", days: 1, owner: "maksym", pred: [] },
    { id: "1.1.2", name: "Zielgruppe definieren", days: 1, owner: "maksym", pred: ["1.1.1"] },
    { id: "1.1.3", name: "Projektziele und Abgrenzung festlegen", days: 2, owner: "maksym", pred: ["1.1.2"] },
    { id: "1.2.1", name: "Berufsfachschulen im Kanton Zürich erfassen", days: 4, owner: "yabi", pred: ["1.1.3"] },
    { id: "1.2.2", name: "Food-Spots und Angebote recherchieren", days: 5, owner: "yabi", pred: ["1.2.1"] },
    { id: "1.2.3", name: "Bedürfnisse der Lernenden analysieren", days: 5, owner: "yabi", pred: ["1.2.1"] },
    { id: "2.1.1", name: "Funktionale Anforderungen definieren", days: 2, owner: "alicia", pred: ["1.2.2", "1.2.3"] },
    { id: "2.1.2", name: "Nicht-funktionale Anforderungen festlegen", days: 2, owner: "maksym", pred: ["1.2.2", "1.2.3"] },
    { id: "2.1.3", name: "Use Cases und Abläufe erstellen", days: 3, owner: "yabi", pred: ["2.1.1", "2.1.2"] },
    { id: "2.2.1", name: "Wireframes (UI/UX) erstellen", days: 2, owner: "alicia", pred: ["2.1.3"] },
    { id: "2.2.2", name: "Datenmodell und Architektur planen", days: 4, owner: "alicia", pred: ["2.2.1"] },
    { id: "2.2.3", name: "Datenschutz und rechtliche Aspekte prüfen", days: 2, owner: "alicia", pred: ["2.2.1"] },
    { id: "3.1.1", name: "Grundfunktionen (Web-App) entwickeln", days: 10, owner: "yabi", pred: ["2.2.2", "2.2.3"] },
    { id: "3.1.2", name: "Kartenansicht integrieren", days: 3, owner: "yabi", pred: ["3.1.1"] },
    { id: "3.1.3", name: "Filter umsetzen", days: 2, owner: "alicia", pred: ["3.1.1"] },
    { id: "3.2.1", name: "Food-Spots und Angebote einpflegen", days: 4, owner: "maksym", pred: ["3.1.1"] },
    { id: "3.2.2", name: "Umkreis- und Standortsuche umsetzen", days: 7, owner: "maksym", pred: ["3.2.1"] },
    { id: "3.2.3", name: "Coupons / Spezialangebote integrieren", days: 3, owner: "alicia", pred: ["3.1.2", "3.1.3", "3.2.1"] },
    { id: "4.1.1", name: "Funktionstests durchführen", days: 7, owner: "maksym", pred: ["3.2.2", "3.2.3"] },
    { id: "4.1.2", name: "Nutzertests mit Lernenden", days: 3, owner: "yabi", pred: ["4.1.1"] },
    { id: "4.1.3", name: "Fehler erfassen und beheben", days: 5, owner: "alicia", pred: ["4.1.2"] },
    { id: "4.2.1", name: "Feedback auswerten", days: 1, owner: "alicia", pred: ["4.1.2"] },
    { id: "4.2.2", name: "Ziele und Anforderungen überprüfen", days: 1, owner: "yabi", pred: ["4.1.3", "4.2.1"] },
    { id: "4.2.3", name: "Verbesserungen umsetzen", days: 3, owner: "maksym", pred: ["4.2.2"] },
    { id: "5.1.1", name: "Projektstruktur dokumentieren", days: 2, owner: "yabi", pred: ["4.2.3"] },
    { id: "5.1.2", name: "Vorgangsliste, Netzplan und Balkenplan erstellen", days: 2, owner: "maksym", pred: ["5.1.1"] },
    { id: "5.1.3", name: "Projektfortschrittsbericht erstellen", days: 3, owner: "yabi", pred: ["5.1.2"] },
    { id: "5.2.1", name: "Projektergebnisse und Erkenntnisse festhalten", days: 1, owner: "yabi", pred: ["5.1.3"] },
    { id: "5.2.2", name: "Wirtschaftlichkeit (Weiterführung Kanton ZH) beurteilen", days: 1, owner: "alicia", pred: ["5.2.1"] },
    { id: "5.2.3", name: "Präsentation und Projektwebsite erstellen", days: 5, owner: "alicia", pred: ["5.2.2"] },
  ]);

  const MILESTONES = Object.freeze([
    { id: "M1", after: "1.2.3", name: "Bedürfnisse und Anforderungen liegen vor" },
    { id: "M2", after: "2.2.2", name: "Konzept freigegeben" },
    { id: "M3", after: "3.2.2", name: "Prototyp funktionsfähig" },
    { id: "M4", after: "4.2.3", name: "Tests ausgewertet" },
    { id: "M5", after: "5.2.3", name: "Projektabschluss" },
  ]);

  /* Arbeitspakete (Auszug aus «Arbeitspaket.pdf») */
  const WORK_PACKAGES = Object.freeze([
    { id: "1.1.1", owner: "maksym", time: "Noch festlegen", effort: "Noch festlegen",
      goal: "Das Problem der Lernenden bei der Mittagsverpflegung verstehen und beschreiben: wenig Zeit, knappes Budget, verteilte Informationen. Bestehende Lösungen prüfen und erste Bedürfnisse als Hypothesen festhalten.",
      result: "Kurze Problembeschreibung mit Übersicht der bestehenden Lösungen (Kartendienste, Websites, Social Media) und Liste der vermuteten Bedürfnisse als Grundlage für die Umfrage.",
      links: "1.1.2, 1.1.3, 1.2.3",
      steps: "Problem aus Sicht der Lernenden beschreiben, bestehende Lösungen recherchieren, Lücken festhalten, Hypothesen sammeln, Ergebnisse dokumentieren.",
      needs: "Projektantrag, Internetzugang, Austausch im Team." },
    { id: "1.1.2", owner: "maksym", time: "Noch festlegen", effort: "Noch festlegen",
      goal: "Klar festlegen, für wen die App gedacht ist, und die wichtigsten Merkmale der Zielgruppe beschreiben.",
      result: "Schriftliche Zielgruppenbeschreibung mit ein bis zwei Personas und einer Abgrenzung, wer nicht zur Zielgruppe gehört.",
      links: "1.1.1, 1.2.1, 1.2.3, 4.1.2",
      steps: "Merkmale zusammentragen, Haupt- und Nebenzielgruppen unterscheiden, Personas erstellen, Ergebnis im Team abstimmen.",
      needs: "Ergebnisse aus 1.1.1, Internetzugang." },
    { id: "1.1.3", owner: "maksym", time: "Noch festlegen", effort: "Noch festlegen",
      goal: "Messbare Projektziele aus der Vision ableiten und festlegen, was zum Projekt gehört und was nicht.",
      result: "Zielliste mit Messgrösse und Termin, Aufteilung in Muss- und Soll-Funktionen sowie Liste dessen, was nicht Teil des Projekts ist.",
      links: "1.1.1, 1.1.2, 2.1, 4.2.2",
      steps: "Ziele formulieren und messbar machen, Muss- und Soll-Funktionen festlegen, Abgrenzung dokumentieren, mit der Projektleitung abstimmen.",
      needs: "Ergebnisse aus 1.1.1 und 1.1.2, Projektantrag." },
    { id: "1.2.1", owner: "yabi", time: "06.11. – 13.11.2026", effort: "2 h",
      goal: "Alle relevanten Berufsfachschulen im Kanton Zürich sammeln und übersichtlich auflisten. Kontaktaufnahme gehört nicht dazu.",
      result: "Vollständige Liste der Berufsfachschulen mit Namen und Standorten, evtl. digital auf einer Karte des Kantons Zürich (z. B. Miro).",
      links: "Datenerhebung, Standortsuche",
      steps: "Schulen recherchieren, Standorte erfassen und Liste erstellen.",
      needs: "Internetzugang und geeignete Informationsquellen." },
    { id: "1.2.2", owner: "yabi", time: "06.11. – 20.11.2026", effort: "4 h",
      goal: "Restaurants, Imbisse und weitere Essensmöglichkeiten in der Nähe der Berufsfachschulen recherchieren. Preise und Angebote sammeln.",
      result: "Liste mit Food-Spots, Standorten, Preisen und verfügbaren Angeboten.",
      links: "Berufsfachschulen, Daten & Inhalte",
      steps: "Food-Spots suchen, Angebote vergleichen und Informationen dokumentieren.",
      needs: "Internetzugang und Recherchequellen." },
    { id: "1.2.3", owner: "yabi", time: "06.11. – 27.11.2026", effort: "2 h (1 h Umfrage vorbereiten, 1 h Auswertung)",
      goal: "Herausfinden, was Lernende bei der Suche nach einem passenden Mittagessen wichtig finden.",
      result: "Auswertung der Bedürfnisse und Wünsche der Lernenden.",
      links: "Anforderungen, Zielgruppe",
      steps: "Fragen vorbereiten, Lernende befragen und Antworten auswerten.",
      needs: "Zugang zu Lernenden und geeignete Fragen." },
    { id: "2.2.1", owner: "alicia", time: "Noch festlegen", effort: "4 h",
      goal: "Erste Entwürfe für die Benutzeroberfläche der Web-App erstellen und eine einfache Bedienung sicherstellen.",
      result: "Fertige Wireframes der wichtigsten Seiten und Funktionen der Web-App.",
      links: "Anforderungen, Funktionsplanung",
      steps: "Seiten skizzieren, Navigation planen und Wireframes erstellen.",
      needs: "Definierte Anforderungen und geeignetes Design-Tool." },
    { id: "2.2.2", owner: "alicia", time: "Noch festlegen", effort: "5 h",
      goal: "Struktur der Daten und technischen Aufbau der Web-App planen.",
      result: "Datenmodell mit den benötigten Informationen sowie Übersicht der Systemarchitektur.",
      links: "Anforderungsanalyse, Entwicklung",
      steps: "Benötigte Daten bestimmen, Datenmodell erstellen und technischen Aufbau planen.",
      needs: "Definierte Anforderungen und Kenntnisse über die verwendeten Technologien." },
    { id: "2.2.3", owner: "alicia", time: "Noch festlegen", effort: "3 h",
      goal: "Sicherstellen, dass die Web-App die geltenden Datenschutzbestimmungen und rechtlichen Anforderungen berücksichtigt.",
      result: "Übersicht der relevanten Datenschutzanforderungen und rechtlichen Vorgaben.",
      links: "Datenmodell, Entwicklung",
      steps: "Datenschutzbestimmungen recherchieren, Datenverwendung prüfen und rechtliche Anforderungen dokumentieren.",
      needs: "Informationen über die verwendeten Daten und Zugang zu rechtlichen Informationsquellen." },
  ]);

  /* Projektziele aus dem Antrag, mit Stand der Zielerreichung */
  const GOALS = Object.freeze([
    { id: "Z1", goal: "Food-Spots rund um die BBW auf einer Karte", measure: "Mind. 15 Food-Spots, Suchradius wählbar", state: "ok", note: "Erfüllt – Radius im Prototyp 300 m / 500 m / 1 km" },
    { id: "Z2", goal: "Einfache Bedienung", measure: "Angebot in max. 3 Klicks erreichbar", state: "ok", note: "Erfüllt – Radar → Spot → Detail" },
    { id: "Z3", goal: "Angebote und Preise vergleichen", measure: "Mind. 2 Spots gegenüberstellen", state: "ok", note: "Erfüllt – Vergleichsansicht" },
    { id: "Z4", goal: "Coupons entdecken und einlösen", measure: "Mind. 3 Beispiel-Coupons", state: "ok", note: "Erfüllt – Deals-Seite mit Coupon-Ticket" },
    { id: "Z5", goal: "Ohne Erklärung verständlich", measure: "Test mit mind. 8 Lernenden, 80 % ohne Hilfe", state: "open", note: "Offen – Nutzertests (4.1.2) folgen" },
    { id: "Z6", goal: "Zeitersparnis bei der Wahl", measure: "Zeitmessung gegenüber bisherigem Weg", state: "open", note: "Offen – Teil der Nutzertests" },
    { id: "Z7", goal: "Wirtschaftliches Potenzial geprüft", measure: "Gespräche mit mind. 3 Betrieben", state: "warn", note: "In Arbeit – Betriebe werden angefragt" },
  ]);

  const DELIVERABLES = Object.freeze([
    { phase: "Initialisieren", item: "Projektteam & Projektidee", date: "04.09. / 11.09.", state: "done" },
    { phase: "Initialisieren", item: "Projektantrag & Projektauftrag", date: "02.10.", state: "done" },
    { phase: "Planen", item: "Projektstrukturplan", date: "30.10.", state: "done" },
    { phase: "Planen", item: "Vorgangsliste & Entwurf Arbeitspakete", date: "13.11.", state: "done" },
    { phase: "Planen", item: "Netzplan, Balkenplan & Arbeitspakete", date: "27.11.", state: "done" },
    { phase: "Umsetzen", item: "Erste Umsetzung auf der Webseite", date: "27.11.", state: "done" },
    { phase: "Steuern", item: "Projektfortschrittsbericht", date: "11.12.", state: "done" },
    { phase: "Abschluss", item: "Projektwebsite", date: "18.12.", state: "now" },
    { phase: "Abschluss", item: "Abschlusspräsentation", date: "15.01. / 22.01.", state: "next" },
  ]);

  /* Fortschritt je Phase (Stand 18.12.2026) */
  const PROGRESS = Object.freeze([
    { phase: "Analyse", value: 100 },
    { phase: "Konzeption", value: 100 },
    { phase: "Umsetzung", value: 80 },
    { phase: "Tests", value: 25 },
    { phase: "Dokumentation", value: 60 },
  ]);

  const LIGHTS = Object.freeze([
    { label: "Termine", state: "warn", text: "Alle Abgaben fristgerecht. Nutzertests mit Lernenden stehen noch aus." },
    { label: "Kosten", state: "ok", text: "CHF 0 – nur kostenlose Tools (MapLibre, OpenFreeMap, Google Fonts)." },
    { label: "Qualität", state: "ok", text: "Prototyp erfüllt Z1–Z4 und läuft auf Desktop und Handy." },
    { label: "Umfang", state: "warn", text: "Standortsuche für alle Schulen ZH (3.2.2) noch offen, Prototyp zeigt die BBW." },
    { label: "Team", state: "ok", text: "Arbeit gleichmässig verteilt, alle Arbeitspakete haben eine verantwortliche Person." },
  ]);

  const RISKS = Object.freeze([
    { risk: "Preise und Angebote veralten schnell", impact: "Falsche Angaben in der App", action: "Kernradius zuerst, Daten vor Ort erheben, Datenstand anzeigen", level: "warn" },
    { risk: "Echtzeit-Auslastung nicht verfügbar", impact: "Funktion nicht wie gewünscht", action: "Typische Stosszeiten statt Live-Daten", level: "ok" },
    { risk: "Betriebe zeigen wenig Interesse", impact: "Keine echten Coupons", action: "Früh anfragen, mit Beispiel-Coupons arbeiten", level: "warn" },
    { risk: "Zeitaufwand unterschätzt", impact: "Prototyp nicht rechtzeitig fertig", action: "Priorisieren: Karte, Suche, Detail vor Vergleich und Coupons", level: "ok" },
  ]);

  const REFLECTION = Object.freeze({
    good: [
      "Der Projektstrukturplan nach Phasen (Analyse → Dokumentation) gab uns von Anfang an einen klaren roten Faden.",
      "Jedes Arbeitspaket hat eine verantwortliche Person – die Arbeit ist in der Vorgangsliste gleichmässig auf drei Personen verteilt.",
      "Mit KI als Werkzeug stand früh ein funktionierender Prototyp, den wir anhand des Antrags überprüfen konnten.",
    ],
    hard: [
      "Bei mehreren Arbeitspaketen stehen Start, Ende und Aufwand noch auf «Noch festlegen» – so war der Fortschritt schwer messbar.",
      "Vorgangsliste und Netzplan wurden getrennt gepflegt; die Vorgänger stimmen nicht überall überein.",
      "Der ursprüngliche Umfang (3 km Radius, alle Schulen im Kanton Zürich) war für die verfügbare Zeit zu gross.",
      "Technische Stolpersteine (lokaler Server, Browser-Cache) kosteten Zeit, die bei den Nutzertests fehlt.",
    ],
    next: [
      "Termine und Aufwand jedes Arbeitspakets sofort beim Erstellen festlegen und wöchentlich nachführen.",
      "Vorgangsliste, Netzplan und Balkenplan aus einer gemeinsamen Quelle erstellen (wie hier auf der Website).",
      "Wöchentliches 10-Minuten-Stand-up mit Ampel: Was ist erledigt, was blockiert, wer braucht Hilfe?",
      "Umfang früh in Muss/Kann priorisieren und Nutzertests fix im Kalender einplanen.",
      "KI-Logbuch direkt nach jedem KI-Einsatz ergänzen, nicht erst am Schluss.",
    ],
  });

  const REQUEST = Object.freeze({
    problem: "Für aussagekräftige Nutzertests (Z5, Z6) und die Gespräche mit Betrieben (Z7) brauchen wir Termine mit Lernenden verschiedener Schulen und mit Food-Spots. Diese lassen sich nicht in den Unterrichtszeiten organisieren.",
    ask: "Verschiebung des Endtermins um 2 Wochen (10 Arbeitstage)",
    reason: "Damit Nutzertests mit mind. 8 Lernenden und Gespräche mit mind. 3 Betrieben stattfinden können, ohne Tests und Dokumentation zu kürzen. Kosten fallen keine an.",
  });

  const LOGBOOK = Object.freeze([
    { date: "Okt. 2026", name: "Alicia", task: "Projektstrukturplan erstellen", prompt: "Ich muss einen Projektstrukturplan für unser Projekt Zmittag Radar erstellen. Es geht um eine Web-App für Lernende im Kanton Zürich, mit der sie Food-Spots in der Nähe ihrer Schule finden und vergleichen können. Meine bisherigen Ideen: Analyse: Problem und Bedürfnisse herausfinden, Zielgruppe definieren, Schulen und Food-Spots im Kanton Zürich recherchieren, Umfrage bei Lernenden machen. Konzeption: Anforderungen festlegen, Use Cases erstellen, Wireframes machen, Datenschutz beachten. Umsetzung: Web-App entwickeln, Karte, Filter für Preis und Kategorie, Standortsuche und Angebote einfügen. Tests: Funktionen testen, Nutzertests mit Lernenden machen, Feedback sammeln, Fehler beheben und Verbesserungen umsetzen. Dokumentation: Vorgangsliste, Fortschritt dokumentieren, Ergebnisse festhalten und Präsentation vorbereiten. Orientiere dich am hochgeladenen Dokument und ergänze sinnvolle Punkte, die noch fehlen könnten. Mache es so realistisch wie möglich, damit ich das nachher schön auf Canva in eine Grafik umwandeln kann.", model: "KI-Chat", result: "Vorschlag für einen PSP mit fünf Phasen und Teilaufgaben.", decision: "Angepasst", why: "Struktur übernommen, eigene Pakete ergänzt (z. B. 5.2.2 Wirtschaftlichkeit, 5.2.3 Präsentation & Website) und in Canva neu gestaltet." },
    { date: "11.12.2026", name: "Yeabsera", task: "Prototyp aus dem Projektantrag", prompt: "Lies den angehängten Projektantrag «Zmittag-Radar» und baue daraus eine fertige, funktionierende Website für die Lernenden der BBW Winterthur. Die Seite soll alle Anforderungen aus dem Antrag umsetzen: Karte mit Food-Spots rund um die BBW, Umkreis 300 m / 500 m / 1 km; Filter nach Preis, vegetarisch und Take-away; Detailansicht pro Spot; Vergleich von zwei Spots; Coupons für Lernende. Die Seite soll professionell und attraktiv aussehen, mit vielen visuellen Elementen und einer modernen, beeindruckenden Benutzeroberfläche.", model: "Claude (Claude Code)", result: "Funktionierende Web-App mit Karte, Filtern, Detail, Vergleich und Coupons.", decision: "Übernommen", why: "Funktionen gegen die Ziele Z1–Z4 im Antrag geprüft." },
    { date: "11.12.2026", name: "Maksym", task: "Lokalen Server einrichten", prompt: "Auf localhost:8000 sehe ich statt der Website nur eine Liste meiner persönlichen Ordner. Starte den lokalen Server neu.", model: "Claude (Claude Code)", result: "Eigener Server, der nur den Projektordner zeigt.", decision: "Übernommen", why: "Persönliche Ordner sollen nicht sichtbar sein." },
    { date: "11.12.2026", name: "Maksym", task: "Karte verbessern", prompt: "Gestalte die Karte wie die Snap Map von Snapchat: dreidimensional, mit geneigter Ansicht, 3D-Gebäuden und der Möglichkeit, die Karte zu drehen. Die Karte soll insgesamt schöner und moderner aussehen. Ausserdem soll das Zoomen mit Mausrad und Touchpad schneller reagieren.", model: "Claude (Claude Code)", result: "3D-Karte mit Gebäuden, Radar-Animation und schnellerem Zoom.", decision: "Übernommen", why: "Mehr Wow-Effekt für die Präsentation, Bedienung bleibt einfach." },
    { date: "13.12.2026", name: "Maksym", task: "Design überarbeiten", prompt: "Mach das gesamte Design moderner und hochwertiger. Lass dich von Spotify und Snapchat inspirieren, bei Layout, Farben, Theme, Schriften und Animationen.", model: "Claude (Claude Code)", result: "Dunkles Design mit Neon-Akzenten und Pins im Snapchat-Stil.", decision: "Übernommen", why: "Passt zur Zielgruppe der Lernenden." },
    { date: "13.12.2026", name: "Maksym", task: "Fehlersuche", prompt: "Ich sehe die Änderungen nicht – im Browser ist noch das alte Design.", model: "Claude (Claude Code)", result: "Ursache Browser-Cache; Server sendet jetzt «no-store».", decision: "Übernommen", why: "Ursache nachvollzogen, damit wir das Problem selbst erkennen." },
    { date: "15.12.2026", name: "Maksym", task: "Server neu starten", prompt: "Der lokale Server ist nicht mehr erreichbar, localhost:8000 lädt nicht. Starte ihn wieder und erkläre mir, warum er ausgegangen ist.", model: "Claude (Claude Code)", result: "Server neu gestartet; er läuft nur, solange die Sitzung offen ist.", decision: "Als Inspiration verwendet", why: "Erkenntnis: Für die Präsentation braucht es eine stabile Lösung – die Website läuft jetzt auf GitHub Pages." },
    { date: "18.12.2026", name: "Maksym", task: "Projektwebsite", prompt: "Füge unsere Unterlagen (PSP, Vorgangsliste, Netzplan, Arbeitspakete, Antrag) in die Website ein, damit wir präsentieren können.", model: "Claude (Claude Code)", result: "Projektwebsite mit Team, Planung, Fortschritt, Reflexion und Unterlagen.", decision: "Angepasst", why: "Inhalte mit unseren Unterlagen abgeglichen und ergänzt." },
  ]);

  const DOCS = Object.freeze([
    { title: "Projektantrag", kind: "Antrag", file: "docs/projektantrag.html", download: "docs/projektantrag.docx", thumb: null },
    { title: "Projektstrukturplan", kind: "Planung", file: "docs/projektstrukturplan.pdf", thumb: "docs/thumbs/projektstrukturplan.jpg" },
    { title: "Arbeitspakete", kind: "Planung", file: "docs/arbeitspakete.pdf", thumb: "docs/thumbs/arbeitspakete.jpg" },
    { title: "Vorgangsliste", kind: "Planung", file: "docs/vorgangsliste.pdf", thumb: "docs/thumbs/vorgangsliste.jpg" },
    { title: "Netzplan", kind: "Planung", file: "docs/netzplan.pdf", thumb: "docs/thumbs/netzplan.jpg" },
    { title: "KI-Prompts", kind: "KI", file: "docs/ki-prompts.pdf", thumb: "docs/thumbs/ki-prompts.jpg" },
    { title: "KI-Logbuch (Vorlage)", kind: "KI", file: "docs/ki-logbuch-vorlage.pdf", thumb: "docs/thumbs/ki-logbuch-vorlage.jpg" },
  ]);

  const api = Object.freeze({ PEOPLE, TEAM, PHASES, TASKS, MILESTONES, WORK_PACKAGES, GOALS, DELIVERABLES, PROGRESS, LIGHTS, RISKS, REFLECTION, REQUEST, LOGBOOK, DOCS });
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.ZRP = api;
})(typeof window !== "undefined" ? window : globalThis);
