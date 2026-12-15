import json
import subprocess
import tempfile
import unittest
from pathlib import Path

import cv2
import numpy as np

from .analyze import scan
from .compose import compose
from .extract import extract


class ReconstructionTest(unittest.TestCase):
    def test_image_to_video_and_back(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            image = np.full((128, 192, 3), 240, dtype=np.uint8)
            cv2.circle(image, (90, 80), 20, (20, 30, 230), -1)
            cv2.imwrite(str(root / 'source.png'), image)
            scan(root / 'source.png', root / 'scan')
            plan = root / 'scan' / 'plan.json'
            plan.write_text(json.dumps({
                'image': 'frame-000000.png',
                'objects': [{'id': 'subject', 'box': [50, 45, 80, 70]}]
            }))
            assets = root / 'assets'
            extract(plan, assets)
            scene = root / 'scene.svg'
            compose(assets, Path('examples/bounce.js'), scene, 1)
            self.assertIn('<path', scene.read_text())
            video = root / 'movie.mp4'
            subprocess.run(['node', 'render.js', scene, video, '--fps', '12'], check=True)
            scan(video, root / 'rescan')
            frames = (root / 'rescan' / 'frames.jsonl').read_text().splitlines()
            self.assertEqual(len(frames), 12)
            capture = cv2.VideoCapture(str(video))
            try:
                centers = []
                for _ in frames:
                    ok, pixels = capture.read()
                    self.assertTrue(ok)
                    centers.append(np.where(pixels[:, :, 0] < 100)[0].mean())
                self.assertAlmostEqual(centers[0], 80, delta=3)
                self.assertAlmostEqual(centers[6], 56, delta=3)
            finally:
                capture.release()
