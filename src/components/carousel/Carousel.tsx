import { memo, useCallback, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Canvas } from '@react-three/fiber';
import { Euler, Matrix4, Quaternion } from 'three';
import type { Track } from '../../data/tracks';
import { useCarouselInput } from '../../hooks/useCarouselInput';
import { discDiameter, railOffset, sampleRail } from '../../animations/spline';
import { faceDisc } from '../../animations/facing';
import { discMotion, launchPose, launchProgress } from '../../animations/discMotion';
import { advance, openingDuration, type Motion, type SelectFilm } from '../../animations/swipe';
import { Scene } from './Scene';
import { hasWebGL, WebGLBoundary } from '../../three/WebGLBoundary';
import { sampleDvdOutline } from '../../three/geometry/dvdOutline';

const cameraSettings = { fov:40, position:[0,0,9] as [number,number,number], near:.1, far:35 };
const glSettings = { alpha:true, antialias:true, powerPreference:'high-performance' as const };

function drawFlatOutline() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 640;
  const ink = canvas.getContext('2d');
  if (!ink) return '';
  ink.translate(320, 320);
  ink.scale(640 / 1.16, -640 / 1.16);
  ink.fillStyle = '#100e0e';
  for (const stroke of sampleDvdOutline(96)) {
    ink.beginPath();
    for (const { outside, x, y } of stroke) ink.lineTo(outside * x, outside * y);
    for (let index = stroke.length - 1; index >= 0; index--) {
      const { inside, x, y } = stroke[index];
      ink.lineTo(inside * x, inside * y);
    }
    ink.closePath();
    ink.fill();
  }
  return `url("${canvas.toDataURL()}")`;
}

function FlatShelf({ motion, tracks }: { motion: Motion; tracks:Track[] }) {
  const shelf = useRef<HTMLDivElement>(null);
  const discs = useRef<(HTMLDivElement | null)[]>([]);
  const profiles = useMemo(() => tracks.map(discMotion), [tracks]);
  useLayoutEffect(() => {
    const node = shelf.current;
    if (!node) return;
    node.style.setProperty('--dvd-outline', drawFlatOutline());
    const facing = new Quaternion();
    const swing = new Quaternion();
    const angles = new Euler();
    const rotation = new Matrix4();
    let frame = 0;
    function wake() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function draw() {
      frame = 0;
      if (!node?.clientHeight) return;
      const now = performance.now();
      advance(motion, now / 1000);
      const progress = launchProgress(motion.launch,now);
      const aspect = node.clientWidth / node.clientHeight;
      node.style.setProperty('--disc-diameter', node.clientHeight * discDiameter(aspect) + 'px');
      node.style.setProperty('--disc-perspective', node.clientHeight / (2 * Math.tan(Math.PI / 9)) + 'px');
      discs.current.forEach((disc, i) => {
        if (!disc) return;
        const relative = railOffset(i, motion.position, tracks.length);
        const position = sampleRail(relative, aspect);
        const takeoff = motion.launch?.index === i ? launchPose(progress,profiles[i]) : undefined;
        const x = takeoff ? position.x + (.49-position.x) * takeoff.travel + takeoff.x
          : position.x + Math.sign(relative) * progress * .10;
        const y = takeoff ? position.y + (.47-position.y) * takeoff.travel - takeoff.y : position.y + progress * .055;
        disc.style.left = x * 100 + '%';
        disc.style.top = y * 100 + '%';
        disc.style.setProperty('--size', String(position.scale * (takeoff?.scale ?? 1)));
        faceDisc(relative, facing);
        facing.set(-facing.x, facing.y, -facing.z, facing.w);
        if (takeoff) facing.multiply(swing.setFromEuler(angles.set(-takeoff.pitch,takeoff.yaw,-takeoff.roll)));
        disc.style.setProperty('--disc-facing', 'matrix3d(' + rotation.makeRotationFromQuaternion(facing).elements.join(',') + ')');
        disc.style.opacity = String(position.opacity);
        disc.style.zIndex = takeoff ? '1000' : String(Math.round(relative * 100) + 400);
        disc.hidden = position.opacity <= .01;
        disc.toggleAttribute('data-outlined', motion.hovered === i && !motion.launch);
      });
      if (motion.phase === 'snap' || (motion.launch && progress < 1)) wake();
    }
    motion.start = openingDuration;
    motion.wake = wake;
    const resize = new ResizeObserver(wake);
    resize.observe(node);
    draw();
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      if (motion.wake === wake) motion.wake = () => {};
    };
  }, [motion,profiles,tracks.length]);
  return <div ref={shelf} className="flat-shelf" aria-hidden="true">{tracks.map((track, i) =>
    <div ref={node => { discs.current[i] = node; }} key={track.id} className="flat-disc" data-fallback-disc={i}
      data-disc-layout={track.disc?.layout}
      style={{ '--disc-color': track.color, '--disc-ink': track.ink, '--disc-accent': track.disc?.accent } as CSSProperties}>
      <div className="flat-disc-face">
        <img src={track.artwork} alt="" loading="lazy" decoding="async" draggable={false} />
        <span>{track.disc?.title || track.title}</span>
      </div>
    </div>
  )}</div>;
}
export const Carousel = memo(function Carousel({ motion, tracks, selected, reduced, dark, select, activate }: {
  motion: Motion; tracks:Track[]; selected: number; reduced: boolean; dark: boolean; select: SelectFilm; activate: (index?:number) => void;
}) {
  const [capable] = useState(hasWebGL);
  const [failed,setFailed] = useState(false);
  const [ready,setReady] = useState(false);
  const dpr = useMemo(() => window.innerWidth<800?[1,1.3] as [number,number]:[1,1.55] as [number,number],[]);
  const markReady = useCallback(() => setReady(true),[]);
  const useWebGL = capable && !failed && !reduced;
  const input = useCarouselInput(motion, selected, tracks.length, select, activate);
  useLayoutEffect(() => {
    const node = input.stage.current;
    if (!node) return;
    node.dataset.phase = motion.phase;
    motion.onPhaseChange = phase => { node.dataset.phase = phase; };
    return () => { motion.onPhaseChange = undefined; };
  }, [input.stage, motion]);
  return <div className="stage" ref={input.stage} role="group" tabIndex={0} aria-label="DVD carousel. Use arrow keys to browse and Enter to open the player."
    data-renderer={useWebGL ? (ready ? 'webgl' : 'loading') : 'flat'}
    onKeyDown={input.key} onPointerDown={input.down} onPointerMove={input.move}
    onPointerUp={event => input.release(event)} onPointerCancel={event => input.release(event,true)}
    onLostPointerCapture={event => input.release(event,true)} onPointerLeave={input.leave}>
    {!useWebGL && <FlatShelf motion={motion} tracks={tracks} />}
    {useWebGL && <WebGLBoundary onFailure={()=>setFailed(true)}>
      <Canvas aria-hidden="true" dpr={dpr} frameloop="demand"
        camera={cameraSettings} gl={glSettings}
        onCreated={({gl})=>gl.domElement.addEventListener('webglcontextlost',()=>setFailed(true),{once:true})}>
        <Scene motion={motion} tracks={tracks} dark={dark} onReady={markReady} />
      </Canvas>
    </WebGLBoundary>}
  </div>;
});
