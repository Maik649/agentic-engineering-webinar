# Spec 2 — Silvester-Feuerwerk-Batterie: Daten, Inhalte & Feinschliff

## Meta

- **Nummer:** 2
- **Erstellt:** 2026-12-13
- **Status:** Abgeschlossen
- **Quelle:** [`spec1.md`](spec1.md)

## Ausgangslage

`spec1.md` hat Stack (Vanilla + `json-server`), Scope (kein Profil-Epic, keine Stretch-Mini-Games),
12 Stufen, Zielgruppe 8–11 Jahre, CSS-only-Design, Canvas-Finale, synthetischen Sound, echte
Inhalte und das Reset-Verhalten festgelegt. Darauf aufbauend sind jetzt Datenquelle, Aufgaben-
Verteilung, Blindgänger-Verhalten, Themen-Mix, App-Rahmen und Belohnungs-Overlay zu klären.

## Design-Tree dieser Runde

### Q11 — Datenquelle der Stufen

**Frage:** Liefern wir die 12 Stufen als **`json-server`-Resource** (`GET /stages` aus `data/db.json`)
und servieren auch das Frontend über `json-server` aus `public/` — analog zum Adventskalender?

**Empfohlene Antwort:** Ja, `json-server` als einzige Quelle. Ein Server, kein CORS-/`file://`-Problem,
und der im Workshop vorgesehene Backend-Stack wird sinnvoll genutzt. Neues Root-Script
`npm run sylvester` (static aus `public/`, Daten aus `data/db.json`).

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q12 — Typverteilung & `speedclick`-Mechanik

**Frage:** Nehmen wir **8 × `mc`** (Stufen 1, 2, 3, 5, 6, 7, 9, 12), **3 × `text`** (Stufen 4, 8, 10)
und **1 × `speedclick`** (Stufe 11) — Stufe 12 als besondere `mc`-Finalfrage? Wie funktioniert
`speedclick` genau?

**Empfohlene Antwort:** Ja, 8/3/1-Verteilung. `text`-Antworten sind kurze Einzelwörter, normalisiert
verglichen (Groß/Klein, Leerzeichen, Umlaute tolerant). `speedclick` als **Reihenfolge-Spiel**:
5–7 Silvester-Symbole in vorgegebener Reihenfolge in 20 s anklicken, Fehlklick kostet 2 s;
zusätzlich **„Ohne Zeitlimit“-Schalter** und Tastaturbedienung als barriereärmere Alternative.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q13 — Blindgänger-Verhalten

**Frage:** Bleibt es bei **keiner Bestrafung** — falsche Antwort zeigt freundlichen Hinweis + Zischen,
Stufe bleibt *bereit*, unbegrenzte Versuche, die nächste Stufe bleibt verriegelt?

**Empfohlene Antwort:** Ja. Das Spiel soll Ermutigung statt Frust erzeugen; die sequenzielle
Freischaltung sorgt bereits für Fortschritt.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q14 — Themen-Mix der 12 Fragen

**Frage:** Mischen wir kindgerecht durch: **deutsche Bräuche** (Bleigießen, Glücksbringer,
Feuerwerk), **Traditionen weltweit**, **Countdown/Zeitzonen** und **Neujahrsvorsätze**?

**Empfohlene Antwort:** Ja, ausgewogener kindgerechter Mix. Keine gefährlichen Anleitungen (nichts
über Pyrotechnik-Bau), nichts Erschreckendes.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q15 — Titel, Fortschritt & Reset

**Frage:** Header-Titel **„🎆 Silvester-Feuerwerk-Batterie“** mit Untertitel „Zünde Lunte für Lunte
bis zum Mitternachts-Finale“, Fortschrittsanzeige **„X von 12 Lunten gezündet“** (`aria-live`),
Reset-Button im Header (öffnet den Bestätigungsdialog)?

**Empfohlene Antwort:** Ja. Klarer Rahmen, Fortschritt immer sichtbar, Reset jederzeit erreichbar.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q16 — Belohnungs-Overlay

