# Regeln

Diese Regeln gelten für jede Änderung an der Webseite. Wo es geht, prüft eine Maschine sie dreimal: vor jedem Commit (Git-Hook), bei `npm run check` und auf GitHub vor dem Veröffentlichen. Was gegen eine Regel verstößt, kommt nicht online.

| Nr. | Regel                                   | Geprüft durch                                 |
| --- | --------------------------------------- | --------------------------------------------- |
| 1   | Bilder und Icon nur über den Import     | `images:import`, `lint:images`, Git-Hook      |
| 2   | Nur Designwerte der App                 | `lint:css`, `lint:design`                     |
| 3   | Deutsch und Englisch immer zusammen     | `lint:texts`, Git-Hook                        |
| 4   | Datenschutz geändert heißt Datum ändern | Git-Hook                                      |
| 5   | Nichts von fremden Servern laden        | `lint:links`                                  |
| 6   | Feste Adressen bleiben fest             | Tests                                         |
| 7   | Lesbar und bedienbar auf jedem Gerät    | Tests auf 7 Geräten mit axe                   |
| 8   | Namen klein und mit Bindestrich         | `lint:images`, `lint:css`                     |
| 9   | Jede Änderung im CHANGELOG              | Git-Hook (Hinweis), Vorlage für Pull Requests |
| 10  | Inhalt der Screenshots                  | von Hand, Checkliste unten                    |

## 1. Bilder und Icon nur über den Import

Aufnahmen und App-Icon kommen nie direkt nach `src/images/`. Der Weg ist immer:

1. Die App liefert die Aufnahmen im iPhone-Rahmen, je Bildschirm hell und dunkel, als PNG mit **transparentem Hintergrund** (Ordner „transparent“, nicht „schwarz“).
2. Aufnahmen nach `rohbilder/de/` oder `rohbilder/en/` legen, so wie sie kommen, z. B. `1-rechner-hell.png`. Das App-Icon (`app-icon-1024.png`) kommt nach `rohbilder/icon/`.
3. `npm run images:check` prüft jedes Bild:
   - Name bekannt (`rechner`, `solver`, `solver-details`, `trainer`, `lernstand`, `sessions`, `lerntisch`, `eroeffnen`, `verteidigen`, `positionen`, `eroeffnen-stacks`, `verteidigen-stacks`) und endet auf `-hell` oder `-dunkel`
   - PNG, Hintergrund transparent
   - Seitenverhältnis des iPhone-Rahmens (1872 × 3420, Lerntisch quer)
   - mindestens 1872 px an der kurzen Seite
   - Icon quadratisch und mindestens 1024 px
4. `npm run images:import` macht daraus die fertigen Bilder:
   - Aufnahmen auf das Einheitsmaß **936 × 1710 px** (quer 1710 × 936)
   - Icon in allen Größen (Favicon, Apple-Touch-Icon, Logo)
   - **alle Metadaten entfernt** (Aufnahmeort, Gerät, Uhrzeit)
   - **Datum**, Originalname, Originalmaß und Prüfsumme in `src/images/bilder.json`
5. Die Rohbilder wandern nach `rohbilder/archiv/<datum>/`. Der Ordner `rohbilder/` wird nie hochgeladen.

Wird ein Bild danach von Hand verändert, passt die Prüfsumme nicht mehr und die Prüfung schlägt fehl. Fehlt eine Aufnahme auf Englisch oder sind beide Sprachen verschieden alt, kommt ein Hinweis.

Welche Variante die Seite zeigt, steht in `design/web.json` unter `screenshots.variante` (`hell` oder `dunkel`). Die Kachel „Dunkelmodus“ zeigt immer `rechner-dunkel`.

Vorschaubilder für geteilte Links erzeugt `npm run images:social` aus Titel, Icon und Farben.

## 2. Nur Designwerte der App

Die einzige Quelle für Farben, Rundungen, Abstände und Schatten ist die App: `design/app/` enthält `tokens.json`, `tokens.css` und `README.md` **unverändert** aus dem App-Repo (`PokerIntelligenz/DesignSystem/Theme.swift`, `docs/FARBEN.md`). Ändern sich die Werte in der App, werden alle drei Dateien zusammen ersetzt. Der Git-Hook prüft das.

Daraus entstehen beim Bauen die CSS-Variablen. Ansehen unter `/design.html` (intern, nicht verlinkt, nicht in Suchmaschinen).

