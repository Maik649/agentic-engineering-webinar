# 0004 - Canvas-Finale mit Reduced-Motion-Fallback

## Status
Akzeptiert

## Kontext
Das Mitternachts-Finale soll „mitternachts-feierlich“ wirken (mehrere Salven, Farbwechsel,
Gruß), aber ohne externe Assets, Bibliotheken oder schwere Performancekosten auskommen — und
die Accessibility-Anforderung `prefers-reduced-motion` respektieren.

## Entscheidung
Ein kleines Canvas-Partikelsystem in `app.js`: drei Salven mit wechselnden Farbpaletten über
ca. 15 s, danach bleibt der Gruß mit Wiederholen-/Schließen-Buttons stehen. Die Animation läuft
nur bei geöffnetem Dialog und wird beim Schließen gestoppt. Bei `prefers-reduced-motion` wird
statt der Animation ein statisches Feuerwerk gezeichnet. Der Sound wird synthetisch über die
Web Audio API erzeugt und folgt dem globalen Mute-Zustand.

## Konsequenzen
- Keine externen Assets, keine zusätzliche Bibliothek; das Finale bleibt workshop-tauglich.
- Die Partikelmenge ist begrenzt (~70 pro Salve); der Canvas wird bei Bedarf an DPR/Größe
  angepasst.
- Reduced-Motion-Nutzer sehen ein ruhiges, statisches Bild statt Bewegung.
- Das Finale ist an das Durchspielen gekoppelt, nicht an die Uhrzeit — auch um 14:30 Uhr
  erscheint es direkt nach Stufe 12.
