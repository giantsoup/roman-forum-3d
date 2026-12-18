# Roman Forum & Palatine Hill in 3D

Explore the [English guide](https://giantsoup.github.io/roman-forum-3d/?lang=en) or [Polish guide](https://giantsoup.github.io/roman-forum-3d/?lang=pl). Both languages are included in the same file.

The 15 stops start near Via di San Gregorio, cross the Palatine and descend along the Via Sacra into the Forum. The suggested four hours include stops and breaks. Times beside the titles are approximate elapsed times from the start.

## Using the model

- Drag to orbit, pinch to zoom and use two fingers to pan. Select a numbered marker or open the route menu.
- Tap **Listen** or **Słuchaj** on the map or any stop to hear its description, story, details to look for and visitor tip. Pause and resume or drag the slider to replay a passage. Choose 1×, 1.25×, 1.5× or 2× while playing or paused. The player keeps the pitch steady and remembers your speed if storage is available. Changing stops or languages ends playback.
- Switch between present ruins, a gold reconstruction overlay, and the reconstructed buildings. The sun switches lighting, the camera changes viewpoint and the four corners hide the guide. Tap the remaining button to restore it.
- Try [Titus’s relief at sunset](https://giantsoup.github.io/roman-forum-3d/?stop=6&angle=2&light=sunset) or [the reconstructed palace court](https://giantsoup.github.io/roman-forum-3d/?stop=4&era=ancient).

The route, positions, elevations and sculptures are schematic. The ancient view combines different centuries. Use posted paths, opening notices and ticket conditions on site. The Story or Opis panel lists sources for each stop.

## If the guide stalls

The five steps cover opening the guide, starting WebGL, decoding the textures, building the landmarks and drawing the first map. If a step takes over 12 seconds, the guide offers a retry while loading continues. If the page reports a graphics issue, try [lighter graphics](https://giantsoup.github.io/roman-forum-3d/?lite=1). This uses a lower rendering resolution and skips shadows and the final effects pass. It still requires WebGL 2 and includes all stops, audio and languages.

Open the [English diagnostic view](https://giantsoup.github.io/roman-forum-3d/?lang=en&diagnose=1) or [Polish diagnostic view](https://giantsoup.github.io/roman-forum-3d/?lang=pl&diagnose=1) to keep the startup report visible. Capture the whole screen before choosing **Open map** or **Try again**. The report includes step timings, the active operation, a short build ID, browser details, WebGL buffer size and any captured error. If the browser reloads the same tab mid-startup, the diagnostic view also tries to show the previous operation from session storage. It sends no report automatically.

## Before going offline

### iPhone and iPad

1. Open the [English setup](https://giantsoup.github.io/roman-forum-3d/?lang=en&setup=1) or [Polish setup](https://giantsoup.github.io/roman-forum-3d/?lang=pl&setup=1) in Safari while online. If you already have the [ZIP](https://giantsoup.github.io/roman-forum-3d/roman-forum.zip), open **START-HERE.pdf** after extraction. The PDF includes both links and a short address to type if the file viewer blocks links.
2. Tap **Share**, then **Add to Home Screen**. Enable **Open as Web App** if shown and tap **Add**. [Apple’s instructions](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios)
3. While still online, open the new icon on each device. Open the menu and check for **Ready offline** or **Dostępne offline** in that window. Close the guide, turn on airplane mode and reopen the icon to test.

Quick Look can preview the local HTML without running the model. Use Safari for setup. You can also bookmark the page and use the saved copy directly in the same browser. Browser storage can be cleared or evicted. External sources require internet access.

### Computers

Extract the ZIP and open **roman-forum-walkthrough.html** in a browser with WebGL 2. This file embeds the code, maps, text, both audio guides and [texture assets](src/textures/credits.md).

## Development

Run `npm ci` and `npm run dev` for local development. With the zip and unzip commands installed, run `npm run build` and `npm test` to package the standalone guide and check both languages, viewpoints and release files.

Deploy the contents of `dist` together. The production service worker caches the full HTML only after verifying its SHA-256 checksum. Local files run without a service worker. Optional URL parameters are `lang=en|pl`, `stop=1…15`, `angle=2`, `era=now|blend|ancient` and `light=sunset`.

### Updating the narration

The 32 mono MP3 files are included in the repository. Building the guide needs no speech service. The two synthetic voices are Piper [Cori](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_GB/cori/high) and [Gosia](https://huggingface.co/rhasspy/piper-voices/tree/main/pl/pl_PL/gosia/medium). Each model directory contains an ONNX file and its matching JSON configuration. Download both pairs into the same local folder outside the repository.

After editing the guide text, review the pronunciation rules in [narration.mjs](scripts/narration.mjs). With FFmpeg including libmp3lame, Python 3.12 and piper-tts 1.9.2 installed, run the following from the project root, replacing the model folder path.

```sh
python3 scripts/record.py en /path/to/models
python3 scripts/record.py pl /path/to/models
npm run build
npm test
```

The recorder skips unchanged scripts. Remove a specific MP3 before running it to force a fresh take. Commit the changed MP3s and track manifests together.
