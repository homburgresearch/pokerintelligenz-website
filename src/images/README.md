# Bilder

Nie direkt hier ablegen. Neue Bilder kommen über `rohbilder/` und `npm run images:import`. Siehe [`docs/regeln.md`](../../docs/regeln.md), Regel 1.

| Ordner            | Inhalt                                       | Herkunft                    |
| ----------------- | -------------------------------------------- | --------------------------- |
| `screenshots/de/` | Aufnahmen auf Deutsch, 936 × 1710 px         | `npm run images:import`     |
| `screenshots/en/` | Aufnahmen auf Englisch, gleiche Namen        | `npm run images:import`     |
| `brand/`          | App-Icon in allen Größen                     | `npm run images:import`     |
| `social/`         | Vorschau beim Teilen eines Links, 1200 × 630 | `npm run images:social`     |
| `bilder.json`     | Datum, Original und Prüfsumme jedes Bildes   | wird vom Import geschrieben |

## Namen der Aufnahmen

`<bildschirm>-<variante>.png`, z. B. `rechner-hell.png`.

| Bildschirm  | Wo auf der Seite                  |
| ----------- | --------------------------------- |
| `sessions`  | Ablauf Schritt 1, Werkzeuge       |
| `solver`    | Ablauf Schritt 2, Werkzeuge       |
| `trainer`   | Ablauf Schritt 3, Werkzeuge       |
| `rechner`   | Werkzeuge, Kachel „Dunkelmodus“   |
| `lernstand` | Werkzeuge                         |
| `lerntisch` | noch nicht verwendet (Querformat) |

Welcher Bildschirm wo steht, legen die Texte über das Feld `image` fest (`src/_data/i18n/*.json`). Welche Variante gezeigt wird, steht in `design/web.json`.

Beim Build entstehen aus jeder Aufnahme WebP-Dateien in 400 und 800 px Breite. Die PNG-Dateien selbst werden nicht ausgeliefert.

## Prüfen

```bash
npm run lint:images
```
