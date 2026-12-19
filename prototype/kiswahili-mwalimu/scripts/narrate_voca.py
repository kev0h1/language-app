"""Render two additional adult Kiswahili readings locally, including scene word cues.

Model: adoamesh/tiny-voca-swahili, trained on Google WAXAL (swa_tts).
See README.md for pinned inputs, credits, licence and voice limitations.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess

import numpy as np
import onnxruntime as ort
from voice_pack import ROOT, phrases

# These are app labels for fixed model indices, not names or locations of people.
VOICES = {"jabali": 3, "neema": 4}
MODEL_HASH = "e65a03efa18e291550bd3718b9c54a742974d81728e48c65ba78e1e721404739"
RATE, HOP = 24000, 256
SOUNDS = {
    "a": "ɐ", "e": "ɛ", "i": "i", "o": "ɔ", "u": "uː",
    "ch": "tʃ", "sh": "ʃ", "dh": "ð", "th": "θ", "gh": "ɡ", "kh": "h",
    "ng": "ŋ ɡ", "ng'": "ŋ", "ny": "n j", "g": "ɡ", "j": "dʒ", "r": "ɾ", "y": "j",
}
# Numbers and borrowed words in the fixed readings. Keep the displayed course text.
READ_AS = {
    "46": "arobaini na sita", "23": "ishirini na tatu", "2": "mbili",
    "5": "tano", "10": "kumi", "bi.": "bi", "m-pesa": "em pesa",
    "sacco": "sako", "kencom": "kenkom", "expressway": "ekspreswei",
    "road": "rodi", "achieng": "achieng'", "ngong": "ngong'",
}


def sentences(text):
    line = text.lower().replace("’", "'").replace("“", "").replace("”", "")
    line = re.sub(r"\b(?:bi\.|m-pesa\b|[a-z']+|\d+)", lambda m: READ_AS.get(m[0], m[0]), line)
    if re.search(r"[^a-z'.,?!;:\s]", line):
        raise ValueError(f"Expand unsupported text before generating speech: {text}")
    for part in re.split(r"(?<=[.?!])\s+", line.strip()):
        yield part if part[-1] in ".?!" else part + "."


def phonemes(line, symbols):
    """Map Kiswahili spelling to the model inventory and mark penultimate stress."""
    tokens, stress, words = [symbols["<bos>"]], [0], []
    for word in re.findall(r"[a-z']+|[.,?!;:]", line):
        if word in ".,?!;:":
            tokens.append(symbols[word])
            stress.append(0)
            continue
        if words and tokens[-1] != symbols[","] and tokens[-1] not in (symbols[":"], symbols[";"]):
            tokens.append(symbols["<sp>"])
            stress.append(0)
        words.append(len(tokens))
        vowels = []
        for part in re.findall(r"ng'|ng|ny|ch|sh|th|dh|gh|kh|[a-z]", word):
            if part in "aeiou":
                vowels.append(len(tokens))
            for phone in SOUNDS.get(part, part).split():
                tokens.append(symbols[phone])
                stress.append(0)
        if vowels:
            stress[vowels[max(0, len(vowels)-2)]] = 1
    return tokens + [symbols["<eos>"]], stress + [0], words


def load_model(folder):
    graph = folder / "swahili.onnx"
    if sha256(graph.read_bytes()).hexdigest() != MODEL_HASH:
        raise ValueError("Use the model revision in the prototype guide.")
    metadata = json.loads((folder / "metadata.json").read_text())
    symbols = {s: i for i, s in enumerate(metadata["frontend"]["symbols"])}
    for case in json.loads((folder / "cases.json").read_text())["cases"]:
        for sample in case["sentences"]:
            ids, stress, _ = phonemes(sample["text"].lower(), symbols)
            if ids != sample["tokens"] or stress != sample["stress"]:
                raise ValueError("Kiswahili tokenization does not match the model reference.")
    options = ort.SessionOptions()
    options.intra_op_num_threads = 1
    model = ort.InferenceSession(str(graph), options, providers=["CPUExecutionProvider"])
    return model, symbols


def render(model, symbols, index, text):
    parts = [np.zeros(int(.08 * RATE), np.float32)]
    offset = len(parts[0])
    times = []
    for sentence in sentences(text):
        ids, stress, words = phonemes(sentence, symbols)
        if not words or len(ids) > 512:
            raise ValueError(f"Unsupported sentence: {sentence}")
        sound, durations = model.run(None, {
            "tokens": np.array([ids], np.int64), "stress": np.array([stress], np.int64),
            "voice": np.array([index], np.int64), "speed": np.array([1.0], np.float32),
            "pitch_range": np.array([1.0], np.float32), "pitch_shift": np.array([0.0], np.float32),
        })
        # The model's boundary frames can contain noise. Use its own phoneme
        # durations to trim both ends and locate the words in this particular take.
        edges = np.cumsum(np.concatenate(([0], durations[0]))) * HOP
        if edges[-1] != sound.shape[1] or edges[-1] >= 3000 * HOP:
            raise ValueError(f"Incomplete synthesis: {sentence}")
        clip = sound[0, edges[1]:edges[-2]]
        times.extend(round((offset + int(edges[w]-edges[1])) * 1000 / RATE) for w in words)
        gap = np.zeros(int(.25 * RATE), np.float32)
        parts.extend([clip, gap])
        offset += len(clip) + len(gap)
    samples = np.concatenate(parts)
    peak = np.abs(samples).max()
    if not np.isfinite(peak) or peak < .01:
        raise ValueError(f"Unusable audio for {text}")
    return (samples * (.66 / peak)).astype("<f4").tobytes(), times


def generate(folder, output):
    model, symbols = load_model(folder)
    stories = json.loads(subprocess.check_output(
        ["node", "-p", "JSON.stringify(require('./stories.js'))"], cwd=ROOT))
    scenes = {text for story in stories for _, text, *_ in story["pages"]}
    entries = sorted(phrases(), key=lambda item: item["text"] not in scenes)
    if not scenes.issubset(item["text"] for item in entries):
        raise ValueError("A scene is missing from the phrase list.")
    for name, index in VOICES.items():
        directory = output / name
        directory.mkdir(parents=True, exist_ok=True)
        speaker = "sw-voca-" + name
        manifest = {"voice": name.title() + " · Kiswahili · AI", "speakers": {},
                    "timings": {}, "ids": [p["id"] for p in entries]}

        def record(item):
            key, text = item["id"], item["text"]
            signature = sha256((speaker + "\n" + text).encode()).hexdigest()
            path = directory / (key + ".mp3")
            marker = path.with_suffix(".key")
            marks = path.with_suffix(".timing.json")
            scene = text in scenes
            if (path.exists() and path.stat().st_size and marker.exists()
                    and marker.read_text() == signature and (not scene or marks.exists())):
                return key, json.loads(marks.read_text()) if scene else None
            pcm, times = render(model, symbols, index, text)
            if scene and len(times) != len(re.findall(r"[a-zA-Z]+", text)):
                raise ValueError(f"Check word alignment: {text}")
            audio = subprocess.run([
                "ffmpeg", "-v", "error", "-nostdin", "-threads", "1", "-f", "f32le",
                "-ar", str(RATE), "-ac", "1", "-i", "pipe:0", "-c:a", "libmp3lame",
                "-b:a", "48k", "-f", "mp3", "pipe:1"
            ], input=pcm, stdout=subprocess.PIPE, check=True).stdout
            path.write_bytes(audio)
            if scene:
                # MP3 on a non-seekable stream includes 1,105 samples of codec delay.
                times = [ms + round(1105 * 1000 / RATE) for ms in times]
                marks.write_text(json.dumps(times))
            marker.write_text(signature)
            return key, times if scene else None

        with ThreadPoolExecutor(max_workers=4) as pool:
            for n, (key, times) in enumerate(pool.map(record, entries), 1):
                manifest["speakers"][key] = speaker
                if times:
                    manifest["timings"][key] = times
                if n % 100 == 0 or n == len(entries):
                    print(name, n, "of", len(entries), flush=True)
        (directory / "manifest.json").write_text(json.dumps(manifest), encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    generate(args.model, args.output)
