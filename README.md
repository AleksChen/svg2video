# svg2video

[![CI](https://github.com/AleksChen/svg2video/actions/workflows/ci.yml/badge.svg)](https://github.com/AleksChen/svg2video/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Render animated SVGs to H.264 MP4 with a fixed frame clock. Write motion with SVG animations, CSS, or JavaScript. Chromium draws each frame and FFmpeg encodes the video with an optional AAC soundtrack.

![A rocket orbiting a striped planet](examples/orbit.gif)

[View the animation source](examples/orbit.svg) · [Contribute](CONTRIBUTING.md) · [Report a bug](https://github.com/AleksChen/svg2video/issues/new/choose)

## Quick start

Install Node.js 22 or later and FFmpeg with libx264, AAC and ffprobe on your PATH.

```sh
git clone https://github.com/AleksChen/svg2video.git
cd svg2video
npm ci
npx playwright install chromium --only-shell
npm run demo
```

Open `out/orbit.mp4` for the six-second demo. The renderer can also use installed Google Chrome or an executable specified by `SVG2VIDEO_CHROME`.

## Reconstruct an image or video

The [reconstruction guide](docs/reconstruction.md) walks through frame analysis, foreground selection, background repair, SVG tracing and JavaScript choreography. This experimental path uses Python 3.12 and takes object boxes or masks supplied by a person or coding agent. Open the generated SVG for a live preview before exporting MP4.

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

## License

[MIT](LICENSE). Third-party tools and user-supplied assets retain their own licenses.
