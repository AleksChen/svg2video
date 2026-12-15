import { chromium } from 'playwright';
import { parseArgs } from 'node:util';
import { mkdir, mkdtemp, readFile, rename, rm } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { pipeline } from 'node:stream/promises';
import { once } from 'node:events';

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: Object.fromEntries(['fps', 'duration', 'width', 'height', 'audio', 'background']
    .map(name => [name, { type: 'string' }]))
});
const [input, output] = positionals;
if (positionals.length !== 2 || !/\.svg$/i.test(input) || !/\.mp4$/i.test(output)) {
  throw Error('Usage: npm run render -- input.svg output.mp4 [--duration 5 --fps 30 --width 1280 --height 720 --audio music.wav --background black]');
}
if (values.audio && resolve(values.audio) === resolve(output)) throw Error('Audio and output must differ');
const fps = Number(values.fps ?? 30);
if (!Number.isInteger(fps) || fps < 1 || fps > 120) throw Error('FPS must be an integer from 1 to 120');
const source = await readFile(input, 'utf8');
const options = { args: ['--disable-gpu'], executablePath: process.env.SVG2VIDEO_CHROME || undefined };
const browser = await chromium.launch(options).catch(error => {
  if (options.executablePath || !error.message.includes("Executable doesn't exist")) throw error;
  console.warn('Using installed Google Chrome');
  return chromium.launch({ ...options, channel: 'chrome' });
});

async function render() {
  const page = await browser.newPage({ deviceScaleFactor: 1, serviceWorkers: 'block' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    if (route.request().url() === 'https://scene.invalid/input.svg') {
      return route.fulfill({ contentType: 'image/svg+xml', body: source });
    }
    errors.push('Expected self-contained SVG, external resource: ' + route.request().url());
    return route.abort();
  });
  await page.goto('https://scene.invalid/input.svg');
  const scene = await page.evaluate(async () => {
    const root = document.documentElement;
    if (root.localName !== 'svg' || document.querySelector('parsererror')) throw Error('Invalid SVG');
    root.pauseAnimations();
    root.setCurrentTime(0);
    for (const animation of document.getAnimations()) animation.pause();
    await document.fonts.ready;
    await Promise.all(document.getAnimations().map(animation => animation.ready));
    const box = root.viewBox.baseVal;
    const width = box.width || root.width.baseVal.value;
    const height = box.height || root.height.baseVal.value;
    if (!box.width) root.setAttribute('viewBox', [0, 0, width, height].join(' '));
    return { width, height, duration: root.dataset.duration };
  });
  const duration = Number(values.duration ?? scene.duration ?? 5);
  const count = Math.round(duration * fps);
  if (!Number.isSafeInteger(count) || count < 1) throw Error('Invalid duration');
  const width = Number(values.width ?? scene.width);
  const height = Number(values.height ?? scene.height);
  if (![width, height].every(v => Number.isInteger(v) && v > 0 && v % 2 === 0)) {
    throw Error('Specify positive even --width and --height for H.264');
  }
  await page.setViewportSize({ width, height });
  await page.evaluate(({width,height,background}) => {
    const root = document.documentElement;
    root.style.width = width + 'px';
    root.style.height = height + 'px';
    if (!CSS.supports('color', background)) throw Error('Invalid background');
    root.style.backgroundColor = background;
  }, {width,height,background: values.background ?? 'black'});
  const session = await page.context().newCDPSession(page);
  async function* frames() {
    for (let frame = 0; frame < count; frame++) {
      await page.evaluate(async ({ frame, fps }) => {
        const time = frame / fps;
        document.documentElement.setCurrentTime(time);
        for (const animation of document.getAnimations()) animation.currentTime = time * 1000;
        await window.renderFrame?.({ frame, fps, time });
        // Allow layout and compositing to finish before capturing this frame.
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      }, { frame, fps });
      const { data } = await session.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width, height, scale: 1 }, captureBeyondViewport: true });
      if (errors.length) throw Error(errors[0]);
      yield Buffer.from(data, 'base64');
    }
  }

  await mkdir(dirname(output), { recursive: true });
  const temp = await mkdtemp(join(dirname(output), '.svg2video-'));
  const file = join(temp, 'video.mp4');
  try {
    const args = ['-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', 'pipe:0'];
    if (values.audio) args.push('-i', values.audio, '-map', '0:v', '-map', '1:a:0',
      '-af', 'apad,atrim=duration=' + count / fps, '-c:a', 'aac', '-ar', '48000');
    args.push('-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file);
    const encoder = spawn('ffmpeg', args, { stdio: ['pipe', 'ignore', 'inherit'] });
    const done = once(encoder, 'close');
    const [stream, exit] = await Promise.allSettled([pipeline(frames(), encoder.stdin), done]);
    if (exit.status === 'rejected') throw exit.reason;
    if (stream.status === 'rejected') throw stream.reason;
    if (exit.value[0] !== 0) throw Error('FFmpeg failed');
    const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', file]));
    const [video, audio] = info.streams;
    if (video.width !== width || video.height !== height || Number(video.nb_frames) !== count ||
        Math.abs(Number(video.duration) - count / fps) > 0.001 ||
        (values.audio && (!audio || Math.abs(Number(audio.duration) - count / fps) > 0.03))) {
      throw Error('Output verification failed '+JSON.stringify(info.streams.map(s=>[s.width,s.height,s.duration,s.nb_frames])));
    }
    await rename(file, output);
    console.log(output, width + 'x' + height, count + ' frames', fps + ' fps', video.duration + 's');
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

try {
  await render();
} finally {
  await browser.close();
}
