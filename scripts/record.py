"""Generate the two offline audio guides. Run from the repository root."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess

from piper_tts import PiperVoice, SynthesisConfig

models = {"en": "en_GB-cori-high", "pl": "pl_PL-gosia-medium"}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("language", choices=models)
parser.add_argument("model_folder", type=Path)
parser.add_argument("--force", action="store_true", help="Record unchanged scripts too")
args = parser.parse_args()
lang = args.language
voice = PiperVoice.load(args.model_folder / (models[lang] + ".onnx"))
# Keep the faster English voice clear when the listener selects double speed.
config = (SynthesisConfig(length_scale=1.27, noise_scale=0.45, noise_w_scale=0.28)
          if lang == "en" else SynthesisConfig(length_scale=1.03, noise_scale=0.5, noise_w_scale=0.33))
scripts = json.loads(subprocess.check_output([
    "node", "--input-type=module", "-e",
    """import {scriptFor} from './scripts/narration.mjs';
    import {STOPS} from './src/data/stops.js';
    console.log(JSON.stringify([0,...STOPS.map(s=>s.id)].map(id=>scriptFor(id,process.argv[1]))));""", lang
]))
folder = Path("src/audio") / lang
folder.mkdir(parents=True, exist_ok=True)
manifest = folder / "tracks.json"
tracks = json.loads(manifest.read_text()) if manifest.exists() else {}
rate = voice.config.sample_rate
for index, lines in enumerate(scripts):
    key = str(index)
    out = folder / (key + ".mp3")
    digest = hashlib.sha256("\n".join(lines).encode()).hexdigest()
    if tracks.get(key, {}).get("script") == digest and out.exists() and not args.force:
        continue
    pcm = bytearray()
    for line in lines:
        for chunk in voice.synthesize(line, syn_config=config):
            pcm.extend(chunk.audio_int16_bytes)
            pcm.extend(bytes(2 * int(rate * (0.26 if lang == "en" else 0.19))))
        pcm.extend(bytes(2 * int(rate * 0.22)))
    subprocess.run([
        "ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(rate), "-ac", "1", "-i", "-",
        "-af", "highpass=f=70,loudnorm=I=-17:LRA=7:TP=-2", "-ar", str(rate),
        "-codec:a", "libmp3lame", "-b:a", "40k", str(out)
    ], input=pcm, check=True)
    duration = round(len(pcm) / (rate * 2), 2)
    tracks[key] = {"script": digest, "seconds": duration}
    manifest.write_text(json.dumps(tracks, indent=2) + "\n")
    print(lang, index, duration, out.stat().st_size, flush=True)
