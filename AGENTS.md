# Working on svg2video

Keep public documentation, code comments and user-facing messages in English. Run npm test after renderer changes and the Python integration test after reconstruction changes.

## Turning a creative brief into a project

1. Store user media and outputs in an ignored projects/ subdirectory. Never commit reference footage or derived assets without permission.
2. Follow docs/reconstruction.md. Review candidate frames visually. Choose clear views and assign stable descriptive IDs to visible subjects and props. Record boxes or masks in selection.json.
3. Inspect each traced layer alongside the reference. Refine selections before motion. Record missing or inferred details for review.
4. Translate the brief into timed actions. Write motion.js using absolute time, named layers and explicit start and end poses. Reuse a reviewed asset across shots.
5. Compile a playable scene, render MP4, and inspect the first frame, contact frames, direction changes and ending. Check the intended action, legibility, clipping and occlusion. Report output paths and unresolved reconstruction limits.
