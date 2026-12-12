# 🎄 Adventskalender-Quiz

Digitaler Adventskalender mit 24 Türchen, sequenzieller Freischaltung und weihnachtlichen
Quiz-Aufgaben. Vanilla HTML/CSS/JS, Aufgaben und Frontend über `json-server`.

## Starten

Aus dem Repository-Root:

```bash
npm run adventskalender
```

Dann **http://localhost:3000** öffnen.

Datums-Logik testen (ohne Code-Änderung):

- `?dateLock=1` aktiviert die Freischaltung nach Datum.
- `?today=8` simuliert den 8. Dezember (nur in Kombination mit `dateLock=1`).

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
│       ├── config.js     # DATE_LOCK_ENABLED + Test-Parameter
│       ├── dateLock.js   # Datums-Freischaltung & Nachhol-Logik
│       └── storage.js    # versionierter localStorage-Zustand
├── specs/                # gehärtete Specs (Grill-Protokolle)
├── docs/adr/             # Architektur-Entscheidungen
└── CHANGELOG.md
```

## Stand

Beide Epics sind umgesetzt: gemischtes 24er-Grid, sequenzielle Freischaltung, `mc`-/`text`-/
`speedclick`-Aufgaben, Belohnungen, Persistenz, Reset, Sound, optionale Datums-Freischaltung
mit Nachhol-Logik und das weihnachtliche Finale an Türchen 24.
