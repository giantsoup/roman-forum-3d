# Roman Forum & Palatine Hill in 3D

Explore the [English guide](https://giantsoup.github.io/roman-forum-3d/?lang=en) or [Polish guide](https://giantsoup.github.io/roman-forum-3d/?lang=pl). Both languages are included in the same file.

The 15 stops start near Via di San Gregorio, cross the Palatine and descend along the Via Sacra into the Forum. The suggested four hours include stops and breaks. Times beside the titles are approximate elapsed times from the start.

## Using the model

- Open **Street views** or **Widoki z ulicy** in the stops menu to compare five approaches with what you see on site. Tap the × to restore the controls, then the overview icon to return to the map. These views switch to the present day and leave your visited stops unchanged.
- Select a numbered marker, a monument or a stop in the route menu. Swipe with one finger to circle it. Pinch to zoom while keeping the same center.
- Tap the ground to focus there. Press and hold a detail for half a second, then lift your finger to orbit that exact point.
- Tap **Unlock** or **Odblokuj** to pan with one finger without leaving the story. **Lock here** or **Zablokuj** resumes orbiting around the center of the view. The overview button returns to the full map.
- Open **Story** or **Opis** at a stop to start at a specific chapter. Choose **History**, **Fun facts** or **On site** (**Historia**, **Ciekawostki** or **Na miejscu**). Each button jumps to the spoken heading and brings the matching text into view. During continuous playback there is a 1.9-second pause before each new section and a shorter pause after its heading.
- Tap **Listen** or **Słuchaj** on the map or any stop to hear the whole story. Every numbered stop includes its history, why it mattered, three facts and details to look for on site. Pause and resume or drag the slider to replay a passage. Choose 1×, 1.25×, 1.5× or 2× while playing or paused. The player keeps the pitch steady and remembers your speed if storage is available. Changing stops or languages ends playback.
- Switch between present ruins, a gold reconstruction overlay, and the reconstructed buildings. The sun switches lighting, the camera changes viewpoint and the four corners hide the guide. Tap the remaining button to restore it.
- Try [Titus’s relief at sunset](https://giantsoup.github.io/roman-forum-3d/?stop=6&angle=2&light=sunset) or [the reconstructed palace court](https://giantsoup.github.io/roman-forum-3d/?stop=4&era=ancient).

## Walking between stops

Pins show the monuments. The dashed lines illustrate outdoor approaches. Where a line ends, follow park signs to the next viewpoint. The park’s [visitor paths](https://colosseo.it/en/the-park-for-all-services/), [entrances](https://colosseo.it/en/how-to-get-here/) and [Palatine itinerary](https://colosseo.it/sito/wp-content/uploads/2021/02/Abitare-sul-PALATINO.pdf#page=1) identify destinations but do not establish every turn or confirm same-day access.

- **1–5** View Constantine’s arch from outside the fence, then enter at Via di San Gregorio 30. Use signed paths to look down on the [stadium](https://colosseo.it/en/marvels/palatine-stadium/) and palace ruins. The walk avoids the [Palatine Museum closure](https://colosseo.it/2026/11/chiusura-del-museo-palatino/).
- **5–9** From the gardens, return to the main hill path for the signed descent to the Forum. Walk around the Arch of Titus and stay outside the basilica barriers. If the Vestal courtyard is inaccessible, view Vesta from the path.
- **10–15** Use the public paths along the square. View the Curia, arch of Septimius Severus and Saturn’s columns from outside. No extra interior visit is required. Check [admission conditions](https://colosseo.it/en/opening-times-and-tickets/) before setting out.

The hill has steep and uneven sections. Use the directions on each card or listen to **On site**. Follow staff and barriers, and skip any closed viewpoint.

## Visual references

The present-day buildings were compared with photographs of the [entrance and Via Sacra](docs/approach-photos.md), [Palatine](docs/palatine-photos.md), [eastern Forum](docs/eastern-forum-photos.md) and [western Forum](docs/western-forum-photos.md).

The layout was checked against [Google Maps satellite view](https://www.google.com/maps/@41.8901,12.4864,17z/data=!3m1!1e3) and [Google Earth historical imagery for October 12, 2026](https://earth.google.com/web/@41.89009984,12.4864002,40.01127794a,1693.32110638d,35y,-0h,0t,0r/data=ChYqEAgBEgoyMDI2LTEwLTEyGAFCAggBQgIIAA). The local grid follows the Forum valley. The compass accounts for its approximate 30° rotation. The guide contains no satellite images and requests no map tiles.

The street plan follows the perimeter of the park, including the turn at the Colosseum, the separate San Gregorio promenade and the streets below the west slope. The closest blocks use approximate roof footprints and courtyards. Street details draw on [Rome’s San Gregorio before-and-after photos](https://www.comune.roma.it/web-resources/cms/documents/immagini_presentazione_atlante_09102025.pdf#page=2) and a [photograph of the Palatine entrance](https://wikimapia.org/11194064/pl/Wej%C5%9Bcie-na-Palatyn). Building heights, windows, railings and street plaques are illustrative. The scene does not track construction or traffic changes.

Between the Arch of Titus and the Colosseum, the [Temple of Venus and Roma](https://colosseo.it/en/marvels/temple-of-venus-and-roma/) has a separate bilingual map label. The apses face opposite ends of the terrace. The present-day layout follows the overhead image and a [view from the Colosseum](https://commons.wikimedia.org/wiki/File:Temple_of_Venus_and_Roma_(14819291950).jpg). The ancient model uses the [ten-by-twenty-two-column reconstruction](https://ancientromelive.org/temple-of-venus-and-roma-venus-et-roma/). Roof heights, surviving masonry and architectural details are approximate.

Monument footprints, paths, elevation, tree groups and hedges are approximations. Individual plants, background buildings and secondary details are illustrative. Ancient mode combines different centuries and keeps the modern landscape for orientation. Follow posted paths, closures and ticket conditions on site. The Story or Opis panel lists sources for each stop.

## If the guide stalls

The five steps cover opening the guide, starting WebGL, decoding the textures, building the landmarks and drawing the first map. If a step takes over 12 seconds, the guide offers a retry while loading continues. If the page reports a graphics issue, try [lighter graphics](https://giantsoup.github.io/roman-forum-3d/?lite=1). This uses a lower rendering resolution and skips shadows and the final effects pass. It still requires WebGL 2 and includes all stops, audio and languages.

Open the [English diagnostic view](https://giantsoup.github.io/roman-forum-3d/?lang=en&diagnose=1) or [Polish diagnostic view](https://giantsoup.github.io/roman-forum-3d/?lang=pl&diagnose=1) to keep the startup report visible. Capture the whole screen before choosing **Open map** or **Try again**. The report includes step timings, the active operation, a short build ID, browser details, WebGL buffer size and any captured error. If the browser reloads the same tab mid-startup, the diagnostic view also tries to show the previous operation from session storage. It sends no report automatically.

## Before going offline

Once **Ready offline** appears, normal launches in that same browser or Home Screen app use the verified local copy immediately, including on weak 5G. The browser may check the small service worker script in the background. The guide does not check for new editions on launch or when the connection returns.

To replace a saved edition, open the menu and choose **Update guide** or **Aktualizuj przewodnik** on Wi-Fi, then confirm the download. Older editions can use the [English update page](https://giantsoup.github.io/roman-forum-3d/update.html?lang=en) or the [Polish update page](https://giantsoup.github.io/roman-forum-3d/update.html?lang=pl) in the same browser. If the new download fails verification, the old guide remains available.

### iPhone and iPad

1. Open the [English setup](https://giantsoup.github.io/roman-forum-3d/?lang=en&setup=1) or [Polish setup](https://giantsoup.github.io/roman-forum-3d/?lang=pl&setup=1) in Safari while online. If you already have the [ZIP](https://giantsoup.github.io/roman-forum-3d/roman-forum.zip), open **START-HERE.pdf** after extraction. The PDF includes both links and a short address to type if the file viewer blocks links.
2. Tap **Share**, then **Add to Home Screen**. Enable **Open as Web App** if shown and tap **Add**. [Apple’s instructions](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios)
3. While still online, open the new icon on each device. Open the menu and check for **Ready offline** or **Dostępne offline** in that window. Close the guide, turn on airplane mode and reopen the icon to test.

Quick Look can preview the local HTML without running the model. Use Safari for setup. You can also bookmark the page and use the saved copy directly in the same browser. Browser storage can be cleared or evicted. External sources require internet access.

### Computers

Extract the ZIP and open **roman-forum-walkthrough.html** in a browser with WebGL 2. This file embeds the code, maps, text, both audio guides and [texture assets](src/textures/credits.md).

## Development

Run `npm ci` and `npm run dev` for local development. With the zip and unzip commands installed, run `npm run build` and `npm test` to package the standalone guide and check both languages, viewpoints and release files.

Deploy the contents of `dist` together, including `guide.json` and `update.html`. The production service worker caches the full HTML only after verifying its SHA-256 checksum. Local files run without a service worker. Optional URL parameters are `lang=en|pl`, `stop=1…15`, `angle=2`, `era=now|blend|ancient` and `light=sunset`.

### Updating monument shading

After editing landmark geometry, transforms, or batching order, run `node scripts/bake-shade.mjs` before building. Commit the generated `src/scene/shade.bin` with the model changes. The baker measures how much light nearby masonry blocks at each vertex using separate modern and reconstructed scenes. It takes about two minutes on the development Mac. Normal builds and phones use the precomputed values. Geometry counts and embedding are checked by `npm test`, but moved vertices can change the lighting without changing those counts.

### Updating the narration

The 32 mono HE-AAC (`.m4a`) files are included in the repository. Building or playing the guide needs no speech service. To re-record a language, use Python 3.12, macOS `afconvert` and FFmpeg. Keep the model files outside the repository.

- English uses the American female voice `af_heart` from Kokoro. Install `kokoro-onnx==0.6.1` and download [model.onnx](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/onnx/model.onnx) and [voices-v1.0.bin](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) to the same folder. Each paragraph is synthesized together to preserve natural phrasing.
- Polish uses Piper [Gosia](https://huggingface.co/rhasspy/piper-voices/tree/main/pl/pl_PL/gosia/medium). Install `piper-tts==1.9.2` and save both the ONNX model and its matching JSON configuration in the model folder.

After editing the guide text, review the pronunciation rules in [narration.mjs](scripts/narration.mjs). Run the commands for the languages you changed from the project root, replacing the model folder path.

```sh
python3 scripts/record.py en /path/to/models
python3 scripts/record.py pl /path/to/models
npm run build
npm test
```

Chapter times come from the recorded samples in each language. The recorder skips unchanged scripts. Use `--stop 5` to limit recording to a stop and `--cache /tmp/forum-audio` to reuse unchanged paragraphs between edits. Use `--force` to regenerate every track for a language. Commit the changed M4A recordings and track manifests together.
