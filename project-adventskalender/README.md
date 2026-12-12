# 🎄 Adventskalender-Quiz

Digitaler Adventskalender mit 24 Türchen, sequenzieller Freischaltung und weihnachtlichen
Quiz-Aufgaben. Vanilla HTML/CSS/JS, Aufgaben und Frontend über `json-server`.

## Starten

Aus dem Repository-Root:

```bash
npm run adventskalender
```

Dann **http://localhost:3000** öffnen.

## Struktur

```
project-adventskalender/
├── data/db.json          # 24 Aufgaben (json-server-Resource /questions)
├── public/               # Frontend (wird von json-server ausgeliefert)
│   ├── index.html
│   ├── styles.css
│   └── js/
│       ├── app.js        # Spiellogik & Rendering
│       ├── api.js        # Aufgaben laden
│       ├── audio.js      # synthetische Soundeffekte (Web Audio API)
│       └── storage.js    # versionierter localStorage-Zustand
├── specs/                # gehärtete Specs (Grill-Protokolle)
├── docs/adr/             # Architektur-Entscheidungen
└── CHANGELOG.md
```

## Stand

Epic 1 (Kalender & Quiz-Kern) ist umgesetzt: Grid, Zustände, `mc`-Fragen, Belohnungen,
Persistenz, Reset, Sound. Epic 2 (Datums-Logik, `text`/`speedclick`, Finale) folgt.
