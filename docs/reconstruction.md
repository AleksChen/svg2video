# From reference media to an animated scene

This experimental workflow reconstructs flat artwork as editable vector paths. A person or a coding agent supplies object selections and choreography. All processing runs locally. Use trusted files and keep source footage under the ignored projects/ directory.

## 1. Analyze

Complete the [renderer setup](../README.md#quick-start), then add the Python 3.12 tools.

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m pipeline.analyze input.mp4 projects/shot
```

An image such as input.png also works. Each decoded frame gets a row in frames.jsonl with its zero-based index, decoder timestamp in seconds and normalized mean absolute change from the previous thumbnail. The first frame and changes of at least 0.24 are saved as PNGs and listed in analysis.json. Lower --threshold for subtler cuts. Flashes can create false cuts. Slow transitions may be missed.

Use a clear pose for each character or prop. For another frame, extract it by index.

```sh
ffmpeg -i input.mp4 -vf "select=eq(n\,42)" -frames:v 1 projects/shot/pose.png
```

## 2. Select and trace

Create projects/shot/selection.json. Replace the example box with coordinates from your image in pixels, ordered left, top, width, height.

```json
{
  "image": "frame-000000.png",
  "objects": [
    {"id": "subject", "box": [50, 45, 80, 70]}
  ]
}
```

Give each subject a unique ID. Add further objects in back-to-front order. A box initializes GrabCut. For precise boundaries replace the box with `"mask": "subject.png"` using a full-size mask with white foreground and black background. Use disjoint masks for independently moving body parts. An empty list traces the whole scene. Use opaque 8-bit RGB artwork for background reconstruction.

```sh
.venv/bin/python -m pipeline.extract projects/shot/selection.json projects/shot/assets
```

Inspect the transparent PNG crops and the inpainted background before animating. Hidden pixels are estimated from nearby colors. Repair complex scenery manually or substitute a clean background. VTracer writes spline paths for each layer. layers.json records their original top-left offsets. Extraction and analysis require new output directories to protect edits.

## 3. Animate, preview and export

```sh
cp examples/bounce.js projects/shot/motion.js
.venv/bin/python -m pipeline.compose projects/shot/assets projects/shot/motion.js projects/shot/scene.svg --duration 2
npm run render -- projects/shot/scene.svg projects/shot/movie.mp4 --fps 30
```

Open scene.svg directly in a browser for a looping 30 fps preview. The MP4 renderer takes over the same pose function and advances at the requested frame rate. Each frame is computed from the start of the timeline. Write synchronous JavaScript with time in seconds, progress in [0,1), duration, frame, fps and layer(id). Set every animated property on each call. Use local coordinates relative to the asset's original position.

For “slide right, turn slightly, and settle” use the following motion.js body.

```js
const ease = progress * progress * (3 - 2 * progress);
const tilt = 8 * Math.sin(Math.PI * progress);
layer('subject').setAttribute('transform',
  'translate(' + 120 * ease + ' 0) rotate(' + tilt + ')');
```

Recompile after changing motion or assets. Keep the generated scene separate from your hand-edited assets. Only use trusted scripts. The compiler expects the simple path groups emitted by this pipeline.

## Module boundaries and evaluation

| Stage | Current implementation | Acceptance check |
| --- | --- | --- |
| Decode and analyze | analyze.py | Check decoded frame count and inspect candidate cuts |
| Select and separate | extract.py, GrabCut or explicit masks | Inspect edges and missing features against the source |
| Reconstruct | VTracer and OpenCV inpainting | Examine silhouettes, holes and exposed background |
| Direct | Human or coding agent writes motion.js | Review timing, pivots, overlaps and intended actions |
| Compile and play | compose.py and player.js | Inspect the same scene in a browser and at chosen frames |
| Deliver | render.js, Chromium, FFmpeg | Check decoded poses, dimensions, duration and repeatability |

Run `.venv/bin/python -m unittest pipeline.test_pipeline` from the repository root. The test segments a synthetic image, traces layers, animates a jump, renders MP4, decodes all 12 frames and checks the subject's position.

## Next modules

1. Add a detector that proposes named boxes or masks using the same selection format. Measure mask overlap on reviewed fixtures before automatic acceptance.
2. Track IDs within shots, reset at cuts, and retain alternate poses under each character. Evaluate identity switches and flag occlusion for review.
3. Introduce explicit joints, pivot points and expression variants. Prefer a new pose when a rotation reveals unseen geometry.
4. Compile a natural-language brief into a reviewable shot list and time cues. Validate IDs, time ranges and visible bounds before generating motion code.

A traced layer captures one visible pose. It does not infer a rig, unseen surfaces or identity across shots. Reusing reviewed assets avoids frame-to-frame contour flicker.
