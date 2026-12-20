# pokerintelligenz-website

Webseite zur iPhone-App **Poker Intelligenz**. Sie hat eine Startseite, Hilfe, Datenschutz und Impressum, jeweils auf Deutsch und Englisch.

Gebaut mit [Eleventy](https://www.11ty.dev). Das Ergebnis ist reines HTML, CSS und JavaScript ohne Server und ohne Tracking. Veröffentlicht wird automatisch über GitHub Pages.

## Schnellstart

Voraussetzung ist Node.js 22 (siehe `.nvmrc`).

```bash
npm ci
```

```bash
npm start
```

Die Seite läuft dann unter `http://localhost:8080/pokerintelligenz-website/` und lädt bei jeder Änderung neu.

## Befehle

| Befehl               | Wirkung                                                             |
| -------------------- | ------------------------------------------------------------------- |
| `npm start`          | Entwicklungsserver mit automatischem Neuladen                       |
| `npm run build`      | Baut die Seite nach `_site/`                                        |
| `npm run lint`       | Prüft JavaScript, CSS, HTML, Formatierung, Bilder und interne Links |
| `npm test`           | Prüft Layout, Bedienung und Barrierefreiheit auf 7 Geräten          |
| `npm run check`      | Alles zusammen: Build, Code-Prüfung und Tests                       |
| `npm run format`     | Formatiert alle Dateien mit Prettier                                |
| `npm run lighthouse` | Misst Ladezeit, Barrierefreiheit und SEO                            |
| `npm run clean`      | Löscht `_site/` und Testberichte                                    |

Vor jedem Push sollte `npm run check` grün sein. GitHub prüft dasselbe noch einmal.

## Ordner

```text
pokerintelligenz-website/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml              Prüfung bei jedem Push und Pull Request
│   │   ├── deploy.yml          Veröffentlichung auf GitHub Pages (main)
│   │   └── lighthouse.yml      Wöchentliche Messung
│   ├── ISSUE_TEMPLATE/         Vorlagen für Fehler und Änderungen
│   ├── dependabot.yml          Monatliche Updates der Werkzeuge
│   └── pull_request_template.md
├── .vscode/                    Empfohlene Erweiterungen und Einstellungen
├── docs/                       Notizen zu Design und Abläufen
├── scripts/                    Kleine Helfer (Server, Bild- und Linkprüfung)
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
│   │   ├── screenshots/de/     App-Bilder Deutsch
│   │   ├── screenshots/en/     App-Bilder Englisch
│   │   ├── brand/              Favicon, Touch-Icon, App-Store-Abzeichen
│   │   └── social/             Vorschaubilder für geteilte Links
│   ├── de/                     Deutsche Seiten (Adressen ohne Sprachkürzel)
│   ├── en/                     Englische Seiten unter /en/
│   ├── 404.njk  robots.njk  sitemap.njk
├── tests/                      Playwright-Tests
├── eleventy.config.js
└── package.json
```

## Bilder austauschen

1. Neues Bild als PNG unter **demselben Namen** ablegen, z. B. `src/images/screenshots/de/solver.png`.
2. Für Englisch dasselbe unter `src/images/screenshots/en/`. Fehlt es, wird das deutsche verwendet.
3. `npm start` zeigt das neue Bild sofort. WebP-Dateien in passenden Größen entstehen beim Build automatisch.

Mehr dazu in [`src/images/README.md`](src/images/README.md). `npm run lint` meldet falsche Namen, zu kleine Bilder und fehlende Dateien.

## Texte ändern

Alle Texte stehen in `src/_data/i18n/de.json` und `src/_data/i18n/en.json`. Beide Dateien haben dieselben Schlüssel. Wird ein Text auf Deutsch geändert, gehört die englische Fassung in denselben Schlüssel der anderen Datei.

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

### Eigene Domain

1. In `eleventy.config.js` ist der Pfad-Präfix über `PATH_PREFIX` steuerbar. Für eine eigene Domain gilt `/`.
2. In `site.js` die `url` anpassen, oder `SITE_URL` setzen.
3. Datei `src/CNAME` mit der Domain anlegen und als Passthrough kopieren.
4. Domain unter Settings → Pages eintragen.

### Adressen der App

App und App Store Connect verweisen auf `/support.html` und `/datenschutz.html`. Diese Namen bleiben deshalb fest und werden in `tests/behaviour.spec.js` geprüft.

## Offene Punkte vor dem Start

- `appStoreUrl` in `site.js` auf den echten App-Link setzen.
- Offizielle App-Store-Abzeichen von Apple nach `src/images/brand/` legen und `officialStoreBadge: true` setzen.
- Screenshots gegen die endgültigen App-Bilder tauschen.

## Rechte

Alle Rechte vorbehalten. Texte, Bilder und Code dürfen ohne Zustimmung nicht weiterverwendet werden.
