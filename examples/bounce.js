// A single smooth jump. The layer's parent preserves its original position.
const height = 24 * Math.sin(Math.PI * progress) ** 2;
layer('subject').setAttribute('transform', 'translate(0 ' + -height + ')');
