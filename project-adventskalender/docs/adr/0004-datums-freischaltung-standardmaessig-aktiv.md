# 0004 - Datums-Freischaltung standardmäßig aktiv

## Status
Akzeptiert

## Kontext
Spec 1 legte den Datums-Toggle für die Workshop-Demo bewusst auf „aus“, damit der Kalender
vollständig durchgespielt werden kann. Nach der Umsetzung kam das Feedback, dass ein echter
Adventskalender die Türchen nach Datum freischalten soll (Türchen 13 erst am 13. Dezember).

## Entscheidung
`DATE_LOCK_ENABLED` ist jetzt standardmäßig `true`. Die Freischaltungs- und Nachhol-Logik
bleibt unverändert (siehe ADR 0003). Zum freien Durchspielen bleibt `?dateLock=0` als
Query-Parameter erhalten; `?today=<D>` simuliert weiterhin einen Tag.

## Konsequenzen
- Standardverhalten entspricht einem echten Adventskalender: Türchen D öffnet am D. Dezember,
  verpasste Tage sind der Reihe nach nachholbar.
- Außerhalb des Dezembers ist der Kalender gesperrt; die Oberfläche erklärt das mit einem Hinweis.
- Für Demos/Workshop-Durchlauf ist `?dateLock=0` nötig — das ist im README dokumentiert.
- Wer die Seite über Mitternacht offen lässt, sieht das neue Türchen erst nach einem Reload.
