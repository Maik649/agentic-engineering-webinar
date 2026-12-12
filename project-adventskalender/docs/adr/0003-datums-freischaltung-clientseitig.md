# 0003 - Datums-Freischaltung clientseitig

## Status
Akzeptiert

## Kontext
Die Spec verlangt eine Datums-Freischaltung mit Dev-Toggle: Türchen D wird frühestens am
D. Dezember spielbar, verpasste Tage sind der Reihe nach nachholbar, zukünftige Tage bleiben
verriegelt. Zur Wahl standen eine serverseitige Prüfung (json-server kann das nicht ohne
Custom-Middleware), ein Build-Zeit-Schalter oder eine clientseitige Prüfung des Systemdatums.

## Entscheidung
Die Prüfung läuft im Browser (`dateLock.js`) anhand des lokalen Datums. Der Toggle ist zentral
in `config.js` definiert und ohne Code-Änderung per Query-Parameter umschaltbar:
`?dateLock=1`. Mit `?today=8` lässt sich ein Tag zur Verifikation simulieren.

## Konsequenzen
- Keine Server-Abhängigkeit, funktioniert mit dem bestehenden `json-server`.
- Der Fortschritt ist manipulierbar (Systemzeit/localStorage) — für ein Workshop-Spiel ohne
  Accounts bewusst akzeptiert.
- Ohne Datums-Lock (Standard) bleibt das Spiel rein sequenziell und im Workshop vollständig
  durchspielbar.
