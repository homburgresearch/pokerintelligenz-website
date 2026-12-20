# Design

## Grundsätze

- Dunkel, ruhig, volle Breite. Schwarz `#000`, Text `#F5F5F7`.
- Systemschrift von Apple (SF Pro über `-apple-system`).
- Kurze Sätze ohne Doppelpunkt und ohne Komma.
- Keine Schatten und kein Glühen auf Karten. Tiefe entsteht über Flächen und Abstände.
- Bewegung nur, wenn das Gerät sie nicht abgeschaltet hat (`prefers-reduced-motion`).

## Farben

Die Farben stehen als Variablen in `src/assets/css/parts/01-tokens.css`. Neue Farben dort anlegen und nicht direkt im CSS verwenden.

Text muss überall mindestens 4,5:1 Kontrast haben. Die Tests prüfen das mit axe.

## Schriftgrößen

| Rolle           | Größe                             |
| --------------- | --------------------------------- |
| Hero            | `clamp()` bis 16vw auf dem iPhone |
| Abschnitt       | `.h2`                             |
| Karte           | `.h3`                             |
| Fließtext       | 17–18 px                          |
| Kleingedrucktes | 13 px                             |

## Breakpoints

| Breite    | Änderung                        |
| --------- | ------------------------------- |
| ≤ 1100 px | Bento auf 2 Spalten             |
| ≤ 860 px  | Navigation wird zum Menü        |
| ≤ 700 px  | Bento einspaltig                |
| ≤ 600 px  | Sprachwahl wandert ins Menü     |
| ≤ 440 px  | „Laden“-Knopf oben ausgeblendet |

## Geräte in den Tests

iPhone SE, iPhone 15, iPhone 15 Pro Max, iPad mini, iPad Pro 11 quer, Laptop 1440 px, Desktop 1920 px.