**Frage:** Nach jeder gelösten Stufe ein kleines Overlay mit Emoji + Belohnungsspruch, das nach
**ca. 2,5 s automatisch ausblendet** (Klick blendet sofort aus), während die nächste Stufe direkt
zündbar wird — Ansage über `aria-live`?

**Empfohlene Antwort:** Ja. Kurz und nicht blockierend; der Spielfluss bleibt erhalten, und die
Belohnung ist trotzdem spürbar.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q17 — Endzustand nach dem Finale

**Frage:** Bleibt nach dem Schließen des Finale-Overlays die Batterie **vollständig gezündet**
sichtbar (alle Lunten abgebrannt, Stufe 12 golden), darunter Gruß „Frohes Neues Jahr!“ und die
Aktionen **„Finale nochmal“** (Stufe 12) und **„Neues Spiel“** (Reset mit Bestätigung)?

**Empfohlene Antwort:** Ja. Der abgeschlossene Zustand ist ein würdiger Endbildschirm und macht
Wiederholung bzw. eine neue Runde für Geschwister direkt möglich.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

## Beschlüsse

1. **Datenquelle:** `json-server` als einzige Quelle — Stufen als `GET /stages` aus `data/db.json`,
   Frontend statisch aus `public/`; Root-Script `npm run sylvester`.
2. **Aufgaben-Verteilung:** 8 × `mc` (Stufen 1, 2, 3, 5, 6, 7, 9, 12), 3 × `text` (4, 8, 10),
   1 × `speedclick` (11); Stufe 12 ist eine besondere `mc`-Finalfrage. `text`: kurze Einzelwörter,
   normalisiert verglichen. `speedclick`: Reihenfolge-Spiel mit 5–7 Symbolen in 20 s, Fehlklick
   kostet 2 s, plus „Ohne Zeitlimit“-Schalter und Tastaturbedienung.
3. **Blindgänger:** Keine Bestrafung, unbegrenzte Versuche, Stufe bleibt *bereit*, nächste Stufe
   bleibt verriegelt; freundlicher Hinweis + Zischen.
4. **Themen-Mix:** Deutsche Bräuche, Traditionen weltweit, Countdown/Zeitzonen, Neujahrsvorsätze —
   kindgerecht, ohne gefährliche Anleitungen.
5. **App-Rahmen:** Titel „🎆 Silvester-Feuerwerk-Batterie“, Untertitel „Zünde Lunte für Lunte bis zum
   Mitternachts-Finale“, Fortschritt „X von 12 Lunten gezündet“ (`aria-live`), Reset im Header.
6. **Belohnung:** Overlay mit Emoji + Spruch, Auto-Ausblenden nach ca. 2,5 s, Klick überspringt;
   nächste Stufe wird sofort zündbar; `aria-live`-Ansage.
7. **Endzustand:** Batterie vollständig gezündet, Gruß „Frohes Neues Jahr!“, Aktionen „Finale nochmal“
   (Stufe 12) und „Neues Spiel“ (Reset mit Bestätigung).

## Frontier / Nächste Runde

**Frontier ist leer.** Alle gestalterischen und inhaltlichen Entscheidungen sind getroffen.
Übrig bleiben reine Umsetzungsdetails, die der Agent autonom entscheidet und bei Bedarf als ADR
dokumentiert:

- `localStorage`-Schema (Versionierung, Migrations-/Reset-Verhalten)
- Modulstruktur (`app.js`, `api.js`, `storage.js`, `config.js`, `audio.js`, …)
- Konkrete 12 Fragen + Belohnungstexte, exakte Farben/Schriftgrößen
- Feintuning von Partikel-Anzahl, Timings und `speedclick`-Werten
- Test-/Verifikationsvorgehen

## Änderungsprotokoll

| Spec | Inhalt | Status |
|---|---|---|
| spec1.md | Grundsatzentscheidungen: Stack, Scope, Stufen, Zielgruppe, Design, Finale, Sound, Inhalte, Reset | Antworten eingearbeitet |
| spec2.md | Datenquelle, Typverteilung, Blindgänger, Themen-Mix, App-Rahmen, Belohnung, Endzustand | Abgeschlossen |
