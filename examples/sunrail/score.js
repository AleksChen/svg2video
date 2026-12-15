// Original 8-bar score at 120 BPM. Synthesize mono PCM without external samples.
import { mkdirSync, writeFileSync } from 'node:fs';

const rate = 48000;
const samples = new Float64Array(16 * rate);
const tau = Math.PI * 2;
const { sin, exp, min } = Math;
function mix(start, length, signal) {
  const offset = Math.round(start * rate);
  for (let i = 0; i < length * rate && offset + i < samples.length; i++) {
    samples[offset + i] += signal(i / rate);
  }
}

function note(start, key, length, volume, decay) {
  const frequency = 440 * 2 ** ((key - 69) / 12);
  mix(start, length, t => {
    const a = tau * frequency * t;
    const envelope = min(1, t * 150, (length - t) * 12) * exp(-decay * t);
    return volume * envelope * (sin(a) + .23 * sin(2*a) + .16 * sin(3*a) * exp(-6*t));
  });
}
let seed = 345;
function noise() {
  seed = seed * 16807 % 2147483647;
  return seed / 1073741824 - 1;
}
const chords = [
  [38, 57, 62, 66, 69], [33, 57, 61, 64, 71],
  [35, 59, 62, 66, 69], [31, 55, 59, 62, 69],
  [31, 59, 62, 66, 69], [33, 57, 61, 64, 71],
  [35, 59, 62, 66, 69], [33, 57, 62, 64, 69]
];
const melody = [
  [74, 78, 81, 85], [83, 81, 76, 73], [74, 78, 81, 78], [79, 81, 83, 85],
  [90, 85, 83, 81], [88, 85, 81, 76], [83, 81, 78, 74], [76, 78, 73, 69]
];
chords.forEach(([bass, ...chord], bar) => {
  const start = bar * 2;
  chord.forEach((key, j) => note(start + j*.027, key, 1.95, .066, .9));
  for (let beat = 0; beat < 4; beat++) {
    const at = start + beat * .5;
    note(at, melody[bar][beat], .74, .14, 3.1);
    note(at+.25, chord[beat]+12, .35, .055, 6);
    if (beat % 2 === 0) {
      note(at, bass, .9, .21, 1.7);
      mix(at, .28, t => .32 * sin(tau*(52*t + 2*(1-exp(-36*t)))) * exp(-16*t));
    } else {
      mix(at, .2, t => .096 * noise() * exp(-21*t));
    }
    mix(at+.25, .09, t => .047 * noise() * exp(-60*t));
  }
});
mix(6.5, 2.8, t => .18 * noise() * exp(-4*Math.abs(t-1.5)));
[78,81,86,90,93,98].forEach((key,i) => note(8+i*.065,key,1.5,.097,3));

const wav = Buffer.alloc(44 + samples.length * 2);
wav.write('RIFF');
wav.writeUInt32LE(wav.length - 8, 4);
wav.write('WAVEfmt ', 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(rate, 24);
wav.writeUInt32LE(rate * 2, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write('data', 36);
wav.writeUInt32LE(samples.length * 2, 40);
for (let i = 0; i < samples.length; i++) {
  if (i >= rate*.375) samples[i] += .18 * samples[i-rate*.375];
  const fade = min(1, (samples.length-i) / (rate*.36));
  wav.writeInt16LE(Math.round(30000 * Math.tanh(samples[i]) * fade), 44+i*2);
}
mkdirSync('out', { recursive: true });
writeFileSync('out/sunrail.wav', wav);
