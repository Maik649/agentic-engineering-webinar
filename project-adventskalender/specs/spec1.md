# Spec 1 — Adventskalender-Quiz: Grundsatzentscheidungen

## Meta

- **Nummer:** 1
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet
- **Quelle:** [`projektbeschreibung/adventskalender-plan.md`](../../projektbeschreibung/adventskalender-plan.md)

## Ausgangslage

Der Plan „🎄 Adventskalender-Quiz" beschreibt einen digitalen Kalender mit 24 Türchen,
sequenzieller Freischaltung, Mini-Games, Datums-Logik (mit Dev-Toggle) und einem großen Finale
an Türchen 24. Der Plan nennt drei bewusst offene Fragen (Grid-Anordnung, Belohnung, Design).
Zusätzlich müssen vor der Umsetzung Stack und Scope festgelegt werden.

## Design-Tree dieser Runde

### Q1 — Stack

**Frage:** Bleiben wir beim empfohlenen Stack **Vanilla HTML/CSS/JS + `json-server`**
(kein Build-Schritt) — statt Vite + TypeScript, Angular oder Python/Django?

**Empfohlene Antwort:** Ja, Vanilla HTML/CSS/JS + `json-server`. Kleinster Reibungsverlust im
Workshop, kein Build-Tooling, Fokus auf Mechanik & Agenten-Workflow. Vanilla erlaubt trotzdem
saubere Modul-Struktur (ES Modules).

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q2 — Accounts-/Profil-Epic

**Frage:** Lassen wir das optionale Epic 3 (Accounts/Profile über das Backend) **weg** und bauen
Single-Player mit `localStorage`?

**Empfohlene Antwort:** Ja, Accounts weglassen. Zwei Pflicht-Epics reichen für den Workshop-Zeitrahmen;
`localStorage` ist der im Plan vorgesehene Fallback. YAGNI.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q3 — Shooter-Mini-Game (Stretch)

**Frage:** Verzichten wir auf den optionalen `shooter`-Typ (Moorhuhn-Stil) und bleiben bei
`mc`, `text` und `speedclick`?

**Empfohlene Antwort:** Ja, Shooter streichen. `speedclick` deckt das Geschicklichkeits-Element ab;
der Shooter kostet überproportional Zeit für den geringen Mehrwert.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q4 — Anordnung der Türchen im Grid

**Frage:** Sollen die Türchen-Nummern **gemischt** im unregelmäßigen Grid liegen (wie ein echter
Adventskalender), und zwar **einmal pro Spiel fix** (bleibt über Reloads gleich, erst beim Reset neu
gemischt)? Alternativ: geordnet 1–24.

**Empfohlene Antwort:** Ja, gemischt und pro Spiel fix. Die Mischung wird zusammen mit dem Fortschritt
persistiert, damit das Layout beim Reload nicht springt. Das aktuell spielbare Türchen wird deutlich
hervorgehoben (Glow/Puls), damit es trotz Mischung sofort auffindbar ist.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q5 — Belohnung nach jedem Türchen

**Frage:** Reicht als Belohnung ein **kleines Overlay** mit individuellem Emoji + kurzem Text und
einem leichten CSS-Effekt (Funken/Schneeflocken), das man wegklicken oder automatisch ausblenden kann —
gleiche Mechanik für alle 24 Türchen, nur Inhalt individuell?

**Empfohlene Antwort:** Ja, Overlay mit Emoji + Text + dezentem Effekt. Kein großes Feuerwerk pro Türchen
(das bleibt dem Finale vorbehalten).

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q6 — Design-Richtung

**Frage:** Gehen wir **festlich-schlicht**, rein mit CSS (kein externes Bildmaterial): dunkles Tannengrün
als Hintergrund, burgunderrote/rote Türchen, Gold-Akzente, dezenter Schneefall, elegante Display-Schrift für
Überschriften, System-Font-Stack (keine externen Fonts/Assets)?

