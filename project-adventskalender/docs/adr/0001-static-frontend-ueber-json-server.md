# 0001 - Static Frontend über json-server ausliefern

## Status
Akzeptiert

## Kontext
Der Kalender ist eine Vanilla-JS-App (ES Modules) und braucht Aufgaben aus `json-server`.
ES Modules und `fetch` funktionieren nicht zuverlässig über `file://`. Zur Wahl standen:
zwei Prozesse (Static-Server + json-server), ein Build-Tool wie Vite, oder ein einziger
`json-server`, der zusätzlich statische Dateien ausliefert.

## Entscheidung
Ein einziger `json-server` liefert beides: die Aufgaben als REST-Resource (`GET /questions`)
und das Frontend über `--static project-adventskalender/public`.

## Konsequenzen
- Ein Prozess, ein Port, ein Befehl (`npm run adventskalender`).
- Kein Build-Schritt, kein Hot Reload — für den Workshop ausreichend.
- Für echtes Hosting müsste das Frontend später separat ausgeliefert werden; die App selbst
  ist davon nicht betroffen, da sie nur relative Pfade und `/questions` nutzt.
