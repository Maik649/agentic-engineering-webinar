# 0002 - Versioniertes localStorage-Schema

## Status
Akzeptiert

## Kontext
Die gezündeten Stufen und die Ton-Einstellung müssen Reloads überleben. Spätere Epics ergänzen
weitere Zustände (u. a. Datums-Logik). Es braucht ein Speicherformat, das sich erweitern lässt
und bei alten oder beschädigten Daten nicht crasht.

## Entscheidung
Ein einzelner JSON-Zustand unter dem Key `silvester-state-v1`:

```json
{ "version": 1, "ignited": [1, 2, 3], "muted": false }
```

Beim Laden wird die Struktur validiert. Beschädigte oder unbekannte Versionen starten mit einem
frischen Zustand. Die `ignited`-Liste wird auf einen lückenlosen Präfix reduziert, damit ein
manipulierter Zustand keine späteren Stufen freischalten kann. Schreibfehler (Private Mode,
Quota) werden abgefangen.

## Konsequenzen
- Atomares Speichern und einfache Prüfbarkeit; die Freischaltung bleibt lückenlos.
- Schema-Änderungen brauchen eine Versionserhöhung (und ggf. Migration); alte Stände werden
  bewusst verworfen statt halb interpretiert.
- Kein geräteübergreifender Fortschritt — laut Spec nicht gefordert (kein Profil-Epic).
