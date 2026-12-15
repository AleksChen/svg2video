"""Round-trip a four-second rendered clip through per-frame SVG tracing."""
import subprocess
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

import cv2

from pipeline.extract import trace

folder = Path(__file__).parent
out = Path('out')
source = out / 'night-watch.mp4'
rebuilt = out / 'traced.mp4'
comparison = out / 'comparison.mp4'
fps = 15


def render(svg, target):
    subprocess.run(['node', 'render.js', svg, target, '--fps', str(fps)], check=True)


def vectorize():
    video = cv2.VideoCapture(str(source))
    root = ET.Element('{http://www.w3.org/2000/svg}svg', {
                              'viewBox': '0 0 640 360', 'data-duration': '4'})
    ET.register_namespace('', 'http://www.w3.org/2000/svg')
    try:
        with tempfile.TemporaryDirectory() as temp:
            for index in range(4 * fps):
                ok, frame = video.read()
                if not ok:
                    raise ValueError(f'Missing source frame {index}')
                small = cv2.resize(frame, (640, 360), interpolation=cv2.INTER_AREA)
                trace(small, Path(temp), 'frame')
                group = ET.SubElement(root, 'g', id=f'f{index}', display='none')
                group.extend(ET.parse(Path(temp) / 'frame.svg').getroot())
    finally:
        video.release()
    ET.SubElement(root, 'script').text = """
    let active;
    window.renderFrame = ({frame}) => {
      if (active) active.setAttribute('display', 'none');
      active = document.getElementById('f' + frame);
      active.setAttribute('display', 'inline');
    };
    window.renderFrame({frame:0});
    """
    ET.ElementTree(root).write(out / 'traced.svg', encoding='utf-8')


if __name__ == '__main__':
    render(folder / 'source.svg', source)
    vectorize()
    render(out / 'traced.svg', rebuilt)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', source, '-i', rebuilt,
                    '-filter_complex', '[0:v]scale=640:360[left];[left][1:v]hstack',
                    '-crf', '16', '-an', comparison], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', comparison, '-filter_complex',
                    'scale=960:270:flags=lanczos,split[a][b];[a]palettegen[p];'
                    '[b][p]paletteuse=dither=none', '-loop', '0', folder / 'comparison.gif'],
                   check=True)