- Auf Schwarz gelten die **Dunkelmodus-Werte**: `var(--green)`, `var(--blue)` usw.
- Knöpfe mit weißer Schrift: `var(--green-fill)`, `var(--blue-fill)` usw.
- Hauch hinter Inhalt: nur `var(--…-tint)` mit 12 % Deckkraft.
- Karten auf Schwarz: `var(--background)` (#1C1C1E) oder `var(--surface)` (#2C2C2E).
- Schrift: `var(--text)`, zweitrangig `var(--text-secondary)`. Graue Großüberschriften `var(--raised)`.
- `var(--gray)` nur für Grafik, nie für Schrift.
- Rundungen nur `var(--radius-container)` 22, `element` 14, `small` 8, `cell` 4, `capsule`.
- Schatten nur `var(--shadow-key)`, `lifted`, `floating`. Fokusringe (`0 0 0 2px …`) sind erlaubt.
- Abstände (`padding`, `margin`, `gap`, `scroll-padding`, `scroll-margin`) in px nur im 4er-Raster der App: 4, 8, 12, 16, 20, 24, 32 und weitere Vielfache von 4. Dazu 2 (`hairline`) zwischen Titel und Untertitel und in der Matrix. Werte in em, %, vw und vh sind ausgenommen. `npm run lint:design` prüft das auch in `style="…"` der Vorlagen.
- Abstände zwischen Abschnitten nur in drei Stufen aus `design/web.json`: `var(--section-s)` (setzt den vorigen Abschnitt fort), `var(--section-m)` (normal, oben und unten) und `var(--section-l)` (große Aussagen und Seitenkopf). Ein eigener `clamp()` in `padding-block`, `-top` oder `-bottom` wird gemeldet.
- Spielkarten nur in den Maßen aus `design/app` (`--card-*`, 64 × 72, Ecke 14), größer nur proportional über `--scale`.
- Bei „Kontrast erhöhen“ schaltet die Seite automatisch auf die Kontrastwerte der App.
- Im CSS keine Hex-Werte, kein `rgb()`, keine Farbnamen. In Vorlagen, SVG und JavaScript nur Hex-Werte aus der App.
- Was die App nicht kennt, steht mit Grund in `design/web.json` unter `ergaenzungen`. Ergänzungen so wenig wie möglich.
- Text braucht mindestens 4,5 : 1 Kontrast. Die Tests prüfen das.

## 3. Deutsch und Englisch immer zusammen

- `de.json` und `en.json` haben genau dieselben Schlüssel und gleich lange Listen.
- Zahlen müssen übereinstimmen: Preise, Prozente, Zeiten. „9,99 €“ und „€9.99“ gelten als gleich.
- Ein Text darf nicht in einer Sprache leer sein.
- Die App heißt überall „Poker Intelligenz“. Der Name wird nie übersetzt.
- Ein englischer Text, der wörtlich dem deutschen gleicht, ergibt einen Hinweis. Ausnahme sind Pokerbegriffe und Marken.
- Die Datenschutzerklärung hat in beiden Sprachen gleich viele Abschnitte.
- Der Git-Hook lehnt einen Commit ab, der nur eine Sprache ändert. Wird nur eine fehlende Übersetzung nachgezogen, geht das bewusst mit `NUR_EINE_SPRACHE=1 git commit …`. Die inhaltliche Prüfung läuft trotzdem.
- Bewusste Abweichungen stehen mit Grund in `scripts/check-texts.js` unter `EXCEPTIONS`.

## 4. Datenschutz geändert heißt Datum ändern

Wer `privacy-de.html` oder `privacy-en.html` ändert, muss im selben Commit das Datum unter `privacy.updated` in beiden Sprachen anpassen. Rechtstexte werden vor dem Veröffentlichen von einem Menschen gelesen.

## 5. Nichts von fremden Servern laden

Keine Google Fonts, keine CDN-Skripte, keine Tracker, keine eingebetteten Videos. Alles liegt im Repository. So bleibt die Aussage „keine Cookies, kein Tracking“ in der Datenschutzerklärung wahr. Normale Links zu anderen Seiten sind erlaubt.

## 6. Feste Adressen bleiben fest

Adressen haben keine Endung (`/hilfe`, `/datenschutz`, `/impressum`). Die früheren Adressen `/support.html`, `/datenschutz.html` und `/impressum.html` funktionieren weiter, weil App und App Store Connect darauf zeigen können. Wird eine Adresse umbenannt, leitet die alte weiter (`redirects` in `site.js`). Die Tests prüfen das.

## 7. Lesbar und bedienbar auf jedem Gerät

Geprüft wird auf iPhone SE, iPhone 15, iPhone 15 Pro Max, iPad mini, iPad Pro quer, Laptop und großem Bildschirm:

- kein seitliches Scrollen, auf jeder gebauten Seite (auch 404 und Designwerte)
- keine Fehler in der Konsole, keine Datei mit Fehler 404
- keine doppelten IDs, keine Anker und ARIA-Verweise ins Leere
- Kopfdaten vollständig (canonical, og:url, Vorschaubild); versteckte Seiten ohne canonical
- Tippflächen groß genug
- Barrierefreiheit nach WCAG 2.2 AA
- Matrix-Tour: läuft nach dem Antippen weiter, steht still unter der Maus und außerhalb des Bildschirms
- keine CSS-Klasse, die nirgends benutzt wird

Jede Woche prüft GitHub zusätzlich die Seite im Netz: alle Seiten und Dateien erreichbar,
richtiges Jahr im Footer. Schlägt das fehl, kommt eine E-Mail von GitHub.

## 8. Namen

- Dateien und Ordner klein, Wörter mit Bindestrich: `rechner-hell.png`, `20-subpages.css`.
- Keine Leerzeichen, keine Umlaute, kein ß.
- CSS-Klassen und Variablen ebenso.
- Bildschlüssel in den Texten (`"image": "solver"`) entsprechen dem Namen der Aufnahme ohne `-hell` oder `-dunkel`.

## 9. CHANGELOG

Jede sichtbare Änderung bekommt eine Zeile in `CHANGELOG.md` unter „Unveröffentlicht“. Der Git-Hook erinnert daran.

## 10. Inhalt der Aufnahmen (von Hand)

Vor dem Import kurz prüfen:

- [ ] Statusleiste sauber: 9:41 Uhr, voller Akku, volles Netz
- [ ] keine Mitteilungen, keine Banner
- [ ] keine echten Namen, E-Mail-Adressen oder persönlichen Daten sichtbar
- [ ] App-Sprache passt zum Ordner (`de/` deutsch, `en/` englisch)
- [ ] gleicher Inhalt in beiden Sprachen, nur übersetzt
- [ ] je Bildschirm hell und dunkel geliefert
- [ ] Werte und Preise im Bild passen zum Text auf der Seite

## Notfall

`git commit --no-verify` umgeht den Git-Hook. Die Prüfung auf GitHub läuft trotzdem und hält eine fehlerhafte Fassung zurück.
