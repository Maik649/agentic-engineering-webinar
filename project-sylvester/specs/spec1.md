# Spec 1 — Silvester-Feuerwerk-Batterie: Grundsatzentscheidungen

## Meta

- **Nummer:** 1
- **Erstellt:** 2026-12-13
- **Status:** Antworten eingearbeitet
- **Quelle:** [`projektbeschreibung/sylvester-plan.md`](../../projektbeschreibung/sylvester-plan.md)

## Ausgangslage

Der Plan „🎆 Sylvester-Feuerwerk-Batterie" beschreibt ein digitales Silvester-Spiel: Eine
mehrstufige Feuerwerks-Batterie wird sequenziell gezündet, jede gelöste Aufgabe entzündet die
nächste Lunte, falsche Antworten erzeugen einen Blindgänger, und nach der letzten Stufe folgt das
große Mitternachts-Finale. Der Plan lässt das **Design der Lunten** und die **Stärke des
End-Feuerwerks** bewusst offen und verlangt zusätzlich Entscheidungen zu Stack und Scope.

## Design-Tree dieser Runde

### Q1 — Stack

**Frage:** Bleiben wir beim empfohlenen Stack **Vanilla HTML/CSS/JS (ES Modules) + `json-server`**,
kein Build-Schritt — statt Vite + TypeScript, Angular oder Python/Django?

**Empfohlene Antwort:** Ja, Vanilla + `json-server`. Kleinstmöglicher Reibungsverlust im Workshop,
kein Build-Tooling, Fokus auf Mechanik & Agenten-Workflow; ES Modules erlauben trotzdem eine
saubere Modulstruktur. Entspricht dem Adventskalender-Projekt im selben Repo.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q2 — Profil-/Familien-Epic (Epic 3)

**Frage:** Lassen wir das optionale Epic 3 (Profile über das Backend) **weg** und bauen
Single-Player mit Fortschritt in `localStorage`?

**Empfohlene Antwort:** Ja, Epic 3 streichen. Zwei Pflicht-Epics reichen für den Workshop-Zeitrahmen,
und der Plan sieht den `localStorage`-Fallback ohnehin vor. YAGNI.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q3 — Stretch-Mini-Games

**Frage:** Verzichten wir auf die optionalen Typen `sequence` (Lunten-Timing) und `memory`
(Paar-Finden) und bleiben bei den Pflicht-Typen `mc`, `text` und `speedclick`?

**Empfohlene Antwort:** Ja, Stretch streichen. `sequence` passt thematisch gut, kostet aber
überproportional Zeit für den geringen Mehrwert; `memory` ist ein eigenes Spiel im Spiel.
`speedclick` deckt das Geschicklichkeits-Element bereits ab.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q4 — Anzahl der Stufen

**Frage:** Legen wir **N = 12 Stufen** fest („Lunte 1" bis „Lunte 12"), passend zu 12 Uhr
Mitternacht, mit Stufe 12 als goldener Finale-Stufe?

**Empfohlene Antwort:** Ja, 12 Stufen. Überschaubare Spieldauer, thematisch stimmig, und die
Finale-Stufe ist klar als Höhepunkt erkennbar.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q5 — Zielgruppe / Schwierigkeit

**Frage:** Für welches Alter sollen die Fragen sein? Der Plan nennt Eltern, die ihren Kindern eine
Überraschung schenken.

**Empfohlene Antwort:** Kindgerecht für ca. **8–11 Jahre**, gemeinsam mit Eltern spielbar:
kurze Fragen, keine zu kniffligen Textantworten, keine erschreckenden Inhalte.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q6 — Design der Batterie & Lunten

**Frage:** Wie sollen Batterie und Lunten optisch aussehen — stilisiert/illustriert in CSS oder
realistisch/texturiert? Wie werden die Zustände dargestellt?

**Empfohlene Antwort:** Stilisierte, **CSS-only** gezeichnete Feuerwerksbatterie ohne externe
Bilder auf dunklem Nachthimmel: Stufe 1 unten, Stufe 12 oben golden hervorgehoben. Zustände nicht
nur über Farbe: *verriegelt* = gedimmt + Schloss-Icon, *bereit* = pulsierender bernsteinfarbener
Glow an der Luntenspitze, *gezündet* = abgebrannte Lunte + Funke/Häkchen. Voll responsiv
(Desktop hohe Batterie, Mobile kompakter).

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q7 — Mitternachts-Finale

**Frage:** Wie opulent soll das End-Feuerwerk werden?

