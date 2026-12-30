# pokerintelligenz-website

Webseite zur iPhone-App **Poker Intelligenz**. Sie hat eine Startseite, Hilfe, Datenschutz und Impressum, jeweils auf Deutsch und Englisch.

Gebaut mit [Eleventy](https://www.11ty.dev). Das Ergebnis ist reines HTML, CSS und JavaScript ohne Server und ohne Tracking. Veröffentlicht wird automatisch über GitHub Pages.

**Regeln:** Vor der ersten Änderung [`docs/regeln.md`](docs/regeln.md) lesen. Bilder, Farben, Rundungen und Übersetzungen werden automatisch geprüft.

## Schnellstart

Voraussetzung ist Node.js 22 (siehe `.nvmrc`).

```bash
npm ci
```

```bash
npm start
```

Die Seite läuft dann unter `http://localhost:8080/` und lädt bei jeder Änderung neu.

## Befehle

| Befehl                  | Wirkung                                                                          |
| ----------------------- | -------------------------------------------------------------------------------- |
| `npm start`             | Entwicklungsserver mit automatischem Neuladen                                    |
| `npm run build`         | Baut die Seite nach `_site/`                                                     |
| `npm run lint`          | Prüft Code, Design-Liste, Übersetzungen, Bilder, HTML, Links und ungenutztes CSS |
| `npm run images:check`  | Prüft neue Rohbilder in `rohbilder/`                                             |
| `npm run images:import` | Übernimmt geprüfte Rohbilder mit Datum                                           |
| `npm test`              | Prüft Layout, Bedienung und Barrierefreiheit auf 7 Geräten                       |
| `npm run check`         | Alles zusammen: Build, Code-Prüfung und Tests                                    |
| `npm run format`        | Formatiert alle Dateien mit Prettier                                             |
| `npm run lighthouse`    | Misst Ladezeit, Barrierefreiheit und SEO                                         |
| `npm run clean`         | Löscht `_site/` und Testberichte                                                 |
| `npm run live`          | Prüft die veröffentlichte Seite im Netz (läuft auch wöchentlich)                 |

Vor jedem Push sollte `npm run check` grün sein. GitHub prüft dasselbe noch einmal.

## Ordner

```text
pokerintelligenz-website/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml              Prüfung bei jedem Push und Pull Request
│   │   ├── deploy.yml          Veröffentlichung auf GitHub Pages (main)
│   │   ├── codeql.yml          Suche nach Sicherheitslücken, bei jeder Änderung und wöchentlich
│   │   ├── lighthouse.yml      Wöchentliche Messung
│   │   └── live.yml            Wöchentliche Prüfung der Seite im Netz
│   ├── ISSUE_TEMPLATE/         Vorlagen für Fehler und Änderungen
│   ├── dependabot.yml          Monatliche Updates der Werkzeuge
│   └── pull_request_template.md
├── .vscode/                    Empfohlene Erweiterungen und Einstellungen
├── design/
│   ├── app/                    Designwerte der App, unverändert (Quelle)
│   └── web.json                Ergänzungen der Webseite, Bildmaße
├── docs/                       Regeln und Notizen
├── .githooks/                  Prüfung vor jedem Commit
├── rohbilder/                  Eingang für App-Screenshots (wird nicht hochgeladen)
├── scripts/                    Import und Prüfungen
├── src/
│   ├── _data/
│   │   ├── i18n/
│   │   │   ├── de.json         Alle deutschen Texte
│   │   │   └── en.json         Alle englischen Texte
│   │   ├── site.js             Adressen, App-Store-Link, Seitenliste
│   │   ├── equity.json         Gewinnchancen aller 169 Starthände
│   │   └── matrix.js           Farben der Matrix auf der Startseite
│   ├── _includes/
│   │   ├── layouts/            Grundgerüst jeder Seite
│   │   ├── pages/              Inhalt je Seite, für beide Sprachen gemeinsam
│   │   ├── partials/           Navigation, Fußzeile, Logo, Symbole
│   │   └── legal/              Rechtstexte und Anschrift
│   ├── assets/
│   │   ├── css/parts/          CSS in nummerierten Teilen
│   │   └── js/modules/         JavaScript je Funktion
│   ├── images/
│   │   ├── bilder.json         Datum und Prüfsumme jedes Bildes
│   │   ├── screenshots/de/     Aufnahmen Deutsch
│   │   ├── screenshots/en/     Aufnahmen Englisch
│   │   ├── brand/              App-Icon in allen Größen
│   │   └── social/             Vorschaubilder für geteilte Links
│   ├── de/                     Deutsche Seiten (Adressen ohne Sprachkürzel)
│   ├── en/                     Englische Seiten unter /en/
│   ├── 404.njk  redirects.njk  robots.njk  sitemap.njk
├── tests/                      Playwright-Tests
├── eleventy.config.js
└── package.json
```

## Bilder austauschen

1. Aufnahmen aus der App (im iPhone-Rahmen, transparent) nach `rohbilder/de/` oder `rohbilder/en/` legen, Namen wie geliefert, z. B. `1-rechner-hell.png`. Das App-Icon nach `rohbilder/icon/`.
2. `npm run images:check` prüft Format, Maß und Namen.
3. `npm run images:import` bringt die Aufnahmen auf 936 × 1710 px, erzeugt alle Icon-Größen, entfernt Metadaten und trägt das Datum in `src/images/bilder.json` ein.

Nie Bilder direkt in `src/images/` kopieren. Die Prüfung lehnt sie ab. Mehr dazu in [`docs/regeln.md`](docs/regeln.md) und [`src/images/README.md`](src/images/README.md).

## Farben und Rundungen

Alle Designwerte kommen aus der App: `design/app/` (unverändert aus dem App-Repo). Ändern sich die Werte in der App, dort alle drei Dateien ersetzen. Die wenigen Ergänzungen der Webseite stehen mit Grund in `design/web.json`. Ansehen unter `/design.html` (intern). Im CSS nur `var(--name)`.

## Texte ändern

Alle Texte stehen in `src/_data/i18n/de.json` und `src/_data/i18n/en.json`. Beide Dateien haben dieselben Schlüssel. Deutsch und Englisch werden immer im selben Commit geändert. Die Prüfung vergleicht Schlüssel, Listen und Zahlen.

Die Rechtstexte stehen in `src/_includes/legal/` als HTML. Die Anschrift steht nur einmal in `legal/address.njk`.

## Neue Seite anlegen

1. In `src/_data/site.js` unter `pages` einen Schlüssel mit beiden Adressen eintragen.
2. Inhalt in `src/_includes/pages/<name>.njk` schreiben.
3. Je eine kleine Datei in `src/de/` und `src/en/` anlegen, wie bei `support.njk`.
4. Texte in beiden i18n-Dateien ergänzen.
5. Seite in `tests/pages.js` eintragen. Damit wird sie automatisch auf allen Geräten getestet.

Eine weitere Sprache kommt genauso dazu: Ordner `src/<kürzel>/`, `i18n/<kürzel>.json`, Kürzel in `site.languages` und Adressen in `site.pages`.

## Veröffentlichen

Jeder Push auf `main` baut, prüft und veröffentlicht die Seite. Schlägt eine Prüfung fehl, bleibt die alte Fassung online.

Einmalig in GitHub einstellen: **Settings → Pages → Source: GitHub Actions**.

### Domain

Die Seite liegt unter `https://pokerintelligenz.com`. Eingetragen ist die Domain in GitHub unter **Settings → Pages → Custom domain**, die DNS-Einträge (vier A-Einträge, `www` als CNAME) liegen bei Hetzner. Die Adresse im Code steht einmal in `site.js` unter `url`.

### Adressen

Die Adressen haben keine Endung: `/hilfe`, `/datenschutz`, `/impressum`. Mit `.html` funktionieren sie weiter. Wird eine Seite umbenannt, kommt die alte Adresse in `site.js` unter `redirects`. Geprüft in `tests/behaviour.spec.js`.

## Wenn die App im App Store ist

- In `site.js` zuerst `APP_STORE_ID` auf die Nummer der veröffentlichten App setzen, dann `appAvailable: true`. Damit kommen App-Store-Knopf, App-Banner in Safari und der Download-Link für Suchmaschinen zurück.
- Lernkarten: Der neue Text (100, 50 oder 25 BB, 3-Bet) liegt als `textRelease` in `de.json` und `en.json` bereit und die neuen Fotos `eroeffnen-stacks` und `verteidigen-stacks` als `imageRelease`. Beides erscheint mit `appAvailable: true`. Die Alternativtexte gelten für alte und neue Fotos.
- Texte zu Pro und Version 1.1 an die veröffentlichte App anpassen, in beiden Sprachen.

## Rechte

Alle Rechte vorbehalten. Texte, Bilder und Code dürfen ohne Zustimmung nicht weiterverwendet werden.
