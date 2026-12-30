# Änderungen

Alle nennenswerten Änderungen an der Webseite. Format nach [Keep a Changelog](https://keepachangelog.com/de/1.1.0/).

## [Unveröffentlicht]

### Neu

- Bilder für Google: Dateinamen in der Sprache der Seite und mit „Poker“, Alternativtexte genauer, Beschreibung am Vorschaubild für geteilte Links.
- Fragen und Hilfe: Der Solver löst auch 3-Bet-Pots.
- Lernkarten: Text und Fotos zeigen 100, 50 und 25 BB, auch gegen eine 3-Bet (Fotos vom 30. Dezember 2026).
- App-Store-Knopf bis zur Veröffentlichung ausgeschaltet (`appAvailable` in `site.js`), dafür „Kommt bald im App Store“.
- Startseiten: App-Banner für Safari und Angaben zur App für Suchmaschinen (schema.org).
- Startseite: „Poker Intelligenz“ als Name der Webseite für Google angegeben.
- Werkzeuge: Lerntisch und Lernkarten ergänzt, jetzt sieben. Lernkarten zeigen Positionen, Eröffnen und Verteidigen.
- Alle Aufnahmen neu importiert (Stand 25. Dezember 2026).
- Breite Werkzeug-Kacheln sind genau zwei schmale breit, alle Handys darin gleich groß.
- Abstände der Startseite angeglichen: Überschrift zu Inhalt überall gleich, große Zahl genau mittig, keine einzelnen Restwörter in Kacheln und Fragen.
- Unterseiten: ausgeglichene Umbrüche in Überschriften, Kacheln und Rechtstexten.
- Safari auf dem iPad: Kennzahlen unter dem Raster werden nicht mehr mitten im Wort getrennt.
- Startseite: Bei „Vier Kartenfarben“ werden jetzt Herz und Karo verwechselt, nicht Karo und Kreuz.
- iPhone und iPad: Links im Inhaltsverzeichnis der Datenschutzseite und die Sprachwahl leichter anzutippen.
- iPhone im Hochformat: Das Raster steht direkt unter dem Prozentwert, die Kennzahlen darunter.
- Mac: Die Karte mit dem Raster passt auch in niedrigen Fenstern ganz ins Bild.
- iPad im Hochformat: Raster, Ablauf und die beiden Boards bei Pro stehen nebeneinander.
- iPhone im Querformat: Startbereich, Raster und Ablauf zweispaltig, Menü passt ganz auf den Bildschirm.
- Linie unter der Kopfleiste entfernt (war je nach Hintergrund mal sichtbar, mal nicht).
- Neues Bild „Solver-Details“ in der Solver-Kachel (Erwartungswert und Genauigkeit), Lerntisch auf Englisch mit „€8“.
- iPad im Querformat: Gewinnchance neben dem Raster, Solver zweispaltig, Datenschutz-Kacheln zwei und zwei.
- Pro: „Kommt bald“ neben dem Namen, Antwort zum Preis sagt, dass es Pro noch nicht gibt.
- Alternativtexte geprüft: gleiches Bild, gleicher Text, in beiden Sprachen. Das mitlaufende Handy ist für VoiceOver beschrieben.
- Eigene Domain pokerintelligenz.com. Adressen ohne `.html`, die Hilfe liegt unter `/hilfe`. Alte Adressen leiten weiter.
- Sicherheitsprüfung mit CodeQL bei jeder Änderung und einmal pro Woche.
- Regelwerk in `docs/regeln.md`, automatisch geprüft vor jedem Commit und auf GitHub.
- Bild-Import: Aufnahmen und App-Icon werden geprüft, aufs Einheitsmaß gebracht, ohne Metadaten gespeichert und mit Datum erfasst.
- Designwerte der App (`design/app/`) sind die einzige Quelle für Farben, Rundungen, Abstände und Schatten, sichtbar unter `/design.html`. Bei „Kontrast erhöhen“ gelten die Kontrastwerte der App.
- Neue Aufnahmen aus der App im iPhone-Rahmen, hell und dunkel, mit Datum.
- Neues App-Icon in Navigation, Fußzeile, Favicon und Vorschaubild.
- Textprüfung vergleicht Deutsch und Englisch: Schlüssel, Listen, Zahlen und Rechtsabschnitte.
- Prüfung, dass nichts von fremden Servern geladen wird.

### Geändert

- Karten auf `#1C1C1E` statt `#111113`, Schrift reinweiß, Rundungen 22 / 14 / 8 / 4 wie in der App.
- Leuchtschatten der Pro-Karte entfernt, die App erlaubt nur drei Schatten.
- Hilfe-Seite ohne E-Mail-Adresse. Kontakt läuft über den App-Support im App Store.
- App-Store-Knöpfe führen direkt zur App (`id6846281688`).
- Werkzeuge der Veröffentlichung auf aktuelle Versionen, Playwright 1.66.
- Offizielles App-Store-Abzeichen von Apple (Deutsch und Englisch) statt eigenem Knopf.
- Fußzeile in einer Zeile: links © Jahr und Name, rechts Impressum und Datenschutz. Navigation, App-Store-Abzeichen und Werbesatz stehen schon oben oder am Seitenende.
- Die Seite zeigt die dunklen Aufnahmen aus der App, passend zum schwarzen Hintergrund.
- Kachel „Hell oder dunkel“ wechselt sanft zwischen dunkler und heller Aufnahme (nicht bei „Bewegung reduzieren“).
- Preis „Kostenlos“ als 0,00 € / €0.00.
- Navigation ohne App-Store-Knopf. Die Sprachwahl DE/EN ist 40 px hoch, schwarz, mit feinem grauem Rand und Rundung „small“.
- Alle Abstände im 4er-Raster der App, automatisch geprüft. Die Matrix hat wie in der App 2 px zwischen den Zellen.
- Startbereich mit iPhone: Text links, Rechner im iPhone rechts mit leichtem blauem Schein, immer ganz sichtbar. Auf iPhone und iPad steht das Foto unter dem Text. Die Matrix folgt direkt darunter.
- Kostenlos und Pro als zwei Boards statt zwei Kacheln: Links leuchten Turn und River, rechts auch der Flop. Neue Überschrift „Mit Pro wird der Flop kein Flop.“
- Kleine Texte geschärft: Solver braucht Netz und Server, EV ausgeschrieben, Farbskala der Matrix beschriftet.
- Ein Name in allen Sprachen: Auch auf Englisch heißt die App „Poker Intelligenz“.
- Rundgang: Kennzahlen beim Solver am Mac immer nebeneinander, Überschriften in Karten gleichmäßig umgebrochen, typografische Apostrophe, Farben überall aus den Designwerten, CSS ohne Kommentare ausgeliefert, Messanzeige `?debug` entfernt.
- Datenschutz: Beim Solver sind auch die Einsätze der Hand genannt. Listen ohne grüne Punkte.
- Kostenlos und Pro: Überschrift und Satz beginnen linksbündig an der ersten Karte.
- Kostenlos und Pro: Überschrift „Schluss mit Flops.“, der bisherige Text steht klein darunter. Karten in App-Größe, beide Boards zur Mitte gerückt, „Kostenlos“ in Grün und am Mac rechts, ohne „Ab Version 1.1“.
- Datenschutz: „Was wohin geht.“ ohne die graue Zeile über den Stationen.
- Hilfe: Liste neben dem Formular ohne Haken und ohne Orange.
- Hilfe: Überschrift mit einem Satz je Zeile. Die Formular-Kachel ist sofort voll sichtbar.
- Unterseiten auf dem iPhone: mehr Luft zwischen Kopftext und erster Kachel. Startseite: Abstand unter den Werkzeugen angeglichen.
- Startbereich: unter dem ersten Block so viel Luft wie darüber.
- Abstände: „Pro“ und „Fragen“ so weit abgesetzt wie die übrigen Abschnitte, gleiche Abstände unter den Überschriften, Zahl auf dem iPhone näher am Handy, Footer beim Datenschutz angeglichen.
- Ablauf: gleicher Abstand über und unter dem Handy am Mac.
- Ablauf: App-Bilder auf dem iPhone deutlich größer. Auf dem iPhone brechen Solver-Tabelle und Starthand-Werte nicht mehr mitten im Wort um.
- Kacheln einer Reihe: Überschriften und Texte stehen auf einer Höhe (Startseite und Datenschutz).
- Kacheln: nur noch zwei Innenabstände (groß 56 px, klein 40 px) statt acht. Kontaktformular und Hinweise stehen in einer Kachel ohne leere Flächen.
- Impressum: USt-ID direkt hinter dem Doppelpunkt, Kacheln auf jedem breiten Bildschirm als 2×2.
- Impressum der Homburg GmbH mit Vertretung, Register, USt-ID und Hinweis zur Streitbeilegung (DE und EN); Verantwortliche im Datenschutz ist ebenfalls die GmbH. Kontakt per E-Mail (Pflicht nach § 5 DDG, im Quelltext nur in Teilen), WhatsApp und Formular; WhatsApp ist im Datenschutz erklärt.
- Kontaktformular auf der Hilfe-Seite (DE und EN) statt des Hinweises auf den App Store, mit Spamschutz ohne Captcha und ohne sichtbare E-Mail-Adresse. Impressum und Datenschutz angepasst.
- Hilfe (DE und EN): Die Antwort zur Nutzung am Tisch ist dieselbe wie auf der Startseite.
- Hilfe (DE und EN): Der Fortschritt lässt sich direkt in der App zurücksetzen, die App muss dafür nicht gelöscht werden.
- Englische Hilfe, Datenschutz und Impressum: durchgehend US-Englisch (Datum, „data center“, Prozent ohne Abstand), Begriffe wie in der App („study cards“, „equity“), im Datenschutz fehlende Angaben aus dem Deutschen ergänzt. Stand 22. Dezember 2026.
- Große Bildschirme: Der Inhalt wird höchstens 1600 px breit und bleibt bündig mit dem Logo. Matrix-Felder und Abstände wachsen nicht mehr endlos mit.
- Dieselbe Korrektur gilt jetzt für alle Links, auch zu anderen Seiten (Hilfe, DE/EN, Logo, App Store, Footer).
- Header-Links auf dem Mac (eigentliche Ursache): Bewegte sich der Zeiger beim Klicken minimal, machte Chrome daraus „Link ziehen“ statt eines Klicks. Links zu Abschnitten lassen sich nicht mehr ziehen, und das Loslassen über dem Link löst den Sprung aus. Cmd, Shift usw. brechen keinen Sprung mehr ab.
- Messanzeige für die Fehlersuche: Mit `?debug` in der Adresse zeigt die Seite unten rechts Version, Klicks und Sprünge. Normale Besucher sehen nichts.
- Header-Links mit Mac-Trackpad: Der Sprung brach durch kleine Trackpad-Ereignisse sofort ab (Adresse #tools, Seite blieb stehen). Behoben.
- Header-Links im Chrome-Vollbild: Chromes eigenes weiches Scrollen ist abgeschaltet, weil es mit den Scroll-Animationen hängen bleiben kann. Jeder Sprung läuft über die Seite selbst, auch wenn eine Erweiterung den Link öffnet. Header-Links reagieren jetzt auch, wenn ein Browser-Werkzeug den Klick auf das Wort abfängt (darunter ging es, auf dem Wort nicht).
- Englisch: „Study cards“ statt „Learning cards“, wie in der App. Badge oben wird als „Neu Lernstand je Bereich“ mit Leerzeichen vorgelesen.
- Punkt am Ende der Überschriften mit Farbverlauf („Berechnet.“, „rechnen.“) wurde auf dem Mac rechts abgeschnitten. Behoben.
- Neue automatische Prüfungen: Zustand jeder Seite (Dateien, IDs, Anker, ARIA, Kopfdaten), Layout auch auf 404 und Designwerte, drei Tests für die Matrix-Tour, ungenutztes CSS, wöchentliche Prüfung der Seite im Netz.
- Matrix-Tour lief weiter, obwohl die Maus noch in der Matrix war (gefunden vom neuen Test).
- Technischer Feinschliff:
  - Matrix-Tour läuft nach dem Antippen auch in Chrome auf Android wieder an (ein angetippter Knopf behielt den Fokus) und pausiert zuverlässig, solange die Matrix nicht sichtbar ist.
  - Lange Wörter brechen um statt seitlich überzustehen (Designseite auf dem iPhone).
  - Rechner-iPhone oben lädt mit Vorrang (schnellerer Seitenaufbau).
  - Kopfdaten: og:url und Bildgröße fürs Teilen, kein canonical auf 404- und interner Seite.
  - Seite wird am 1. Januar automatisch neu gebaut, damit das Jahr im Footer stimmt.
  - Ungenutztes CSS der alten Navigation entfernt, Testserver prüft Pfade strenger.
- Englische Seite auf US-Englisch (math, color) und idiomatischer: „Log the hand before you rewrite history.“, „Built for serious players.“, „You will.“, Cardroom-Zeile beim Vier-Farben-Deck.
- Kommas in Nebensätzen ergänzt, „Zahlen raten nicht.“ unter der Matrix statt einer zweiten „lügt nicht“-Zeile.
- Kleine Texte geschärft (Matrix, Rechenkern, Ablauf, Werkzeuge, Solver, Eigenschaften, Preis), kürzer und bissiger, auf Deutsch und Englisch. Überschriften unverändert.
- App-Store-Button direkt im Startbereich neben „So funktioniert's“, auf dem iPhone ohne Scrollen erreichbar.
- Wiederholungen entschärft: „Hoffen ist kein Plan.“ statt erneut „Bauchgefühl“, Schritt 02 heißt „Gegen GTO prüfen. Auf den Big Blind genau.“ (EN gleichzeitig).
- Startbereich mit drei iPhones: Rechner vorn, Solver und Trainer dahinter abgedunkelt. Größe richtet sich nach Höhe und Breite, nichts wird abgeschnitten.
- Startbereich, Matrix und Preise stehen auch auf großen Bildschirmen bündig mit dem Logo statt eingerückt in der Mitte.
- Neuer Text im Startbereich: „Dein Bauchgefühl blufft. Die Zahlen in deiner Hosentasche nicht. Notier jede Hand und prüf sie gegen GTO.“ Ein Satz pro Zeile, die Pointe in Weiß.
- Vorlesbare Karten und Hände: „AKs, Ass König suited“, „Paar Asse“, „Herz-Ass“ statt nur „AKs“ oder „A“ (Deutsch und Englisch). Der sichtbare Text bleibt für Sprachsteuerung vorne im Namen.
- Abstände zwischen Abschnitten in drei festen Stufen (klein, normal, groß) statt zwölf Einzelwerten. Die Startseite ist ruhiger und rund 900 px kürzer. Die Prüfung meldet eigene Werte.
- Designwerte der App aktualisiert: Maße der Spielkarte (`design/app/`, unverändert aus der App).
- Spielkarten exakt wie CardChip: 64 × 72, Ecke 14, Schatten „lifted“, Rang 27,4, auf dem Foto aus der App vermessen (Abweichung unter 1 pt). Überall in Originalgröße, auch im Solver und auf dem iPhone.
- Spielkarten wie in der App: Wert und Farbzeichen nebeneinander, gerundete Schrift, fast quadratische Karte. Die Zehn steht als „10“. Klassische Formen für Pik, Herz, Karo und Kreuz. Im Solver-Board rot und schwarz wie in der App (vier Farben nur auf Wunsch).
- Neue Aufnahmen vom 2026-12-21: Rechner, Lernstand, Sessions und Lerntisch auf Deutsch, alle zwölf auf Englisch. Die englische Seite zeigt jetzt englische Bilder.
- Startbereich ohne App-Store-Abzeichen, damit nicht zwei Knopfformen nebeneinander stehen.

### Behoben

- Bildbeschreibungen passen zum Inhalt: „Sessions mit Analyse einer Hand“ zeigte eine Liste von drei Händen. Alle Beschreibungen nennen jetzt, was zu sehen ist (Hand, Zahlen, Bereich).
- VoiceOver liest die Matrix nicht mehr alle 2,6 Sekunden vor, während die Tour läuft.

- Die Tour durch die Matrix läuft nach eigener Bedienung wieder weiter: 6 Sekunden nachdem Maus, Finger oder Tastatur die Matrix verlassen haben.

- Die Sprachwahl DE/EN springt beim Umschalten nicht mehr zur Seite.
- Bilddateien tragen einen Hash im Namen. Ein neues Bild bekommt eine neue Adresse, Browser zeigen kein altes mehr.
- Safari zeigt nach einem Menüsprung keine blaue Fokuslinie mehr über dem Abschnitt.
- Menüsprünge laufen über eine eigene Scroll-Animation statt über das weiche Scrollen des Browsers, das in manchen Fällen hängen blieb. Jeder Sprung landet gleich unter der Navigation, auch von Unterseiten.
- Navigation auf allen Seiten gleich: Ablauf, Werkzeuge, Solver, Pro, Hilfe. Fußzeile ergänzt um Werkzeuge.
- Sprünge aus der Navigation landen immer an derselben Stelle unter der Navigation, unabhängig von Einblend-Animationen.
- Skripte laden einzeln und mit zweitem Versuch: Ein kurzer Serverfehler legt nicht mehr Matrix, Menü und Links lahm.
- Das mitlaufende iPhone steht mittig im sichtbaren Bereich unter der Navigation.
- Browser zeigen nach einer Änderung nicht mehr die alte Gestaltung: CSS und JavaScript tragen eine Versionsnummer aus ihrem Inhalt.
- Werkzeug-Galerie zeigt die iPhones vollständig und gleich groß.
- App-Bilder werden nicht mehr unten abgeschnitten oder ausgeblendet.
- Englische Datenschutzerklärung um den fehlenden Abschnitt „Changes“ ergänzt.

## [1.0.0] – 2026-12-20

### Neu

- Eigenes Repository für die Webseite, getrennt von der App.
- Startseite, Hilfe, Datenschutz und Impressum auf Deutsch und Englisch.
- Equity-Matrix aller 169 Starthände mit echten Werten.
- Alle Texte zentral in `src/_data/i18n/`.
- Bilder werden beim Build automatisch als WebP in passenden Größen erzeugt.
- Automatische Prüfung von JavaScript, CSS, HTML, Formatierung, Bildern und Links.
- Tests auf 7 Geräten vom iPhone SE bis zum 1920er-Bildschirm, inklusive Barrierefreiheit nach WCAG 2.2 AA.
- Veröffentlichung über GitHub Actions auf GitHub Pages.
- Alte Adressen `/support.html`, `/datenschutz.html` und `/impressum.html` bleiben erhalten, `#english` leitet auf die englische Seite.
