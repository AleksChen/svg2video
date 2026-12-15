(() => {
  const duration = Number(document.documentElement.dataset.duration);
  function layer(id) {
    const element = document.getElementById(id);
    if (!element) throw Error('Unknown layer ' + id);
    return element;
  }

  function pose({ time, frame, fps }) {
    const progress = time / duration;
    /* MOTION */
  }

  let preview;
  window.renderFrame = state => {
    cancelAnimationFrame(preview);
    return pose(state);
  };

  // An inline SVG opened directly in a browser loops until the renderer takes over.
  const start = performance.now();
  function play(now) {
    const frame = Math.floor(((now - start) / 1000 % duration) * 30);
    pose({ frame, time: frame / 30, fps: 30 });
    preview = requestAnimationFrame(play);
  }
  play(start);
})();
