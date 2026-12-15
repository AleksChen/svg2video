import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'svg2video-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return name => join(dir, name);
}

function render(...args) {
  execFileSync(process.execPath, ['render.js', ...args], { stdio: 'pipe' });
}

test('SMIL and CSS advance together and repeat with padded audio', t => {
  const file = fixture(t);
  const input = file('motion.svg');
  const output = file('motion.mp4');
  writeFileSync(input, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 64" data-duration="1">
    <style>@keyframes slide {to {transform:translateX(96px)}} #css {animation:slide 1s linear forwards}</style>
    <rect width="16" height="32" fill="white">
      <animate attributeName="x" from="0" to="96" dur="1s" fill="freeze"/>
    </rect>
    <rect id="css" y="32" width="16" height="32" fill="white"/>
  </svg>`);
  execFileSync('ffmpeg', ['-v','error','-f','lavfi','-i','sine=duration=0.2',file('tone.wav')]);
  function pixels() {
    render(input, output, '--fps', '12', '--audio', file('tone.wav'));
    return execFileSync('ffmpeg',['-v','error','-i',output,'-f','rawvideo','-pix_fmt','gray','-']);
  }
  const first = pixels();
  assert.ok(first.equals(pixels()), 'decoded pixels differ across renders');
  assert.equal(first.length, 128*64*12);
  for (let i = 0; i < 12; i++) {
    for (const row of [16,48]) {
      const offset = (i*64+row)*128;
      assert.ok(first[offset+i*8+8] > 220, 'frame '+i+' row '+row);
      assert.ok(first[offset+i*8+20] < 25);
    }
  }
});

test('failed scene keeps previous output', t => {
  const file = fixture(t);
  writeFileSync(file('bad.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><script>window.renderFrame=()=>{throw Error("broken scene")}</script></svg>');
  writeFileSync(file('old.mp4'), 'original');
  assert.throws(() => render(file('bad.svg'), file('old.mp4')), /broken scene/);
  assert.equal(readFileSync(file('old.mp4'),'utf8'), 'original');
});
