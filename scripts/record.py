"""Generate the two offline audio guides. Run from the repository root."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import tempfile

models = {"en": "kokoro-v1.0-af_heart", "pl": "pl_PL-gosia-medium"}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("language", choices=models)
parser.add_argument("model_folder", type=Path)
parser.add_argument("--force", action="store_true", help="Record unchanged scripts too")
parser.add_argument("--stop", type=int, action="append", help="Record only this stop (repeatable)")
parser.add_argument("--cache", type=Path, help="Reuse unchanged paragraphs when correcting a recording")
args = parser.parse_args()
if args.cache:
    args.cache.mkdir(parents=True, exist_ok=True)
lang = args.language

if lang == "en":
    import numpy as np
    from kokoro_onnx import Kokoro

    voice = Kokoro(str(args.model_folder / "model.onnx"), str(args.model_folder / "voices-v1.0.bin"))
    rate = 24000

    def record(line):
        # Preserve context within a paragraph, including any phonetic corrections.
        parts = re.split(r"\[\[(.*?)\]\]", line)
        phones = " ".join(
            part if i % 2 else voice.tokenizer.phonemize(part, "en-us")
            for i, part in enumerate(parts) if part.strip()
        )
        samples, _ = voice.create(
            re.sub(r" +([.,?!])", r"\1", phones), voice="af_heart", speed=0.88, is_phonemes=True
        )
        return (np.clip(samples, -1, 1) * 32767).astype("<i2").tobytes()
else:
    from piper_tts import PiperVoice, SynthesisConfig

    voice = PiperVoice.load(args.model_folder / (models[lang] + ".onnx"))
    rate = voice.config.sample_rate
    config = SynthesisConfig(length_scale=1.03, noise_scale=0.5, noise_w_scale=0.33)

    def record(line):
        pause = bytes(2 * int(rate * 0.19))
        return pause.join(chunk.audio_int16_bytes for chunk in voice.synthesize(line, syn_config=config))


def paragraph(line):
    cache_key = hashlib.sha256((models[lang] + line).encode()).hexdigest()
    cached = args.cache / (cache_key + ".pcm") if args.cache else None
    if cached and cached.exists() and not args.force:
        return cached.read_bytes()
    data = record(line)
    if not data:
        raise ValueError(f"Empty recording for {line}")
    if cached:
        cached.write_bytes(data)
    return data


scripts = json.loads(subprocess.check_output([
    "node", "--input-type=module", "-e",
    """import {sectionsFor} from './scripts/narration.mjs';
    import {STOPS} from './src/data/stops.js';
    console.log(JSON.stringify([0,...STOPS.map(s=>s.id)].map(id=>sectionsFor(id,process.argv[1]))));""", lang
]))
folder = Path("src/audio") / lang
folder.mkdir(parents=True, exist_ok=True)
manifest = folder / "tracks.json"
tracks = json.loads(manifest.read_text()) if manifest.exists() else {}
for index, sections in enumerate(scripts):
    if args.stop and index not in args.stop:
        continue
    lines = [line for section in sections.values() for line in section]
    key = str(index)
    out = folder / (key + ".m4a")
    digest = hashlib.sha256("\n".join(lines).encode()).hexdigest()
    previous = tracks.get(key, {})
    if (previous.get("script") == digest and previous.get("voice", "pl_PL-gosia-medium") == models[lang]
            and previous.get("format") == "he-aac-vbr45" and out.exists() and not args.force):
        continue
    pcm = bytearray()
    starts = {}
    for section, paragraphs in sections.items():
        if not paragraphs:
            continue
        # Save the actual start sample, so speech rate and Polish inflection
        # can vary independently from the English track.
        starts[section] = round(len(pcm) / (2 * rate), 3)
        for n, line in enumerate(paragraphs):
            pcm.extend(paragraph(line))
            # The next chapter starts *after* this gap, right on its spoken
            # heading. Keep transitions audible at double speed as well.
            if n == len(paragraphs) - 1:
                pause = 0.55 if section == "visit" else 1.9
            elif n == 0:
                pause = 0.82
            elif section == "story":
                pause = 0.64 if n == 1 else (0.4 if lang == "pl" else 0.32)
            else:
                pause = 0.72
            pcm.extend(bytes(2 * int(rate * pause)))
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "track.wav"
        raw_m4a = Path(tmp) / "track.m4a"
        subprocess.run([
            "ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(rate), "-ac", "1", "-i", "-",
            "-af", "highpass=f=70,loudnorm=I=-17:LRA=7:TP=-2", "-ar", str(rate), str(wav)
        ], input=pcm, check=True)
        # Apple CoreAudio mono HE-AAC v1 VBR (q45 @ 24 kHz) preserves full voice
        # bandwidth while cutting silence frames and reducing file size ~42%.
        subprocess.run([
            "afconvert", "-f", "m4af", "-d", "aach@24000", "-c", "1",
            "-s", "3", "-u", "vbrq", "45", "-q", "127", str(wav), str(raw_m4a)
        ], check=True)
        subprocess.run([
            "ffmpeg", "-loglevel", "error", "-y", "-i", str(raw_m4a),
            "-c", "copy", "-movflags", "+faststart", "-map_metadata", "-1",
            "-fflags", "+bitexact", str(out)
        ], check=True)
    duration = round(len(pcm) / (rate * 2), 2)
    tracks[key] = {"script": digest, "seconds": duration, "voice": models[lang], "format": "he-aac-vbr45"}
    if sections["facts"]:
        tracks[key]["starts"] = starts
    manifest.write_text(json.dumps(tracks, indent=2) + "\n")
    print(lang, index, duration, out.stat().st_size, flush=True)
