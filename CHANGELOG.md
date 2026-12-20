# Änderungen

Alle nennenswerten Änderungen an der Webseite. Format nach [Keep a Changelog](https://keepachangelog.com/de/1.1.0/).

## [Unveröffentlicht]

### Neu

- Regelwerk in `docs/regeln.md`, automatisch geprüft vor jedem Commit und auf GitHub.
- Bild-Import: Rohbilder werden geprüft, auf 1179 × 2556 px gebracht, ohne Metadaten gespeichert und mit Datum erfasst.
- Design-Liste `src/_data/tokens.json` mit allen erlaubten Farben und Rundungen, sichtbar unter `/design.html`.
- Textprüfung vergleicht Deutsch und Englisch: Schlüssel, Listen, Zahlen und Rechtsabschnitte.
- Prüfung, dass nichts von fremden Servern geladen wird.

### Behoben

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
