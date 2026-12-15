<div align="center">

# svg2video

**Turn animated SVGs into MP4. Trace video frames back into vector paths.**

[![CI](https://github.com/AleksChen/svg2video/actions/workflows/ci.yml/badge.svg)](https://github.com/AleksChen/svg2video/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-31786b)](package.json)

[Film gallery](#film-gallery) · [Quick start](#quick-start) · [CLI options](#render-a-scene) · [Reconstruction guide](docs/reconstruction.md)

</div>

## Film gallery

### Night Watch &nbsp; · &nbsp; Source vs. reconstruction

<div align="center">

<table>
<tr><th width="50%">Original MP4</th><th width="50%">svg2video reconstruction</th></tr>
<tr><td colspan="2"><a href="https://github.com/AleksChen/svg2video/releases/download/night-watch-demo/comparison.mp4"><img src="examples/night-watch/comparison.gif" width="960" alt="Synchronized views of a lion blinking in moonlight. The original is on the left and the traced animation is on the right."></a></td></tr>
</table>

[Download comparison](https://github.com/AleksChen/svg2video/releases/download/night-watch-demo/comparison.mp4) · [Original MP4](https://github.com/AleksChen/svg2video/releases/download/night-watch-demo/night-watch.mp4) · [Rebuilt MP4](https://github.com/AleksChen/svg2video/releases/download/night-watch-demo/traced.mp4) · [Tracing script](examples/night-watch/compare.py)

</div>

Watch the blink at **1.4 seconds**. Both sides show the same moment. The traced version simplifies the whiskers, tiny lights and sky gradient.

The [original artwork](examples/night-watch/source.svg) was created for this project. The comparison script decodes all 60 frames of the 960 × 540 MP4, resizes each to 640 × 360, traces the pixels with VTracer and renders the new paths at 15 fps. Each frame has its own paths, so fine contours can flicker.

<details>
<summary><strong>Reproduce the comparison</strong></summary>

After the [Node.js setup](#quick-start), install the Python 3.12 tools from the repository root.

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m examples.night-watch.compare
```

Open `out/comparison.mp4` to inspect the two renders side by side. The script also regenerates the gallery GIF. For editable foreground objects and a clean background, follow the [layer reconstruction guide](docs/reconstruction.md).

</details>

### Sunrail &nbsp; · &nbsp; Animated SVG with an original score

<p align="center">
  <a href="https://github.com/AleksChen/svg2video/releases/download/sunrail-demo/sunrail.mp4"><img src="examples/sunrail/preview.gif" width="760" alt="A cat pilot flies through a mountain pass and loops under the stars"></a>
</p>

<div align="center">

[Download 1080p with sound](https://github.com/AleksChen/svg2video/releases/download/sunrail-demo/sunrail.mp4) · [Animation source](examples/sunrail/flight.svg) · [Music source](examples/sunrail/score.js)

</div>

A single SVG controls four layers of mountains, a fluttering scarf and a flight through a light gate. The plane crosses the gate on frame 240, eight seconds into the 120 BPM score.

## Quick start

Install **Node.js 22+** and **FFmpeg** with libx264, AAC and ffprobe on your PATH.

```sh
git clone https://github.com/AleksChen/svg2video.git
cd svg2video
npm ci
npx playwright install chromium --only-shell
npm run showcase
```

Open `out/sunrail.mp4` for the 16-second film. You can also open the [SVG file](examples/sunrail/flight.svg) locally in a browser for a silent preview. To use another Chromium executable, set `SVG2VIDEO_CHROME`. The renderer falls back to installed Google Chrome if Playwright's browser is missing.

<details>
<summary><strong>Orbit · Try a six-second render</strong></summary>

![A rocket circling a striped planet](examples/orbit.gif)

Run `npm run demo` to render [Orbit](examples/orbit.svg) to `out/orbit.mp4`.

</details>

## Render a scene

```sh
npm run render -- examples/orbit.svg out/hd.mp4 --width 1920 --height 1080 --fps 30
```

| Option | Behavior |
| --- | --- |
| --duration | Seconds. Defaults to the SVG root's data-duration, then 5. |
| --fps | Integer from 1 to 120. Defaults to 30. |
| --width, --height | Positive even pixel dimensions. Defaults to the viewBox or SVG size. |
| --audio | First audio track of a local file. Short tracks receive silence and long tracks are trimmed. |
| --background | CSS color for transparent areas. Defaults to black. |

The renderer verifies dimensions, frame count and duration before replacing an existing output. Only render [trusted SVG files](SECURITY.md). Embed external images and fonts.

## Write a frame function

Save this as `dot.svg` and run `npm run render -- dot.svg out/dot.mp4`.

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" data-duration="3">
  <circle id="dot" cx="40" cy="180" r="30" fill="orange"/>
  <script><![CDATA[
    window.renderFrame = ({time}) => {
      document.getElementById('dot').setAttribute('cx', 40 + 180*time);
    };
  ]]></script>
</svg>
```

For each zero-based frame, the renderer seeks SMIL and CSS animations to `time = frame / fps`, then awaits the optional `window.renderFrame({frame, fps, time})`. Total frames equal `round(duration * fps)`. Static images stay still unless you supply motion.

Compute poses from absolute time and use seeded randomness. Pin the browser, system fonts and FFmpeg for repeatable output. Run `npm test` to check local rendering.

## Community

[Contributing](CONTRIBUTING.md) · [Report a bug](https://github.com/AleksChen/svg2video/issues/new/choose) · [Security](SECURITY.md) · [Code of conduct](CODE_OF_CONDUCT.md)

## License

[MIT](LICENSE). Third-party tools and user-supplied assets retain their own licenses.
