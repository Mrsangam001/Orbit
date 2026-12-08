import { mkdir, writeFile } from 'node:fs/promises';

const output = new URL('../public/audio/', import.meta.url);
await mkdir(output, { recursive:true });
const titles = ['glass-meridian','after-the-flood','quiet-signal','hollow-season','low-sun','house-of-tide'];
const modes = [[0,3,7,10],[0,4,7,9],[0,3,7,9],[0,5,7,10],[0,4,7,11],[0,3,8,10]];
const sampleRate = 22050;
const tau = 2*Math.PI;
const frequency = note => 440 * (2 ** ((note-69)/12));

for (const [song,name] of titles.entries()) {
  const beat = .43 + song*.031;
  const length = beat*56;
  const frames = Math.floor(length*sampleRate);
  const wave = Buffer.alloc(44+frames*2);
  wave.write('RIFF'); wave.writeUInt32LE(wave.length-8,4); wave.write('WAVEfmt ',8);
  wave.writeUInt32LE(16,16); wave.writeUInt16LE(1,20); wave.writeUInt16LE(1,22);
  wave.writeUInt32LE(sampleRate,24); wave.writeUInt32LE(sampleRate*2,28);
  wave.writeUInt16LE(2,32); wave.writeUInt16LE(16,34); wave.write('data',36); wave.writeUInt32LE(frames*2,40);
  const root = [45,42,48,40,47,43][song];
  const phrase = [0,2,1,3,2,0,3,1];
  const scale = modes[song].map(note=>frequency(root+note+24));
  const bass = [0,-3,5,-5].map(note=>frequency(root+note));
  for (let i=0;i<frames;i++) {
    const t = i/sampleRate;
    const tick = Math.floor(t/beat);
    const phase = t%beat;
    const index = phrase[(tick+song)%phrase.length];
    const note = scale[index];
    const pluck = (Math.sin(tau*note*phase)+.16*Math.sin(tau*note*2*phase)) * Math.exp(-phase*(3.6+song*.3)) * Math.min(1,phase*140);
    const echoPhase = phase+beat*.35;
    const echo = Math.sin(tau*scale[phrase[(tick+song+7)%8]]*echoPhase)*Math.exp(-echoPhase*4);
    const chord = bass[Math.floor(t/beat/8)%bass.length];
    const pad = (Math.sin(tau*chord*t)+.33*Math.sin(tau*chord*2.003*t)+.22*Math.sin(tau*chord*2.997*t)) * (.53-.47*Math.cos(tau*(t%(beat*8))/(beat*8)));
    const envelope = Math.min(1,t/.27,(length-t)/1.15);
    wave.writeInt16LE(Math.round(envelope*(.145*pluck+.065*echo+.13*pad)*32767),44+i*2);
  }
  await writeFile(new URL(name+'.wav',output),wave);
}
