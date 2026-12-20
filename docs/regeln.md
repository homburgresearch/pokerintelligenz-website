# Regeln

Diese Regeln gelten für jede Änderung an der Webseite. Wo es geht, prüft eine Maschine sie dreimal: vor jedem Commit (Git-Hook), bei `npm run check` und auf GitHub vor dem Veröffentlichen. Was gegen eine Regel verstößt, kommt nicht online.

| Nr. | Regel                                   | Geprüft durch                                 |
| --- | --------------------------------------- | --------------------------------------------- |
| 1   | Bilder nur über den Import              | `images:import`, `lint:images`, Git-Hook      |
| 2   | Nur Farben und Rundungen aus der Liste  | `lint:css`, `lint:design`                     |
| 3   | Deutsch und Englisch immer zusammen     | `lint:texts`, Git-Hook                        |
| 4   | Datenschutz geändert heißt Datum ändern | Git-Hook                                      |
| 5   | Nichts von fremden Servern laden        | `lint:links`                                  |
| 6   | Feste Adressen bleiben fest             | Tests                                         |
| 7   | Lesbar und bedienbar auf jedem Gerät    | Tests auf 7 Geräten mit axe                   |
| 8   | Namen klein und mit Bindestrich         | `lint:images`, `lint:css`                     |
| 9   | Jede Änderung im CHANGELOG              | Git-Hook (Hinweis), Vorlage für Pull Requests |
| 10  | Inhalt der Screenshots                  | von Hand, Checkliste unten                    |

## 1. Bilder nur über den Import

Rohbilder aus der App kommen nie direkt nach `src/images/screenshots/`. Der Weg ist immer:

1. Rohbild nach `rohbilder/de/` oder `rohbilder/en/` legen, Name wie auf der Seite (`solver.png`).
2. `npm run images:check` prüft das Bild:
   - PNG oder JPG
   - Hochformat
   - Seitenverhältnis eines aktuellen iPhones (kein iPhone SE, kein iPad)
   - mindestens 1080 px breit
   - nicht leer oder einfarbig
   - der Name ist bekannt
3. `npm run images:import` macht daraus das fertige Bild:
   - bringt es auf das Einheitsmaß **1179 × 2556 px**
   - rundet die Ecken einheitlich
   - **entfernt alle Metadaten** (Aufnahmeort, Gerät, Uhrzeit)
   - trägt **Datum**, Originalname, Originalmaß und Prüfsumme in `src/images/screenshots/bilder.json` ein
4. Das Rohbild wandert nach `rohbilder/archiv/<datum>/`. Der Ordner `rohbilder/` wird nie hochgeladen.

Wird ein Screenshot danach von Hand verändert, passt die Prüfsumme nicht mehr und die Prüfung schlägt fehl. Gibt es ein Bild auf Deutsch und Englisch mit unterschiedlichem Datum, kommt ein Hinweis.

Einheitsmaß und Grenzwerte stehen in `src/_data/tokens.json` unter `screenshot`.

## 2. Nur Farben und Rundungen aus der Liste

Die einzige Quelle ist `src/_data/tokens.json`. Ansehen lässt sich die Liste unter `/design.html`. Die Seite ist intern, nicht verlinkt und nicht in Suchmaschinen.

- Im CSS nur `var(--name)`. Keine Hex-Werte, kein `rgb()`, keine Farbnamen wie `white`.
- Rundungen nur als `var(--radius-xs)` bis `var(--radius-xl)`, `var(--radius-pill)` oder `var(--radius-round)`.
- In Vorlagen, SVG und JavaScript sind Hex-Werte erlaubt, aber nur solche aus der Liste.
- Eine neue Farbe kommt erst in die Liste, dann ins CSS. Jede neue Farbe braucht einen Grund im Commit.
- Text braucht mindestens 4,5 : 1 Kontrast. Die Tests prüfen das.

## 3. Deutsch und Englisch immer zusammen

- `de.json` und `en.json` haben genau dieselben Schlüssel und gleich lange Listen.
- Zahlen müssen übereinstimmen: Preise, Prozente, Zeiten. „9,99 €“ und „€9.99“ gelten als gleich.
- Ein Text darf nicht in einer Sprache leer sein.
- Ein englischer Text, der wörtlich dem deutschen gleicht, ergibt einen Hinweis. Ausnahme sind Pokerbegriffe und Marken.
- Die Datenschutzerklärung hat in beiden Sprachen gleich viele Abschnitte.
- Der Git-Hook lehnt einen Commit ab, der nur eine Sprache ändert. Wird nur eine fehlende Übersetzung nachgezogen, geht das bewusst mit `NUR_EINE_SPRACHE=1 git commit …`. Die inhaltliche Prüfung läuft trotzdem.
- Bewusste Abweichungen stehen mit Grund in `scripts/check-texts.js` unter `EXCEPTIONS`.

## 4. Datenschutz geändert heißt Datum ändern

Wer `privacy-de.html` oder `privacy-en.html` ändert, muss im selben Commit das Datum unter `privacy.updated` in beiden Sprachen anpassen. Rechtstexte werden vor dem Veröffentlichen von einem Menschen gelesen.

## 5. Nichts von fremden Servern laden

Keine Google Fonts, keine CDN-Skripte, keine Tracker, keine eingebetteten Videos. Alles liegt im Repository. So bleibt die Aussage „keine Cookies, kein Tracking“ in der Datenschutzerklärung wahr. Normale Links zu anderen Seiten sind erlaubt.

## 6. Feste Adressen bleiben fest

App und App Store Connect verweisen auf `/support.html` und `/datenschutz.html`. Auch `/impressum.html` bleibt. Diese Adressen werden nie umbenannt. Die Tests prüfen sie.

## 7. Lesbar und bedienbar auf jedem Gerät

Geprüft wird auf iPhone SE, iPhone 15, iPhone 15 Pro Max, iPad mini, iPad Pro quer, Laptop und großem Bildschirm:

- kein seitliches Scrollen
- keine Fehler in der Konsole
- Tippflächen groß genug
- Barrierefreiheit nach WCAG 2.2 AA

## 8. Namen

- Dateien und Ordner klein, Wörter mit Bindestrich: `dark-mode.png`, `20-subpages.css`.
- Keine Leerzeichen, keine Umlaute, kein ß.
- CSS-Klassen und Variablen ebenso.
- Bildschlüssel in den Texten (`"image": "solver"`) entsprechen dem Dateinamen ohne Endung.

## 9. CHANGELOG

Jede sichtbare Änderung bekommt eine Zeile in `CHANGELOG.md` unter „Unveröffentlicht“. Der Git-Hook erinnert daran.

## 10. Inhalt der Screenshots (von Hand)

Vor dem Import kurz prüfen:

- [ ] Statusleiste sauber: 9:41 Uhr, voller Akku, volles Netz (Apple-Standard)
- [ ] keine Mitteilungen, keine Banner, kein Bildschirm-Aufnahme-Symbol
- [ ] keine echten Namen, E-Mail-Adressen oder persönlichen Daten sichtbar
- [ ] App-Sprache passt zum Ordner (`de/` deutsch, `en/` englisch)
- [ ] gleicher Inhalt in beiden Sprachen, nur übersetzt
- [ ] Erscheinungsbild wie die übrigen Bilder (hell oder dunkel einheitlich)
- [ ] Werte und Preise im Bild stimmen mit dem Text auf der Seite überein

## Notfall

`git commit --no-verify` umgeht den Git-Hook. Die Prüfung auf GitHub läuft trotzdem und hält eine fehlerhafte Fassung zurück.
