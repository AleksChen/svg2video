import { writeFileSync } from 'node:fs'

// Eight seconds of mono audio. Cue times are in seconds.
const rate=48000, samples=new Float64Array(8*rate)
let seed=17
const noise=()=>((seed=seed*16807%2147483647)/1073741824-1)
const {sin,exp,PI}=Math
function mix(start,length,fn){
  const first=Math.round(start*rate)
  for(let j=0;j<length*rate&&first+j<samples.length;j++)samples[first+j]+=fn(j/rate)
}
// Dance, pause for the reveal, then resume.
for(const [start,n] of [[0,8],[6.25,4]]){
  for(let i=0;i<n;i++){
    const at=start+i*.5, f=[110,146.83,164.81,220,196,164.81,220,293.66][i]
    mix(at,.38,t=>.5*sin(2*PI*(53*t+2*(1-exp(-42*t))))*exp(-10*t))
    for(const ratio of [1,1.5,2])mix(at,.38,t=>.12*(sin(2*PI*f*ratio*t)+.25*sin(4*PI*f*ratio*t))*exp(-6*t))
    mix(at+.25,.12,t=>noise()*.18*exp(-30*t))
  }
}
// Chimes, falling tone, bass impact and two chirps.
for(const at of [1,6.25])mix(at,.65,t=>.21*(sin(2*PI*880*t)+sin(2*PI*1320*t))*exp(-6*t))
mix(4,.35,t=>sin(2*PI*(1100*t-1470*t*t))*.25*exp(-7*t))
mix(4.5,.7,t=>.43*sin(2*PI*(35*t+5*(1-exp(-25*t))))*exp(-5*t))
for(const at of [5.13,5.58])mix(at,.19,t=>.07*sin(2*PI*3030*t)*sin(PI*21*t)**8)
const pcm=Buffer.alloc(samples.length*2)
samples.forEach((x,i)=>pcm.writeInt16LE(Math.round(30000*Math.tanh(x)*Math.min(1,(samples.length-i)/2000)),i*2))

// PCM WAV header for a single 16-bit channel.
const header = Buffer.alloc(44)
header.write('RIFF', 0)
header.writeUInt32LE(36 + pcm.length, 4)
header.write('WAVEfmt ', 8)
header.writeUInt32LE(16, 16)
header.writeUInt16LE(1, 20)
header.writeUInt16LE(1, 22)
header.writeUInt32LE(rate, 24)
header.writeUInt32LE(rate * 2, 28)
header.writeUInt16LE(2, 32)
header.writeUInt16LE(16, 34)
header.write('data', 36)
header.writeUInt32LE(pcm.length, 40)
writeFileSync('doge-beat.wav', Buffer.concat([header, pcm]))
