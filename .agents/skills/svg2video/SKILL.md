---
name: svg2video
description: Create editable animated SVG scenes and render trusted SVGs to local MP4 with svg2video. Use for motion graphics, photo memes, timed captions, SVG animation and frame-accurate exports with optional audio.
---

# Produce a local video

Use the requested aspect ratio, duration, language and assets. If only a brief is given, choose a concise timeline and an even-sized viewBox. Work in a fresh project folder and retain the source alongside the MP4.

## Check the renderer

- Run commands in the user’s working folder. Use `npx svg2video` (`npx.cmd svg2video` in Windows PowerShell). In the svg2video source checkout, use `node cli.js` instead if that entry point exists and dependencies are installed.
- Run `npx svg2video doctor`. Node.js 22+, FFmpeg with libx264 and AAC, ffprobe and Chromium or Chrome are required. If Chrome is already installed, try it first. For a missing browser use `npx svg2video install-browser` or set SVG2VIDEO_CHROME to a local executable.
- If the environment cannot execute commands, deliver the self-contained SVG and the exact render command. Identify unverified output.

## Build the scene

For an existing trusted SVG, preserve the artwork, dimensions and timing unless changes are requested. A static SVG needs animation instructions to move. Review scripts before executing them.

For a new clip, write a self-contained SVG with xmlns="http://www.w3.org/2000/svg", a viewBox and data-duration in seconds. Embed fonts and images as data URIs. For photo memes use an SVG clip path, timed captions and a short pause before the reveal. Keep captions inside the frame, clear of the subject.

Use SMIL, CSS animations or an inline script inside CDATA defining `window.renderFrame = ({frame, fps, time}) => { ... }`. Time is in seconds, frame starts at zero. Compute poses directly from time. Seed any particles. Avoid wall-clock timers and cumulative position changes.

## Render and inspect

    npx svg2video render "clip/scene.svg" "clip/preview.mp4" --fps 30
    ffprobe -v error -show_entries stream=codec_name,width,height,duration,nb_frames -of json "clip/preview.mp4"

Adapt paths to the project. Add `--audio "clip/track.wav"` for a soundtrack. Short audio receives silence and long audio is trimmed. Check the expected frame count (rounded seconds times fps). Inspect the opening, main action, captions and last frame, then correct clipping or timing errors. Return local links to the editable scene, MP4 and any separate soundtrack, with actual duration and dimensions.
