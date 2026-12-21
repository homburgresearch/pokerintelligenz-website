# Designwerte der App für die Webseite

Die Farben, Rundungen und Abstände von Poker Intelligenz, wie sie in der App fest hinterlegt sind
(`PokerIntelligenz/DesignSystem/Theme.swift` und `docs/FARBEN.md` im App-Repo). Werte nur dort
ändern und dann hier übernehmen.

- `tokens.css`: CSS-Variablen zum Einbinden (`<link rel="stylesheet" href="tokens.css">`)
- `tokens.json`: dieselben Werte maschinenlesbar

## Auf schwarzem Hintergrund

Die Webseite ist tiefschwarz (`#000000`). Darauf gelten die **Dunkelmodus-Werte** der Farben. Die
App selbst nimmt im Dunkelmodus nicht reines Schwarz, sondern Apples dunkle Grautöne: `#1C1C1E`
dahinter, `#2C2C2E` für Karten. Auf der Webseite heben sich Karten deshalb mit `#1C1C1E` oder
`#2C2C2E` vom Schwarz ab.

## Die sechs Farben

| Name | Bedeutung | Hell | Dunkel | Hell, mehr Kontrast | Dunkel, mehr Kontrast |
|---|---|---|---|---|---|
| green | richtig, Raise, Bet, guter Anteil, Kreuz | `#15852E` | `#32D74B` | `#155A25` | `#7EE694` |
| red | falsch, Fold, Verlust, Herz | `#E0201A` | `#FF8580` | `#9E000C` | `#FF9C98` |
| blue | Links, Auswahl, Knöpfe, Check, Call, Karo | `#006BE0` | `#4DA3FF` | `#0040A8` | `#85C0FF` |
| orange | Trainer, Wiederholung, Serie | `#B83000` | `#FF9F0A` | `#942600` | `#FFBD5C` |
| indigo | Solver | `#5856D6` | `#8E8CFF` | `#3634A3` | `#ADABFF` |
| gray | Fold in der Solver-Strategie (nur Grafik, nie Schrift) | `#8E8E93` | `#98989D` | `#6C6C70` | `#AEAEB2` |

**Flächen mit weißer Schrift** (Knöpfe): immer der helle Wert, auch auf Schwarz.
Grün `#15852E`, Rot `#E0201A`, Blau `#006BE0`, Orange `#B83000`. Weiße Schrift erreicht darauf
mindestens 4,7 : 1.

**Hauch:** eine der Farben mit 12 % Deckkraft hinter Inhalt (Kästen, Kapseln, markierte Zeilen).
Es gibt nur diesen einen Hauch.

## Neutrale Töne

| Name | Hell | Dunkel |
|---|---|---|
| background | `#F2F2F7` | `#1C1C1E` |
| surface (Karten) | `#FFFFFF` | `#2C2C2E` |
| raised (gewählter Abschnitt) | `#FFFFFF` | `#636366` |
| key (Tasten) | `#FFFFFF` | `#48484A` |
| fill | `rgba(118,118,128,0.12)` | `rgba(118,118,128,0.24)` |
| separator | `rgba(60,60,67,0.29)` | `rgba(84,84,88,0.60)` |
| Schrift | `#000000` | `#FFFFFF` |
| Schrift, zweitrangig | `#636366` | `#C7C7CC` |

`fill`, `separator` und die Hauptschrift sind in der App Systemfarben von Apple; die Werte oben
sind Apples Standardwerte.

## Rundungen

| Name | Wert | Wofür |
|---|---|---|
| container | 22 px | Karten, große Flächen |
| element | 14 px | Spielkarten, Tasten, Eingabefelder, Kästen in einer Karte |
| small | 8 px | kleine Teile, Markierungen |
| cell | 4 px | Zellen der Range-Tabelle |
| Kapsel | halbe Höhe | alles, was man antippt (Knöpfe) |

Was in einer anderen Form sitzt und ihrem Rand folgt, ist konzentrisch:
innerer Radius = äußerer Radius − Abstand dazwischen.

## Abstände

Raster in 4er-Schritten, dazu 2 px nur zwischen Titel und Untertitel.

| Name | Wert | Wofür |
|---|---|---|
| hairline | 2 px | Titel zu Untertitel |
| xs | 4 px | Symbol zu Text |
| s | 8 px | Elemente nebeneinander |
| m | 12 px | Zeilen in einer Karte |
| l | 16 px | zwischen Karten und Abschnitten |
| card | 20 px | Innenabstand jeder Karte |
| screen | 24 px | Seitenrand |
| xl | 32 px | großer Abschnittswechsel |

Größen: jedes Tippziel mindestens 44 px, große Knöpfe 54 px hoch, Zeilen 56 px, Balken 8 px.

## Schatten

Nur diese drei; Inhalt liegt sonst flach auf seiner Karte.

| Name | CSS | Wofür |
|---|---|---|
| key | `0 1px 0 rgba(0,0,0,0.14)` | Kante unter einer Taste |
| lifted | `0 2px 4px rgba(0,0,0,0.10)` | gewählte Kapsel, Spielkarten |
| floating | `0 6px 14px rgba(0,0,0,0.08)` | schwebende Flächen |

## Schrift

SF Pro, die Systemschrift von Apple. Im Browser über `-apple-system, BlinkMacSystemFont`; auf
anderen Geräten fällt sie auf die Systemschrift des Geräts zurück.

## Spielkarten im Rechner

Maße wie auf dem iPhone 17 Pro Max, also wie auf den Fotos. Fertige Klasse in `tokens.css`:
`.pi-card` (mit `.pi-red` für Herz und Karo, `.pi-empty` für ein leeres Feld).

| Wert | Maß |
|---|---|
| Größe | 64 × 72 px (8 : 9), Abstand 8 px |
| Ecke | 14 px |
| Fläche | #FFFFFF, auch im Dunkelmodus |
| Rand | 0,5 px, Schwarz 12 % |
| Schatten | lifted: `0 2px 4px rgba(0,0,0,0.10)` |
| Rang | SF Pro Rounded, Halbfett, 27,4 px |
| Farbzeichen | 23 px (84 % des Rangs), schmales Leerzeichen davor |
| Farben | ♠ ♣ #000000 · ♥ ♦ #E0201A (vier Farben: ♦ #006BE0, ♣ #15852E) |
| Leeres Feld | rgba(118,118,128,0.12), Text 13 px Medium #636366 |
| Aktives Feld | weiß, 2 px Rand #006BE0 |

In der App hängt die Breite vom Bildschirm ab: (Bildschirmbreite − 88 − 4 × 8) / 5. Das ergibt
64 px beim Pro Max, 56,4 px beim 17 Pro und 51 px beim SE. Die Höhe bleibt immer 72 px.
