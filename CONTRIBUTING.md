# Contributing to svg2video

Start with the [setup instructions](README.md#quick-start). For a larger change, open an issue to discuss the use case and expected CLI behavior before implementation.

1. Create a focused branch from main in your fork.
2. Keep render logic independent of wall-clock time. Add a small regression fixture when fixing a rendering bug.
3. Run `npm test` and `npm run demo`. Inspect the result at the timestamps affected by your change.
4. Open a pull request with the command you used and the expected result. Include only assets you can distribute under MIT.

The tests decode video frames and check motion, repeatability, audio timing and failure handling. CI also compares two complete demo renders on Node.js 22 and 24. Keep generated files in `out/`.

By submitting a contribution, you agree to license it under the [MIT License](LICENSE). Follow our [Code of Conduct](CODE_OF_CONDUCT.md) and use the [security reporting process](SECURITY.md) for vulnerabilities.
