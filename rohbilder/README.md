# Rohbilder

Eingang für neue Screenshots aus der App. Alles in diesem Ordner außer dieser Datei bleibt auf dem eigenen Rechner und wird nie hochgeladen.

1. Screenshots vom iPhone hierher legen: `de/` für die deutsche App, `en/` für die englische.
2. Datei so benennen, wie das Bild auf der Seite heißt, z. B. `solver.png`. Groß- und Kleinschreibung ist egal.
3. Erst prüfen:

   ```bash
   npm run images:check
   ```

4. Dann übernehmen:

   ```bash
   npm run images:import
   ```

Übernommene Bilder landen in `src/images/screenshots/`. Die Rohbilder wandern nach `archiv/<datum>/`. Abgelehnte Bilder bleiben hier liegen, die Ausgabe nennt den Grund.
