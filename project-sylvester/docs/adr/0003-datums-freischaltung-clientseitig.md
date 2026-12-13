# 0003 - Datums-Freischaltung clientseitig

## Status
Akzeptiert

## Kontext
Die Batterie soll optional nur am 31.12. und 1.1. spielbar sein (`COUNTDOWN_ENABLED = true`),
außerhalb dieser Tage verriegelt. Zur Wahl standen eine serverseitige Prüfung (benötigt
Custom-Middleware), ein Build-Zeit-Schalter oder eine clientseitige Prüfung des Systemdatums.

## Entscheidung
Die Prüfung läuft im Browser (`dateLock.js`) anhand des lokalen Datums. Der Toggle ist zentral in
`config.js` definiert und ohne Code-Änderung per Query-Parameter umschaltbar:
`?countdown=1`. Mit `?today=YYYY-MM-DD` lässt sich ein Datum zur Verifikation simulieren.

## Konsequenzen
- Keine Server-Abhängigkeit; funktioniert mit dem bestehenden `json-server`.
- Der Zustand ist manipulierbar (Systemzeit/localStorage) — für ein Workshop-Spiel ohne
  Accounts bewusst akzeptiert.
- Standardmäßig ist der Toggle aus: Das Spiel bleibt im Workshop frei und vollständig
  durchspielbar; das Finale erscheint sofort nach der letzten Stufe.
- Wer die Seite über Mitternacht offen lässt, sieht die Änderung erst nach einem Reload
  bzw. beim Zurückkehren auf den Tab (`visibilitychange`).
