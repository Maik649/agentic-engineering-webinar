# 0002 - Versioniertes localStorage-Schema

## Status
Akzeptiert

## Kontext
Fortschritt (gelöste Türchen) und die gemischte Türchen-Reihenfolge müssen Reloads überleben.
Spätere Epics ergänzen weitere Zustände (u. a. Datums-Logik). Es braucht ein Speicherformat, das
sich erweitern lässt und bei alten/kaputten Daten nicht crasht.

## Entscheidung
Ein einzelner JSON-Zustand unter dem Key `adventskalender-state-v1`:

```json
{ "version": 1, "order": [ ... ], "solved": [ ... ], "muted": false }
```

Beim Laden wird die Struktur validiert; bei falscher Version oder ungültiger Form startet der
Kalender mit einem frischen Zustand. Schreibfehler (Private Mode, Quota) werden abgefangen.

## Konsequenzen
- Atomares Speichern und einfache Prüfbarkeit; die Reihenfolge bleibt über Reloads stabil.
- Schema-Änderungen brauchen eine Versionserhöhung (und ggf. Migration); alte Stände werden
  bewusst verworfen statt halb interpretiert.
- Kein geräteübergreifender Fortschritt — das ist laut Spec nicht gefordert (kein Accounts-Epic).
