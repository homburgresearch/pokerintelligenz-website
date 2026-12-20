# Bilder

## Ordner

| Ordner            | Inhalt                                         | Format                                          |
| ----------------- | ---------------------------------------------- | ----------------------------------------------- |
| `screenshots/de/` | App-Bilder auf Deutsch                         | PNG, Hochformat, mindestens 800 px breit        |
| `screenshots/en/` | App-Bilder auf Englisch                        | wie oben                                        |
| `brand/`          | Favicon, Apple-Touch-Icon, App-Store-Abzeichen | SVG oder PNG                                    |
| `social/`         | Vorschau beim Teilen eines Links               | JPG, 1200 × 630 px, `og-de.jpg` und `og-en.jpg` |

## Namen

Nur Kleinbuchstaben, Ziffern und Bindestriche, z. B. `dark-mode.png`. Keine Leerzeichen, keine Umlaute.

Die Seite erwartet diese Screenshots:

| Datei            | Wo sie erscheint            |
| ---------------- | --------------------------- |
| `sessions.png`   | Ablauf Schritt 1, Werkzeuge |
| `solver.png`     | Ablauf, Werkzeuge           |
| `calculator.png` | Werkzeuge                   |
| `trainer.png`    | Ablauf, Werkzeuge           |
| `progress.png`   | Werkzeuge                   |
| `dark-mode.png`  | Bento-Kachel „Dunkel“       |

Welches Bild wo steht, ist in `src/_data/i18n/*.json` über das Feld `image` festgelegt. Ein neuer Name dort braucht eine passende Datei hier.

## Austauschen

Nie direkt hier ablegen. Neue Bilder kommen über `rohbilder/` und `npm run images:import`. Siehe [`docs/regeln.md`](../../docs/regeln.md), Regel 1.

`screenshots/bilder.json` hält für jedes Bild Datum, Originalname, Originalmaß und Prüfsumme fest. Bilder mit `"platzhalter": true` sind noch die alten Bilder und müssen ersetzt werden.

Beim Build entstehen aus jedem Screenshot WebP-Dateien in 400 und 800 px Breite. Die PNG-Dateien selbst werden nicht ausgeliefert.

## Prüfen

```bash
npm run lint:images
```

Das meldet falsche Namen, Dateien über 3 MB, zu kleine Bilder und fehlende Sprachen.
