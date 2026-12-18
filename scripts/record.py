"""Generate the two offline audio guides. Run from the repository root."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess

models = {"en": "kokoro-v1.0-af_heart", "pl": "pl_PL-gosia-medium"}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("language", choices=models)
parser.add_argument("model_folder", type=Path)
parser.add_argument("--force", action="store_true", help="Record unchanged scripts too")
args = parser.parse_args()
lang = args.language

if lang == "en":
    import numpy as np
    from kokoro_onnx import Kokoro

    voice = Kokoro(str(args.model_folder / "model.onnx"), str(args.model_folder / "voices-v1.0.bin"))
    rate = 24000

    def record(lines):
        # Preserve context inside each paragraph instead of restarting on each sentence.
        for index, line in enumerate(lines):
            parts = re.split(r"\[\[(.*?)\]\]", line)
            phones = " ".join(
                part if i % 2 else voice.tokenizer.phonemize(part, "en-us")
                for i, part in enumerate(parts) if part.strip()
            )
            samples, _ = voice.create(
                re.sub(r" +([.,?!])", r"\1", phones), voice="af_heart", speed=0.88, is_phonemes=True
            )
            yield (np.clip(samples, -1, 1) * 32767).astype("<i2").tobytes()
            # A beat after the title and before the things to look for.
            pause = 0.48 if index in (0, len(lines) - 3) else 0.32
            yield bytes(2 * int(rate * pause))
else:
    from piper_tts import PiperVoice, SynthesisConfig

    voice = PiperVoice.load(args.model_folder / (models[lang] + ".onnx"))
    rate = voice.config.sample_rate
    config = SynthesisConfig(length_scale=1.03, noise_scale=0.5, noise_w_scale=0.33)

    def record(lines):
        for line in lines:
            for chunk in voice.synthesize(line, syn_config=config):
                yield chunk.audio_int16_bytes
                yield bytes(2 * int(rate * 0.19))
            yield bytes(2 * int(rate * 0.22))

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
for index, lines in enumerate(scripts):
    key = str(index)
    out = folder / (key + ".mp3")
    digest = hashlib.sha256("\n".join(lines).encode()).hexdigest()
    previous = tracks.get(key, {})
    if (previous.get("script") == digest and previous.get("voice", "pl_PL-gosia-medium") == models[lang]
            and out.exists() and not args.force):
        continue
    pcm = b"".join(record(lines))
    subprocess.run([
        "ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(rate), "-ac", "1", "-i", "-",
        "-af", "highpass=f=70,loudnorm=I=-17:LRA=7:TP=-2", "-ar", str(rate),
        "-codec:a", "libmp3lame", "-b:a", "40k", str(out)
    ], input=pcm, check=True)
    duration = round(len(pcm) / (rate * 2), 2)
    tracks[key] = {"script": digest, "seconds": duration, "voice": models[lang]}
    manifest.write_text(json.dumps(tracks, indent=2) + "\n")
    print(lang, index, duration, out.stat().st_size, flush=True)
