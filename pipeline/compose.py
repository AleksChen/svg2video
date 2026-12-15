"""Compile traced layers and a JavaScript choreography into one playable SVG."""
import argparse
import json
import math
import xml.etree.ElementTree as ET
from pathlib import Path

SVG = 'http://www.w3.org/2000/svg'
ET.register_namespace('', SVG)


def compose(assets, motion, output, duration):
    if not math.isfinite(duration) or duration <= 0:
        raise ValueError('Duration must be positive')
    layout = json.loads((assets / 'layers.json').read_text())
    width, height = layout['width'], layout['height']
    root = ET.Element(f'{{{SVG}}}svg', {
        'viewBox': f'0 0 {width} {height}', 'data-duration': str(duration)})
    for name, (x, y) in layout['layers'].items():
        layer = ET.parse(assets / (name + '.svg')).getroot()
        anchor = ET.SubElement(root, 'g', transform=f'translate({x} {y})')
        group = ET.SubElement(anchor, 'g', id=name)
        group.extend(layer)
    script = ET.SubElement(root, 'script')
    runtime = Path(__file__).with_name('player.js').read_text()
    script.text = runtime.replace('/* MOTION */', motion.read_text())
    output.parent.mkdir(exist_ok=True, parents=True)
    ET.ElementTree(root).write(output, encoding='utf-8', xml_declaration=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('assets', type=Path)
    parser.add_argument('motion', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--duration', type=float, required=True)
    compose(**vars(parser.parse_args()))
