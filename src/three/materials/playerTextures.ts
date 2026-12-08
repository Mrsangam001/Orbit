import { CanvasTexture, SRGBColorSpace } from 'three';
import type { Track } from '../../data/tracks';

function canvasTexture(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d')!;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return { canvas, context, texture };
}

function cover(context: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, width: number, height: number) {
  const scale = Math.max(width / image.naturalWidth,height / image.naturalHeight);
  const photoWidth = image.naturalWidth * scale;
  const photoHeight = image.naturalHeight * scale;
  context.drawImage(image,x + (width-photoWidth)/2,y + (height-photoHeight)/2,photoWidth,photoHeight);
}

function imageTexture(track: Track, width: number, height: number, paint: (context: CanvasRenderingContext2D, image?: HTMLImageElement) => void) {
  const { context,texture } = canvasTexture(width,height);
  paint(context);
  const photo = new Image();
  photo.decoding = 'async';
  return {
    texture,
    load(onLoad: () => void) {
      photo.onload = () => {
        paint(context,photo);
        texture.needsUpdate = true;
        onLoad();
      };
      photo.src = track.artwork;
    },
    dispose() {
      photo.onload = null;
      texture.dispose();
    },
  };
}

export function createRecordTextures(track: Track) {
  const width = 768;
  const center = width/2;
  const label = 138;
  const accent = track.disc?.accent || track.ink;
  const { context: grain, texture: bumps } = canvasTexture(width,width);
  grain.fillStyle = '#777';
  grain.fillRect(0,0,width,width);
  for (let radius=146; radius<381; radius+=2.15) {
    grain.beginPath();
    grain.arc(center,center,radius,0,Math.PI*2);
    grain.strokeStyle = radius % 7 > 3 ? '#8c8c8c' : '#626262';
    grain.lineWidth = .9;
    grain.stroke();
  }
  bumps.colorSpace = '';
  const record = imageTexture(track,width,width,(ink,photo) => {
    ink.fillStyle = '#171a20';
    ink.fillRect(0,0,width,width);
    for (let radius=144; radius<379; radius+=3.4) {
      ink.beginPath();
      ink.arc(center,center,radius,0,Math.PI*2);
      ink.strokeStyle = radius % 8 < 2 ? '#30353d' : '#22262d';
      ink.lineWidth = 1.2;
      ink.stroke();
    }
    ink.save();
    ink.beginPath();
    ink.arc(center,center,label,0,Math.PI*2);
    ink.clip();
    ink.fillStyle = track.color;
    ink.fillRect(center-label,center-label,label*2,label*2);
    if (photo) cover(ink,photo,center-label,center-label,label*2,label*2);
    const tint = ink.createLinearGradient(0,center-label,0,center+label);
    tint.addColorStop(0,track.color+'45');
    tint.addColorStop(1,track.color+'ee');
    ink.fillStyle = tint;
    ink.fillRect(center-label,center-label,label*2,label*2);
    ink.textAlign = 'center';
    ink.fillStyle = track.ink;
    ink.font = '600 15px monospace';
    ink.fillText('O R B I T',center,center-70);
    ink.font = '600 22px Georgia';
    ink.fillText(track.disc?.title || track.title,center,center+84,207);
    ink.restore();
    ink.strokeStyle = accent+'bc';
    for (const radius of [label-7,label+1]) {
      ink.beginPath();
      ink.arc(center,center,radius,0,Math.PI*2);
      ink.stroke();
    }
  });
  return { ...record, bumps, dispose() { record.dispose(); bumps.dispose(); } };
}

export function createFrameTexture(track: Track) {
  return imageTexture(track,480,230,(ink,photo) => {
    ink.fillStyle = track.color;
    ink.fillRect(0,0,480,230);
    ink.save();
    ink.beginPath();
    ink.rect(12,12,456,206);
    ink.clip();
    if (photo) cover(ink,photo,12,12,456,206);
    const shade = ink.createLinearGradient(0,0,480,230);
    shade.addColorStop(0,'#02050d28');
    shade.addColorStop(.58,'#00000004');
    shade.addColorStop(1,'#05070dac');
    ink.fillStyle = shade;
    ink.fillRect(0,0,480,230);
    ink.restore();
    ink.strokeStyle = (track.disc?.accent || track.ink)+'77';
    ink.lineWidth = 1.5;
    ink.strokeRect(12,12,456,206);
  });
}
