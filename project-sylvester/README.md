# 🎆 Silvester-Feuerwerk-Batterie

Digitales Silvester-Spiel: Eine mehrstufige Feuerwerks-Batterie wird Lunte für Lunte gezündet.
Jede richtig gelöste Aufgabe entzündet die nächste Stufe, falsche Antworten erzeugen einen
Blindgänger. Nach der letzten Stufe folgt das große Mitternachts-Finale.

Vanilla HTML/CSS/JS (ES Modules), Stufen und Frontend über `json-server`.

## Starten

Aus dem Repository-Root:

```bash
npm install
npm run sylvester
```

Dann **http://localhost:3000** öffnen.

## Spielen

- Zu Beginn ist nur **Lunte 1** zündbar, alle weiteren Stufen sind verriegelt.
- Eine richtige Antwort zündet die Lunte und schaltet die nächste Stufe frei.
- Eine falsche Antwort ist ein **Blindgänger** — die Stufe bleibt bereit, unbegrenzte Versuche.
- Der Fortschritt bleibt nach einem Reload erhalten (`localStorage`).
- **Zurücksetzen** startet die Batterie neu, z. B. für eine zweite Runde mit Geschwistern.
- Der Ton lässt sich über den Lautsprecher-Button stummschalten.

## Struktur

```
project-sylvester/
├── data/db.json          # 12 Stufen (json-server-Resource /stages)
├── public/               # Frontend (wird von json-server ausgeliefert)
│   ├── index.html
│   ├── styles.css
│   ├── favicon.svg
│   └── js/
│       ├── app.js        # Batterie, Quiz-Logik & Rendering
│       ├── api.js        # Stufen laden
│       ├── audio.js      # synthetische Soundeffekte (Web Audio API)
│       └── storage.js    # versionierter localStorage-Zustand
├── specs/                # gehärtete Specs (Grill-Protokolle)
├── docs/adr/             # Architektur-Entscheidungen
└── CHANGELOG.md
```

## Stand

**Epic 1 umgesetzt:** vertikale 12-Stufen-Batterie mit Zuständen (verriegelt / bereit / gezündet),
Multiple-Choice-Quiz, Blindgänger-Feedback, sequenzielle Freischaltung, Belohnungs-Overlay,
Sound, Persistenz und Reset.

**Epic 2 folgt:** Datums-Logik (`COUNTDOWN_ENABLED`), `text`- und `speedclick`-Aufgaben sowie das
große Canvas-Mitternachts-Finale. Bis dahin nutzen alle 12 Stufen Multiple-Choice-Fragen.
