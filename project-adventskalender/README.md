# 🎄 Adventskalender-Quiz

Digitaler Adventskalender mit 24 Türchen, sequenzieller Freischaltung und weihnachtlichen
Quiz-Aufgaben. Vanilla HTML/CSS/JS, Aufgaben und Frontend über `json-server`.

## Starten

Aus dem Repository-Root:

```bash
npm run adventskalender
```

Dann **http://localhost:3000** öffnen.

Datums-Freischaltung:

- Standardmäßig **aktiv**: Türchen D öffnet am D. Dezember. Verpasste Tage sind der Reihe nach
  nachholbar, zukünftige Tage bleiben verriegelt.
- `?dateLock=0` deaktiviert die Datums-Prüfung (Kalender frei durchspielbar, z. B. für Demos).
- `?today=8` simuliert den 8. Dezember (zum Testen).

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

Beide Epics sind umgesetzt: gemischtes 24er-Grid, datumsbasierte Freischaltung (standardmäßig
aktiv, abschaltbar), `mc`-/`text`-/`speedclick`-Aufgaben, Belohnungen, Persistenz, Reset, Sound,
Nachhol-Logik und das weihnachtliche Finale an Türchen 24.
