# Rohbilder

Eingang für neue Bilder aus der App. Alles in diesem Ordner außer dieser Datei bleibt auf dem eigenen Rechner und wird nie hochgeladen.

| Ordner  | Inhalt                                                  |
| ------- | ------------------------------------------------------- |
| `de/`   | Aufnahmen der deutschen App, z. B. `1-rechner-hell.png` |
| `en/`   | Aufnahmen der englischen App, gleiche Namen             |
| `icon/` | App-Icon, `app-icon-1024.png`                           |

Aufnahmen im iPhone-Rahmen mit transparentem Hintergrund verwenden, je Bildschirm hell und dunkel.

1. Erst prüfen:

   ```bash
   npm run images:check
   ```

2. Dann übernehmen:

   ```bash
   npm run images:import
   ```

Übernommene Bilder landen in `src/images/`. Die Rohbilder wandern nach `archiv/<datum>/`. Abgelehnte Bilder bleiben hier liegen, die Ausgabe nennt den Grund. Die Regeln stehen in `docs/regeln.md`.
