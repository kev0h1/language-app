"""Estimate word highlights from each new recording and timed readings of the same text.

Usage: python3 scripts/align_chirp.py audio/charon audio/ke audio/ke-alt audio/tz audio/tz-alt
Needs FFmpeg, NumPy and SciPy. Audio stays local and unmodified. This is a
read-along aid, never evidence for pronunciation scoring.
"""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import numpy as np
from scipy.fft import dct
from scipy.spatial.distance import cdist

from voice_pack import phrases
from gen_swahili_audio import signature


def features(path):
    """Speech spectrum, local change and energy in 10 ms steps at 16 kHz."""
    audio = subprocess.check_output(["ffmpeg", "-nostdin", "-v", "error", "-i", path,
                                     "-ac", "1", "-ar", "16000", "-f", "s16le", "-"])
    x = np.frombuffer(audio, dtype="<i2").astype(float)
    x = np.pad(x, 200)
    frames = np.lib.stride_tricks.sliding_window_view(x, 400)[::160]
    rms = np.sqrt((frames ** 2).mean(axis=1))
    level = np.clip(20 * np.log10((rms + 1) / (rms.max() + 1)), -50, 0)
    emphasized = (frames[:, 1:] - .97 * frames[:, :-1]) * np.hanning(399)
    power = abs(np.fft.rfft(emphasized, 512)) ** 2
    edges = 700 * np.expm1(np.linspace(np.log1p(80/700), np.log1p(7600/700), 34))
    hz = np.fft.rfftfreq(512, 1/16000)
    slopes = (hz[:, None] - edges[:-1]) / np.diff(edges)
    mel = np.maximum(0, np.minimum(slopes[:, :-1], 1 - slopes[:, 1:]))
    coeff = dct(np.log1p(power @ mel), norm="ortho")[:, 1:14]
    speech = coeff[level > -35]
    coeff = (coeff - speech.mean(axis=0)) / (speech.std(axis=0) + .01)
    coeff *= np.clip((level + 48) / 18, 0, 1)[:, None]
    delta = np.gradient(coeff, axis=0)
    return np.column_stack((coeff, delta, level / 8)), level


def align(reference, target, cues):
    """Map word boundaries through a monotone dynamic time warping path."""
    cost = cdist(reference, target)
    n, m = cost.shape
    penalty = 1.2
    scores = np.full((n + 1, m + 1), np.inf)
    scores[0, 0] = 0
    for i, distances in enumerate(cost, 1):
        # Diagonal, vertical or horizontal step. Account for unequal pauses.
        start = distances + np.minimum(scores[i-1, :-1], scores[i-1, 1:] + penalty)
        horizontal = np.cumsum(distances + penalty)
        scores[i, 1:] = horizontal + np.minimum.accumulate(start - horizontal)
    i, j = n, m
    mapping = np.zeros(n, dtype=int)
    while i and j:
        mapping[i-1] = j-1
        direction = np.argmin([scores[i-1, j-1], scores[i-1, j]+penalty, scores[i, j-1]+penalty])
        if direction != 2:
            i -= 1
        if direction != 1:
            j -= 1
    return mapping[np.rint(np.array(cues) / 10).astype(int)]


def word_starts(estimates, level, key):
    """Prefer consensus. After a long silence, use a single intact alignment
    if snapping separate words to the restart would collapse their starts."""
    def voiced(raw):
        frames = np.rint(raw).astype(int)
        frames[0] = np.flatnonzero(level > -32)[0]
        for i, frame in enumerate(frames):
            if level[frame] < -37:
                upcoming = np.flatnonzero(level[frame:] > -33)
                if len(upcoming):
                    frames[i] += upcoming[0]
        return frames

    consensus = voiced(np.median(estimates, axis=0))
    if np.all(np.diff(consensus) > 0):
        return consensus
    candidates = [voiced(e) for e in estimates]
    intact = [e for e in candidates if np.all(np.diff(e) > 0)]
    if not intact:
        raise ValueError(f"Review ambiguous boundaries for {key}")
    print(f"Used closest intact reading for {key} after pause")
    return min(intact, key=lambda e: np.abs(e - consensus).sum())


def align_pack(directory, references):
    source = json.loads((directory / "manifest.json").read_text())
    texts = {p["id"]:p["text"] for p in phrases()}
    takes = [(d, json.loads((d / "manifest.json").read_text())) for d in references]
    result = {}
    for key in takes[0][1]["timings"]:
        if key not in source["ids"]:
            continue  # A guest speaker records only their own role.
        path = directory / (key + ".mp3")
        digest = signature(source["voice"], texts[key], path.read_bytes())
        if digest != source["digests"][key]:
            raise ValueError(f"Stale Google recording for {key}")
        target, level = features(path)
        estimates = []
        for folder, model in takes:
            clip = folder / (key + ".mp3")
            voice = model["speakers"][key]
            expected = sha256((voice + "\n" + texts[key]).encode()).hexdigest()
            if expected != clip.with_suffix(".key").read_text():
                raise ValueError(f"Stale reference for {key}")
            estimates.append(align(features(clip)[0], target, model["timings"][key]))
        frames = word_starts(estimates, level, key)
        result[key] = {"digest": digest, "ms": (frames * 10).tolist()}
    (directory / "cues.json").write_text(json.dumps(result))
    print(source["voice"], len(result), "scenes aligned")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("references", type=Path, nargs="+")
    args = parser.parse_args()
    align_pack(args.directory, args.references)