**Empfohlene Antwort:** Fullscreen-Overlay mit ca. **12–15 s** Feuerwerks-Animation
(Canvas-Partikel), 3 Salven mit Farbwechsel, danach „Frohes Neues Jahr!"-Gruß und Buttons
„Nochmal ansehen" / „Schließen". Kein echter Mitternachts-Countdown, da das Finale bewusst sofort
nach der letzten Stufe erscheint. `prefers-reduced-motion` bekommt eine ruhige Variante;
Stufe 12 bleibt zum Wiederholen klickbar.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q8 — Sound

**Frage:** Soll das Spiel Sound haben? Wenn ja, in welchem Umfang und wie erzeugt?

**Empfohlene Antwort:** Kurze, **synthetisch per Web Audio API** erzeugte Effekte (Zünden,
Funke/richtig, Blindgänger-Zischen, Finale-Boom) — keine Hintergrundmusik, keine Audio-Dateien.
Globaler Mute-Button im Header, Standard Ton an, `AudioContext` erst nach dem ersten Klick
(Autoplay-Policy).

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q9 — Inhalte

**Frage:** Erstellen wir echte, kindgerechte Silvester-Fragen statt nur Platzhalter?

**Empfohlene Antwort:** Ja, **12 echte, kindgerechte Silvester-Fragen** auf Deutsch (Mischung aus
`mc`, `text`, `speedclick`) mit individuellem Emoji + kurzem Belohnungsspruch pro Stufe. Sichtbare
Texte nutzen die korrekte Schreibweise **„Silvester"**.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q10 — Reset & gelöste Stufen

**Frage:** Wie sollen Reset und bereits gelöste Stufen funktionieren?

**Empfohlene Antwort:** Reset über einen **eigenen Bestätigungsdialog** im Design (kein natives
`confirm()`) — löscht Fortschritt und startet bei Stufe 1. Gelöste Stufen bleiben anklickbar und
zeigen ihre Belohnung read-only, ohne erneutes Lösen.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

## Beschlüsse

1. **Stack:** Vanilla HTML/CSS/JS (ES Modules) + `json-server`, kein Build-Schritt.
2. **Scope:** Kein Profil-/Familien-Epic — Single-Player, Fortschritt in `localStorage`.
3. **Scope:** Keine Stretch-Mini-Games; Aufgaben-Typen sind `mc`, `text` und `speedclick`.
4. **Stufen:** N = 12, „Lunte 1" bis „Lunte 12"; Stufe 12 ist die goldene Finale-Stufe.
5. **Zielgruppe:** ca. 8–11 Jahre, gemeinsam mit Eltern spielbar; kindgerechte Schwierigkeit.
6. **Design:** Stilisierte CSS-only-Batterie auf dunklem Nachthimmel; Zustände über Farbe **und**
   Icon/`aria-label`; voll responsiv.
7. **Finale:** Canvas-Feuerwerk, ca. 12–15 s, 3 Salven mit Farbwechsel, Gruß + „Nochmal ansehen" /
   „Schließen"; `prefers-reduced-motion`-Variante; über Stufe 12 wiederholbar.
8. **Sound:** Kurze synthetische Web-Audio-Effekte, keine Musik; Mute-Button, Standard an,
   `AudioContext` erst nach erster Interaktion.
9. **Inhalte:** 12 echte deutsche Silvester-Fragen + individuelle Belohnungen; Schreibweise
   „Silvester".
10. **Reset:** Eigener Bestätigungsdialog; gelöste Stufen read-only erneut ansehbar.

## Frontier / Nächste Runde

Durch diese Runde freigeschaltet:

- **Datenquelle der Stufen** (`json-server`-Resource vs. statisches `stages.json`) — hängt von Q1 ab.
- **Verteilung der Aufgaben-Typen** über die 12 Stufen (inkl. Finalfrage) — hängt von Q3/Q4 ab.
- **Blindgänger-Verhalten** (Bestrafung? unbegrenzte Versuche?) — hängt von Q9/Q10 ab.
- **Themen-Mix der Fragen** — hängt von Q5/Q9 ab.
- **Titel & Fortschrittsanzeige** der App — hängt von Q6 ab.
- **Belohnungs-Overlay** (Auto-Ausblenden vs. manuell) — hängt von Q10 ab.

Rein technische Details (`localStorage`-Schema, Modulstruktur, Animations-Feintuning) entscheidet
der Agent bei der Umsetzung und dokumentiert sie bei Bedarf als ADR.

## Änderungsprotokoll

| Spec | Inhalt | Status |
|---|---|---|
| spec1.md | Grundsatzentscheidungen: Stack, Scope, Stufen, Zielgruppe, Design, Finale, Sound, Inhalte, Reset | Antworten eingearbeitet |
