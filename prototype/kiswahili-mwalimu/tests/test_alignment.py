"""Word highlights must resume at speech without combining two words."""
import sys
from pathlib import Path
from unittest import TestCase, skipUnless

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
try:
    from align_chirp import word_starts, np
except ModuleNotFoundError as exc:
    if exc.name not in ('numpy', 'scipy'):
        raise
    np = None


@skipUnless(np is not None, 'Install NumPy and SciPy for local read-along alignment')
class Boundaries(TestCase):
    def test_two_predictions_in_one_pause(self):
        # Niko nyumbani. Na wewe? One reader pauses longer before "Na".
        level = np.full(317, -48)
        level[44:136] = -12
        level[253:302] = -14
        candidates = [[43, 70, 232, 246], [44, 72, 251, 265],
                      [43, 71, 231, 245], [44, 72, 236, 250]]
        self.assertEqual(word_starts(candidates, level, 'b59021e3').tolist(), [44, 72, 253, 265])
        with self.assertRaisesRegex(ValueError, 'ambiguous boundaries'):
            word_starts([candidates[0], candidates[2]], level, 'unresolved')

    def test_median_when_readers_agree(self):
        level = np.full(128, -15)
        level[:12] = -45
        self.assertEqual(word_starts([[9, 43], [11, 47]], level, 'ok').tolist(), [12, 45])
