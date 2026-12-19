"""Offline tests for discovery, synthesis, cache integrity and packaging."""
import base64
import json
from pathlib import Path
import sys
import tempfile
from unittest import TestCase, mock
import zipfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import gen_swahili_audio as google
import voice_pack


class GoogleAudio(TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.a, self.b = google.DEFAULT_VOICES
        self.lines = google.sample_lines(voice_pack.phrases())
        self.ids = [p["id"] for p in self.lines]
        self.calls = []
        sleep = mock.patch.object(google.time, "sleep")
        sleep.start()
        self.addCleanup(sleep.stop)

    def request(self, method, path, body=None):
        self.calls.append((method, path, body))
        if method == "GET":
            self.assertEqual(path, "/voices?languageCode=sw-KE")
            return {"voices": [
                {"name": name, "languageCodes": [lang]}
                for name, lang in [(self.a, "sw-KE"), (self.b, "sw-KE"),
                                   ("en-US-Chirp3-HD-Kore", "en-US"), ("sw-KE-Standard-A", "sw-KE"),
                                   ("sw-KE-Chirp3-HD-Other", "en-US")]]}
        self.assertEqual((method, path), ("POST", "/text:synthesize"))
        self.assertEqual(body["audioConfig"], {"audioEncoding": "MP3"})
        self.assertEqual(body["voice"]["languageCode"], "sw-KE")
        # Distinct fixture bytes suffice for checksums. Release audio goes through ffmpeg.
        raw = b"ID3" + bytes(500) + json.dumps(body).encode()
        return {"audioContent": base64.b64encode(raw).decode()}

    def test_only_advertised_kenyan_chirp_voices_before_synthesis(self):
        available = google.discovery(self.request)
        self.assertEqual(available, [self.a, self.b])
        for choice in ([self.a, self.a], [self.a, "sw-KE-Chirp3-HD-Other"], []):
            with self.assertRaises(ValueError):
                google.select_voices(available, choice)
        with self.assertRaises(ValueError):
            google.select_voices([], [self.a])
        self.assertEqual(len(self.calls), 1)

    def test_identical_prompts_in_both_auditions_and_no_manifest(self):
        for voice in [self.a, self.b]:
            google.record(self.request, voice, self.lines, self.root / voice)
            self.assertFalse((self.root / voice / "manifest.json").exists())
        self.assertEqual([b["input"]["text"] for _, _, b in self.calls],
                         [p["text"] for p in self.lines] * 2)
        self.assertEqual([b["voice"]["name"] for _, _, b in self.calls],
                         [self.a] * 4 + [self.b] * 4)

    def test_resume_matches_voice_text_and_bytes(self):
        google.record(self.request, self.a, self.lines, self.root)
        google.record(self.request, self.a, self.lines, self.root)
        self.assertEqual(len(self.calls), 4)
        with self.assertRaises(ValueError):
            google.record(self.request, self.b, self.lines, self.root)
        self.lines[0]["text"] += "!"
        (self.root / (self.ids[1] + ".mp3")).write_bytes(b"incomplete")
        google.record(self.request, self.a, self.lines, self.root)
        self.assertEqual(len(self.calls), 6)

    def test_failed_response_never_publishes_pack(self):
        with self.assertRaises(ValueError):
            google.record(lambda *args: {"audioContent": "YQ=="}, self.a, self.lines,
                          self.root, complete=True)
        self.assertFalse((self.root / "manifest.json").exists())
        self.assertFalse(list(self.root.glob("*.mp3")))

    def test_partial_stale_or_duplicate_takes_are_rejected(self):
        google.record(self.request, self.a, self.lines, self.root, complete=True)
        with self.assertRaisesRegex(ValueError, "full course"):
            voice_pack.google_pack(self.root, self.ids, [])
        with mock.patch.object(voice_pack, "phrases", return_value=self.lines):
            model = voice_pack.google_pack(self.root, self.ids, [])
            self.assertEqual(model, {"voice": self.a, "ids": self.ids})
            with self.assertRaisesRegex(ValueError, "Duplicated speaker"):
                voice_pack.google_pack(self.root, self.ids, [(self.root, {"voice": self.b}, "", "")])
            with self.assertRaisesRegex(ValueError, "distinct"):
                voice_pack.google_pack(self.root, self.ids, [(self.root, model, "", "")])
            self.lines[0]["text"] += "!"
            with self.assertRaisesRegex(ValueError, "changed audio"):
                voice_pack.google_pack(self.root, self.ids, [])

    def test_scene_highlights_must_belong_to_the_recording(self):
        google.record(self.request, self.a, self.lines, self.root, complete=True)
        reference = self.root / "reference"
        reference.mkdir()
        for key in self.ids:
            (reference / (key + ".mp3")).write_bytes(b"different speaker")
        key = self.ids[0]
        digest = (self.root / (key + ".sha256")).read_text()
        existing = [(reference, {"timings": {key: [25, 450]}}, "audio", "")]
        cues = self.root / "cues.json"
        with mock.patch.object(voice_pack, "phrases", return_value=self.lines):
            cues.write_text(json.dumps({key: {"digest": digest, "ms": [50, 500]}}))
            pack = voice_pack.google_pack(self.root, self.ids, existing)
            self.assertEqual(pack["timings"], {key: [50, 500]})
            for stale in [{}, {key: {"digest": "old", "ms": [50, 500]}},
                          {key: {"digest": digest, "ms": [50]}},
                          {key: {"digest": digest, "ms": [500, 50]}}]:
                cues.write_text(json.dumps(stale))
                with self.assertRaisesRegex(ValueError, "scene cues"):
                    voice_pack.google_pack(self.root, self.ids, existing)

    def test_archive_contains_only_current_course_manifest_and_audio(self):
        google.record(self.request, self.a, self.lines, self.root, complete=True)
        (self.root / "settings.json").write_text("{}")
        (self.root / "00000000.mp3").write_bytes(b"unrelated")
        result = self.root / "test.zip"
        google.archive(result, {self.a: self.root})
        with zipfile.ZipFile(result) as z:
            self.assertEqual(set(z.namelist()),
                             {self.a + "/manifest.json", *(self.a + "/" + k + ".mp3" for k in self.ids)})
            self.assertIsNone(z.testzip())
