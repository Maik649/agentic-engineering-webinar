# Spec 2 — Adventskalender-Quiz: Inhalte, Layout & Finale

## Meta

- **Nummer:** 2
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet (Q15 an `spec3.md` übergeben)
- **Quelle:** [`spec1.md`](spec1.md)

## Ausgangslage

`spec1.md` hat Stack (Vanilla + `json-server`), Scope (kein Accounts-Epic, kein Shooter),
gemischtes Grid, Belohnungs-Overlay, festlich-schlichtes CSS-Design, volle Responsivität und die
`speedclick`-Mechanik als Reihenfolge-Spiel festgelegt. Darauf aufbauend sind jetzt die konkreten
Inhalte, das Layout und das Finale zu klären.

## Design-Tree dieser Runde

### Q9 — Datenquelle der Aufgaben

**Frage:** Liefern wir die 24 Aufgaben über **`json-server`** als Resource (`GET /questions`) und
servieren auch das Frontend über `json-server` (`./public`), statt die Fragen als statisches
`questions.json` per `fetch` zu laden?

**Empfohlene Antwort:** Ja, `json-server` als einzige Quelle: Aufgaben in `db.json`, Frontend in
`public/`. Ein Server, kein CORS-/`file://`-Problem, und das im Workshop vorgesehene Backend wird
sinnvoll genutzt. Fortschritt bleibt in `localStorage` (Spec 1).

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q10 — Verteilung der Aufgaben-Typen

**Frage:** Nehmen wir folgende Verteilung: **16 × `mc`**, **6 × `text`**, **2 × `speedclick`**
(Türchen 8 und 17), wobei Türchen 24 eine besondere `mc`-Finalfrage ist — insgesamt 24 Aufgaben?

**Empfohlene Antwort:** Ja. `mc` dominiert (schnell spielbar), `text` lockert auf, `speedclick`
bleibt eine seltene Abwechslung. Alle Inhalte weihnachtlich, Platzhalter-Qualität reicht.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q11 — Konkretes Grid-Layout

**Frage:** Legen wir das Grid so fest: **Desktop 6 Spalten** mit Türchen 24 als **2×2**-Kachel
(größte) und 3–4 Akzent-Türchen als **2×1**-Kacheln für die Unregelmäßigkeit; **Mobile 3 Spalten**,
Türchen 24 ebenfalls 2×2, Akzente 2×1 — gefüllt per `grid-auto-flow: dense`?

**Empfohlene Antwort:** Ja. 6 Spalten passen für 24 Türchen gut; die gemischten Nummern (Spec 1)
bleiben trotz unregelmäßiger Größen findbar, Türchen 24 ist eindeutig das größte.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q12 — Ablauf des Finales

**Frage:** Inszenieren wir das Finale als **Fullscreen-Overlay mit ~10 s Sequenz**: Baum leuchtet auf,
Stern erscheint, Schnee + Christbaumkugeln fallen, danach „Frohe Weihnachten"-Gruß mit Buttons
„Nochmal ansehen" und „Schließen" — und Türchen 24 bleibt danach erneut öffnenbar zum Wiederholen?

**Empfohlene Antwort:** Ja. Eine kurze, inszenierte Sequenz wirkt festlicher als Dauer-Confetti und
bleibt performant; Wiederholbarkeit über Türchen 24 ist billig umzusetzen.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q13 — Reset-Verhalten

**Frage:** Setzen wir den Reset über einen **eigenen Bestätigungsdialog im Kalender-Design** um
(kein natives `confirm()`), der bei Bestätigung den Fortschritt löscht, **neu mischt** und zu Türchen 1
zurückkehrt?

**Empfohlene Antwort:** Ja. Eigenes Modal passt zum festlichen Design; natives `confirm()` wirkt billig.
Die Neumischung beim Reset ist die logische Konsequenz aus Spec 1.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q14 — Bereits gelöste Türchen

**Frage:** Bleiben gelöste Türchen **anklickbar**, um ihre Belohnung erneut anzusehen (ohne erneutes
Lösen), statt komplett zu sperren?

**Empfohlene Antwort:** Ja, read-only erneut öffnenbar. Kein Nachteil, und man kann den Fortschritt
nochmal Revue passieren lassen.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q15 — Audio

**Frage:** Verzichten wir komplett auf Soundeffekte/Musik (auch im Finale), also **stumm**?

**Empfohlene Antwort:** Ja, stumm. Autoplay wird von Browsern blockiert, Audio-Dateien wären zusätzliche
Assets, und stumm ist barrierearmer.

**Antwort des Nutzers:** Nein — Sound ist gewünscht. Details in `spec3.md`.

## Beschlüsse

1. **Datenquelle:** Aufgaben kommen über `json-server` (`GET /questions`); Frontend wird ebenfalls
   über `json-server` aus `./public` ausgeliefert. Fortschritt bleibt in `localStorage`.
2. **Aufgaben-Verteilung:** 16 × `mc`, 6 × `text`, 2 × `speedclick` (Türchen 8 und 17);
   Türchen 24 ist eine besondere `mc`-Finalfrage. Insgesamt 24 Aufgaben.
3. **Grid-Layout:** Desktop 6 Spalten, Mobile 3 Spalten; Türchen 24 als 2×2-Kachel (größte),
   3–4 Akzent-Türchen als 2×1; Auffüllung per `grid-auto-flow: dense`.
4. **Finale:** Fullscreen-Overlay, ~10 s Sequenz (Baum leuchtet auf, Stern, Schnee + Kugeln),
   danach „Frohe Weihnachten" mit „Nochmal ansehen" und „Schließen"; über Türchen 24 wiederholbar.
5. **Reset:** Eigener Bestätigungsdialog im Kalender-Design; löscht Fortschritt, mischt neu,
   kehrt zu Türchen 1 zurück.
6. **Gelöste Türchen:** Bleiben anklickbar und zeigen die Belohnung read-only.
7. **Audio:** Sound ist gewünscht — Details (Umfang, Erzeugung, Mute) in `spec3.md`.

## Frontier / Nächste Runde

- **Sound-Design** (Umfang, Erzeugung, Mute-Verhalten) — offen aus Q15, Details in `spec3.md`.
- **Konkrete Aufgaben-Inhalte** (24 weihnachtliche Fragen + Belohnungstexte): Der Agent erstellt sie
  als Platzhalter-Paket im Zuge der Umsetzung (Plan: Platzhalter-Qualität reicht).
- **Feinschliff des Finales** (Farben/Dauer) und **`speedclick`-Detailwerte** (Zeitlimit, Anzahl
  Symbole): Feintuning während der Umsetzung.

## Änderungsprotokoll

| Spec | Inhalt | Status |
|---|---|---|
| spec1.md | Grundsatzentscheidungen: Stack, Scope, Grid, Belohnung, Design, Responsivität, speedclick | Antworten eingearbeitet |
| spec2.md | Datenquelle, Aufgaben-Verteilung, Grid-Layout, Finale, Reset, gelöste Türchen, Audio | Antworten eingearbeitet |
