# Roman Forum & Palatine Hill in 3D

Explore the [English guide](https://giantsoup.github.io/roman-forum-3d/?lang=en) or [Polish guide](https://giantsoup.github.io/roman-forum-3d/?lang=pl). Both languages are included in the same file.

The 15 stops start near Via di San Gregorio, cross the Palatine and descend along the Via Sacra into the Forum. The suggested four hours include stops and breaks. Times beside the titles are approximate elapsed times from the start.

## Using the model

- Drag to orbit, pinch to zoom and use two fingers to pan. Select a numbered marker or open the route menu.
- Switch between present ruins, a gold reconstruction overlay, and the reconstructed buildings. The sun switches lighting, the camera changes viewpoint and the four corners hide the guide. Tap the remaining button to restore it.
- Try [Titus’s relief at sunset](https://giantsoup.github.io/roman-forum-3d/?stop=6&angle=2&light=sunset) or [the reconstructed palace court](https://giantsoup.github.io/roman-forum-3d/?stop=4&era=ancient).

The route, positions, elevations and sculptures are schematic. The ancient view combines different centuries. Use posted paths, opening notices and ticket conditions on site. The Story or Opis panel lists sources for each stop.

## Before going offline

Open the guide online in a regular browser tab on each phone. Open the route menu and wait for **Ready offline** or **Dostępne offline**. Bookmark the page and reopen it in the same browser in airplane mode. Browser storage can be cleared or evicted. External sources require internet access.

For a separate backup, [download the ZIP](https://giantsoup.github.io/roman-forum-3d/roman-forum.zip), extract it, and open the HTML in a browser with WebGL 2. Some file viewers cannot run JavaScript. The HTML embeds all code, maps, text and [texture assets](src/textures/credits.md).

## Development

Run `npm ci` and `npm run dev` for local development. With the zip and unzip commands installed, run `npm run build` and `npm test` to package the standalone guide and check both languages, viewpoints and release files.

Deploy the contents of `dist` together. The production service worker caches the full HTML only after verifying its SHA-256 checksum. Local files run without a service worker. Optional URL parameters are `lang=en|pl`, `stop=1…15`, `angle=2`, `era=now|blend|ancient` and `light=sunset`.
