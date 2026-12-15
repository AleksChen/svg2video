"""Scan decoded frames once and retain candidate shot starts for review."""
import argparse
import json
from pathlib import Path

import cv2
import numpy as np


def scan(source, project, threshold=0.24):
    if not 0 < threshold <= 1:
        raise ValueError("Threshold must be in (0, 1]")
    still = cv2.imread(str(source), cv2.IMREAD_UNCHANGED)
    video = None if still is not None else cv2.VideoCapture(str(source))
    if video is not None and not video.isOpened():
        raise ValueError("Cannot decode input")
    project.mkdir(parents=True, exist_ok=False)
    shots = []
    previous = None
    index = 0
    try:
        with (project / 'frames.jsonl').open('w') as log:
            while True:
                frame = video.read()[1] if video is not None else still
                if frame is None:
                    break
                height, width = frame.shape[:2]
                thumb = cv2.resize(frame, (160, 90), interpolation=cv2.INTER_AREA)
                delta = 0 if previous is None else float(np.mean(cv2.absdiff(thumb, previous))) / 255
                timestamp = video.get(cv2.CAP_PROP_POS_MSEC) / 1000 if video else 0
                row = dict(frame=index, time=round(timestamp, 6), change=round(delta, 5))
                log.write(json.dumps(row) + '\n')
                if index == 0 or delta >= threshold:
                    name = f'frame-{index:06}.png'
                    if not cv2.imwrite(str(project / name), frame):
                        raise IOError(name)
                    shots.append(dict(**row, image=name))
                previous = thumb
                index += 1
                if video is None:
                    break
        if not index:
            raise ValueError("No frames decoded")
        report = dict(width=width, height=height, frames=index, shots=shots)
        (project / 'analysis.json').write_text(json.dumps(report, indent=2))
        print(f'{index} frames, {len(shots)} candidate shots in {project}')
    finally:
        if video is not None:
            video.release()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('project', type=Path)
    parser.add_argument('--threshold', type=float, default=0.24)
    scan(**vars(parser.parse_args()))
