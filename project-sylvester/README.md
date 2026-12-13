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
- Bei Texteingaben erscheint nach dem zweiten Blindgänger ein hilfreicher Tipp.
- Aufgaben-Typen: `mc` (Multiple-Choice), `text` (Texteingabe) und `speedclick`
  (Symbole in 20 s in die richtige Reihenfolge bringen — optional **ohne Zeitlimit**).
- Nach **Lunte 12** erscheint das große Canvas-Mitternachts-Finale sofort — unabhängig von der
  Uhrzeit. Danach bleiben „Finale nochmal“ und „Neues Spiel“ verfügbar.
- Der Fortschritt bleibt nach einem Reload erhalten (`localStorage`).
- Der Ton lässt sich über den Lautsprecher-Button stummschalten.

## Datums-Logik

- **Standard (Workshop):** `COUNTDOWN_ENABLED = false` — die Batterie ist frei und rein
  sequenziell durchspielbar, das Finale erscheint direkt nach der letzten Stufe.
- **Echter Silvester-Betrieb:** mit `?countdown=1` ist die Batterie am **31.12. und 1.1.
  ganztägig** spielbar. Außerhalb dieser Tage ist sie verriegelt und zeigt den Hinweis
  „Zu früh dran — das Silvester-Feuerwerk startet erst am 31.12./1.1.!“.
- **Testen:** `?countdown=1&today=2026-12-31` (freigeschaltet),
  `?countdown=1&today=2027-01-01` (freigeschaltet),
  `?countdown=1&today=2026-12-30` (verriegelt).
- Der Toggle liegt zentral in `public/js/config.js`.

## Struktur

```
project-sylvester/
├── data/db.json          # 12 Stufen (json-server-Resource /stages)
├── public/               # Frontend (wird von json-server ausgeliefert)
│   ├── index.html
│   ├── styles.css
│   ├── favicon.svg
│   └── js/
│       ├── app.js        # Batterie, Aufgaben-Logik, Finale & Rendering
│       ├── api.js        # Stufen laden
│       ├── audio.js      # synthetische Soundeffekte (Web Audio API)
│       ├── config.js     # COUNTDOWN_ENABLED + Test-Parameter
│       ├── dateLock.js   # Datums-Freischaltung (31.12./1.1.)
│       └── storage.js    # versionierter localStorage-Zustand
├── specs/                # gehärtete Specs (Grill-Protokolle)
├── docs/adr/             # Architektur-Entscheidungen
└── CHANGELOG.md
```

## Stand

**Epic 1 + Epic 2 umgesetzt:** vertikale 12-Stufen-Batterie mit Zuständen
(verriegelt / bereit / gezündet), `mc`-/`text`-/`speedclick`-Aufgaben, Blindgänger-Feedback,
sequenzielle Freischaltung, Belohnungs-Overlay, Sound, Persistenz, Reset, Datums-Logik mit
Dev-Toggle sowie das große Canvas-Mitternachts-Finale mit Wiederholen und Endzustand.
