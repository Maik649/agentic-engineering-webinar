# 0001 - Statisches Frontend über json-server ausliefern

## Status
Akzeptiert

## Kontext
Die Batterie ist eine Vanilla-JS-App (ES Modules) und lädt ihre 12 Stufen aus `json-server`.
ES Modules und `fetch` funktionieren nicht zuverlässig über `file://`. Zur Wahl standen zwei
Prozesse (Static-Server + `json-server`), ein Build-Tool wie Vite oder ein einziger
`json-server`, der zusätzlich statische Dateien ausliefert.

## Entscheidung
Ein einziger `json-server` liefert beides: die Stufen als REST-Resource (`GET /stages`) und das
Frontend über `--static project-sylvester/public`. Das Root-Script `npm run sylvester` startet ihn.

## Konsequenzen
- Ein Prozess, ein Port, ein Befehl — konsistent mit dem Adventskalender-Projekt.
- Kein Build-Schritt, kein Hot Reload — für den Workshop ausreichend.
- Für echtes Hosting müsste das Frontend separat ausgeliefert werden; die App nutzt nur relative
  Pfade und `/stages`.
