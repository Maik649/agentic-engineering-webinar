# Spec 3 — Adventskalender-Quiz: Sound-Design

## Meta

- **Nummer:** 3
- **Erstellt:** 2026-12-12
- **Status:** Abgeschlossen
- **Quelle:** [`spec2.md`](spec2.md) (Q15)

## Ausgangslage

In `spec2.md` wurde Q15 abweichend beantwortet: Der Kalender soll **Sound** haben.
Spec 1 hat „keine externen Assets" festgelegt — das gilt es mit der Sound-Anforderung zu vereinbaren.

## Design-Tree dieser Runde

### Q16 — Umfang des Sounds

**Frage:** Beschränken wir den Sound auf **kurze Effekte** (Tür öffnen, richtig, falsch,
`speedclick`-Tick, Finale-Jingle) und verzichten auf **Hintergrundmusik**?

**Empfohlene Antwort:** Ja, nur Effekte. Ein Musik-Loop nervt nach kurzer Zeit, ist lizenzrechtlich
aufwändiger und macht einen Mute-Toggle quasi Pflicht. Kurze Effekte liefern den gewünschten
Weihnachts-Flair ohne Ballast.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q17 — Erzeugung der Sounds

**Frage:** Erzeugen wir die Effekte **synthetisch über die Web Audio API** (Glocken-/Chime-Töne aus
Oszillatoren mit Envelope, kein Asset-Download) statt Audio-Dateien mitzuliefern?

**Empfohlene Antwort:** Ja, Web Audio API. Bleibt bei „keine externen Assets", funktioniert offline,
keine Lizenzfragen, und Glocken-Töne lassen sich glaubwürdig synthetisieren. Kein `fetch` von
Sound-Dateien nötig.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q18 — Mute-Verhalten

**Frage:** Bekommt der Kalender einen **globalen Mute-Button** (Lautsprecher-Icon im Header), der den
Zustand in `localStorage` speichert, standardmäßig **Ton an** hat und die `AudioContext` erst beim
ersten User-Klick initialisiert (Autoplay-Policy)?

**Empfohlene Antwort:** Ja. Mute-Button ist Pflicht für Accessibility; Default „an" passt zur
Anforderung, und die Initialisierung nach der ersten Interaktion ist technisch ohnehin nötig.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

## Beschlüsse

1. **Umfang:** Nur kurze Soundeffekte (Tür öffnen, richtig, falsch, `speedclick`-Tick,
   Finale-Jingle) — **keine** Hintergrundmusik.
2. **Erzeugung:** Synthetisch über die **Web Audio API** (Oszillatoren + Envelope für Glocken-/Chime-
   Töne), keine Audio-Dateien, keine externen Assets.
3. **Mute:** Globaler Mute-Button im Header; Zustand in `localStorage`; Standard Ton **an**;
   `AudioContext` wird erst beim ersten User-Klick initialisiert.

## Frontier / Nächste Runde

Nach dieser Runde ist die Frontier leer: Alle gestalterischen Entscheidungen sind getroffen.
Übrig bleiben reine Umsetzungsdetails (konkrete Wellenformen/Lautstärken, Content-Paket,
Feintuning), die der Agent autonom entscheidet und bei Bedarf als ADR dokumentiert.

## Änderungsprotokoll

| Spec | Inhalt | Status |
|---|---|---|
| spec1.md | Grundsatzentscheidungen: Stack, Scope, Grid, Belohnung, Design, Responsivität, speedclick | Antworten eingearbeitet |
| spec2.md | Datenquelle, Aufgaben-Verteilung, Grid-Layout, Finale, Reset, gelöste Türchen, Audio | Antworten eingearbeitet |
| spec3.md | Sound-Design: Umfang, Erzeugung, Mute | Abgeschlossen |
