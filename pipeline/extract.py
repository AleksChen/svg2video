"""Split a selected frame into masked foreground layers and a clean plate."""
import argparse
import json
import re
from pathlib import Path

import cv2
import numpy as np
import vtracer


def trace(image, directory, name):
    png = directory / (name + '.png')
    if not cv2.imwrite(str(png), image):
        raise IOError(png)
    vtracer.convert_image_to_svg_py(
        str(png), str(png.with_suffix('.svg')), colormode='color',
        hierarchical='stacked', mode='spline', filter_speckle=2,
        color_precision=6, layer_difference=12, path_precision=2)


def segment(image, item, folder):
    height, width = image.shape[:2]
    if 'mask' in item:
        mask = cv2.imread(str(folder / item['mask']), cv2.IMREAD_GRAYSCALE)
        if mask is None or mask.shape != (height, width):
            raise ValueError("Mask must match the source dimensions")
        return mask > 127
    x, y, w, h = item['box']
    if min(x, y) < 0 or min(w, h) <= 0 or x+w > width or y+h > height or w*h == width*height:
        raise ValueError("Expected a box inside the image with some background outside")
    labels = np.zeros((height, width), np.uint8)
    cv2.setRNGSeed(0)
    cv2.grabCut(image, labels, (x, y, w, h), None, None, 4, cv2.GC_INIT_WITH_RECT)
    return (labels == cv2.GC_FGD) | (labels == cv2.GC_PR_FGD)


def extract(plan, output):
    config = json.loads(plan.read_text())
    image = cv2.imread(str(plan.parent / config['image']), cv2.IMREAD_UNCHANGED)
    if image is None or image.dtype != np.uint8:
        raise ValueError("Use an 8-bit source image")
    if image.ndim == 2:
        image = cv2.cvtColor(image, cv2.COLOR_GRAY2BGR)
    height, width = image.shape[:2]
    rgb = np.ascontiguousarray(image[:, :, :3])
    union = np.zeros((height, width), np.uint8)
    layers = {'background': [0, 0]}
    output.mkdir(parents=True, exist_ok=False)
    for item in config.get('objects', []):
        name = item['id']
        if not re.fullmatch('[A-Za-z][A-Za-z0-9_-]*', name) or name in layers:
            raise ValueError(f'Invalid or duplicate layer ID: {name}')
        mask = segment(rgb, item, plan.parent)
        if not mask.any():
            raise ValueError(f'Empty selection for {name}. Supply a mask.')
        union[mask] = 255
        x, y, w, h = cv2.boundingRect(mask.astype(np.uint8))
        crop = cv2.cvtColor(image, cv2.COLOR_BGR2BGRA)[y:y+h, x:x+w].copy()
        crop[~mask[y:y+h, x:x+w]] = 0
        trace(crop, output, name)
        layers[name] = [x, y]
    background = image
    if union.any():
        expanded = cv2.dilate(union, np.ones((5, 5), np.uint8))
        background = cv2.inpaint(rgb, expanded, 3, cv2.INPAINT_TELEA)
    trace(background, output, 'background')
    (output / 'layers.json').write_text(json.dumps(
        dict(width=width, height=height, layers=layers), indent=2))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('plan', type=Path)
    parser.add_argument('output', type=Path)
    extract(**vars(parser.parse_args()))
