import { CanvasTexture, Color, SRGBColorSpace, ShaderMaterial } from 'three';
import type { Track } from '../../data/tracks';

function titleLines(context: CanvasRenderingContext2D, title: string) {
  const lines: string[] = [];
  for (const word of title.split(' ')) {
    const previous = lines.at(-1);
    if (previous && context.measureText(previous+' '+word).width < 460) lines[lines.length-1] += ' '+word;
    else lines.push(word);
  }
  return lines;
}

function paintDiscDesign(ink: CanvasRenderingContext2D, track: Track) {
  const disc = track.disc;
  if (!disc) return;
  ink.save();
  ink.strokeStyle = disc.accent;
  ink.fillStyle = disc.accent;
  if (disc.layout === 'letterpress') {
    ink.globalAlpha = .86;
    ink.fillRect(0, 131, 768, 82);
    ink.globalAlpha = 1;
    ink.fillStyle = track.color;
    ink.font = '600 16px monospace';
    ink.textAlign = 'center';
    ink.fillText(track.category.toUpperCase(), 384, 178, 410);
    ink.globalAlpha = .55;
    ink.fillStyle = disc.accent;
    ink.fillRect(0, 222, 768, 2);
  } else if (disc.layout === 'groove' || disc.layout === 'foil') {
    const groove = disc.layout === 'groove';
    for (let radius = 170; radius < 342; radius += groove ? 12 : 29) {
      ink.beginPath();
      ink.globalAlpha = groove ? .24 : .45;
      ink.lineWidth = groove ? 2 : 3;
      const start = radius * (groove ? .026 : .018);
      ink.arc(384, 384, radius, start, start + Math.PI * (groove ? 1.66 : .48));
      ink.stroke();
    }
  } else {
    ink.globalAlpha = .72;
    ink.lineWidth = 3;
    ink.strokeRect(136, 157, 496, 451);
    ink.globalAlpha = .44;
    ink.strokeRect(145, 166, 478, 433);
  }
  ink.restore();
}

export function createLabel(track: Track, index: number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 768;
  const ink = canvas.getContext('2d')!;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  let disposed = false;
  function paint(photo?: HTMLImageElement) {
    ink.fillStyle = track.color;
    ink.fillRect(0, 0, 768, 768);
    if (photo) {
      const radius = Math.min(photo.naturalWidth, photo.naturalHeight);
      ink.drawImage(photo, (photo.naturalWidth-radius)/2, (photo.naturalHeight-radius)/2, radius, radius, 0, 0, 768, 768);
    }
    if (track.disc) {
      ink.fillStyle = track.color + '69';
      ink.fillRect(0,0,768,768);
      paintDiscDesign(ink, track);
    }
    const gradient = ink.createLinearGradient(0, 330, 0, 710);
    gradient.addColorStop(0, track.color + '00');
    gradient.addColorStop(.55, track.color + 'cb');
    gradient.addColorStop(1, track.color);
    ink.fillStyle = gradient;
    ink.fillRect(0,330,768,438);
    const disc = track.disc;
    const title = disc?.title || track.title;
    if (disc?.layout === 'groove') ink.font = '800 72px Arial';
    else if (disc?.layout === 'foil') ink.font = 'italic 76px Georgia';
    else ink.font = index % 3 === 2 ? 'italic 78px Georgia' : '700 72px Georgia';
    ink.textAlign = 'center';
    ink.fillStyle = track.ink;
    const lines = titleLines(ink, disc?.layout === 'groove' ? title.toUpperCase() : title);
    const leading = Math.min(57, 110 / Math.max(1, lines.length - 1));
    lines.forEach((line, i) => ink.fillText(line, 384, 623 + leading*(i-lines.length+1), 465));
    ink.font = '700 12px monospace';
    ink.fillStyle = disc?.accent || track.ink;
    ink.fillText(disc ? track.category.toUpperCase() : 'O R B I T   /   M U S I C   C O L L E C T I O N', 384, 662, 420);
    const code = ('ORBIT COLLECTION  /  '+(track.artist || track.category)+'  /  ').toUpperCase();
    ink.globalAlpha = .65;
    for (let i=0; i<112; i++) {
      const angle = i * Math.PI * 2 / 112;
      ink.save();
      ink.translate(384 + 348*Math.sin(angle), 384 - 348*Math.cos(angle));
      ink.rotate(angle);
      ink.fillText(code[i % code.length], 0, 0);
      ink.restore();
    }
    ink.globalAlpha = 1;
    ink.strokeStyle = track.ink + '35';
    ink.beginPath();
    ink.arc(384,384,365,0,Math.PI*2);
    ink.stroke();
    texture.needsUpdate = true;
  }
  paint();
  const photo = new Image();
  photo.decoding = 'async';
  return {
    texture,
    load(wake: () => void) {
      if (photo.getAttribute('src')) return;
      photo.onload = () => { if (!disposed) { paint(photo); wake(); } };
      photo.src = track.artwork;
    },
    dispose() { disposed = true; photo.onload = null; texture.dispose(); },
  };
}

export function createOrbitStroke() {
  return new ShaderMaterial({
    uniforms: {
      progress: { value: 0 }, alpha: { value: 0 }, ink: { value: new Color('#100e0e') },
    },
    transparent: true, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec2 stroke; void main(){stroke=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: `varying vec2 stroke; uniform float progress; uniform float alpha;
      uniform vec3 ink;
      void main(){
        float head=1.0-smoothstep(progress-0.035,progress,stroke.x);
        float rim=abs(stroke.y*2.0-1.0);
        float feather=1.0-smoothstep(0.75,1.0,rim);
        gl_FragColor=vec4(ink,alpha*head*feather);
        #include <colorspace_fragment>
      }`,
  });
}