**Empfohlene Antwort:** Ja, festlich-schlicht und CSS-only. Sieht hochwertig aus, funktioniert offline
und ohne Asset-Beschaffung. Das Finale darf deutlich opulenter sein (leuchtender Baum/Stern, Schneefall,
Kugeln, Gruß).

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q7 — Responsivität

**Frage:** Bauen wir das Grid **voll responsiv** (Desktop: unregelmäßiges Grid, Mobile: 2–3 Spalten,
Türchen 24 bleibt das größte) statt nur Desktop-first?

**Empfohlene Antwort:** Ja, voll responsiv. Kosten im CSS sind gering, und der Kalender wird auch auf
dem Handy demonstriert werden können.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

### Q8 — `speedclick`-Mechanik

**Frage:** Legen wir `speedclick` als **Reihenfolge-Spiel** fest: 5–7 weihnachtliche Symbole in einer
vorgegebenen Reihenfolge innerhalb eines Zeitlimits (z. B. 20 s) anklicken — statt eines reinen
Reaktionstipp-Spiels?

**Empfohlene Antwort:** Ja, Reihenfolge-Spiel. Deterministisch, fair, gut testbar und barrierearm;
die geforderte Reihenfolge wird klar angezeigt, Fehlklicks setzen zurück bzw. kosten Zeit.

**Antwort des Nutzers:** Ja — Empfehlung übernommen.

## Beschlüsse

1. **Stack:** Vanilla HTML/CSS/JS (ES Modules) + `json-server`, kein Build-Schritt.
2. **Scope:** Kein Accounts-/Profil-Epic — Single-Player, Fortschritt in `localStorage`.
3. **Scope:** Kein `shooter`-Mini-Game; Aufgaben-Typen sind `mc`, `text`, `speedclick`.
4. **Grid:** Türchen-Nummern gemischt, einmal pro Spiel fix (Mischung wird mit dem Fortschritt
   persistiert, beim Reset neu gezogen). Das aktuell spielbare Türchen wird hervorgehoben.
5. **Belohnung:** Kleines Overlay mit individuellem Emoji + kurzem Text + dezentem CSS-Effekt,
   wegklickbar/auto-ausblendend; gleiche Mechanik für alle 24 Türchen.
6. **Design:** Festlich-schlicht, CSS-only, keine externen Assets: dunkles Tannengrün, burgunderrote
   Türchen, Gold-Akzente, leichter Schneefall, System-Font-Stack. Finale darf opulenter sein.
7. **Responsivität:** Voll responsiv — Desktop unregelmäßiges Grid, Mobile 2–3 Spalten, Türchen 24
   bleibt das größte.
8. **`speedclick`:** Reihenfolge-Spiel — 5–7 Symbole in vorgegebener Reihenfolge innerhalb eines
   Zeitlimits (z. B. 20 s) anklicken; Fehlklicks kosten Zeit.

## Frontier / Nächste Runde

Durch diese Runde freigeschaltet (Details in `spec2.md`):

- **Datenquelle der Aufgaben** (statische `questions.json` vs. `json-server`-Endpunkt) — hängt an Q1/Q2.
- **Verteilung der Aufgaben-Typen** über die 24 Türchen — hängt an Q3/Q8.
- **Grid-Layout konkret** (Spalten/Raster, Größenverhältnis Türchen 24) — hängt an Q4/Q7.
- **Details zum Finale** (Ablauf, Dauer, Interaktion, Gruß) — hängt an Q6.
- **Reset-UX** (Bestätigungsdialog, neue Mischung) — hängt an Q4.
- **Bereits gelöste Türchen** (erneut öffnenbar?) — hängt an Q5.
- **Audio** (Soundeffekte ja/nein) — hängt an Q6.

Rein technische Details (u. a. `localStorage`-Schema, Modulstruktur) entscheidet der Agent bei der
Umsetzung und dokumentiert sie bei Bedarf als ADR.

## Änderungsprotokoll

| Spec | Inhalt | Status |
|---|---|---|
| spec1.md | Grundsatzentscheidungen: Stack, Scope, Grid, Belohnung, Design, Responsivität, speedclick | Fragen gestellt |
