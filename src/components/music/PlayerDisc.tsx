import { memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { BackSide, DoubleSide, MathUtils, PlaneGeometry, type Group, type Mesh } from 'three';
import type { Track } from '../../data/tracks';
import { hasWebGL, WebGLBoundary } from '../../three/WebGLBoundary';
import { buildDiscGeometry } from '../../three/geometry/dvd';
import { createFrameTexture, createRecordTextures } from '../../three/materials/playerTextures';
import { discMotion } from '../../animations/discMotion';

type DiscPointer = { x: number; y: number; wake?: () => void };
const camera = { fov: 37, position: [0, 0, 4] as [number, number, number] };
const dpr: [number, number] = [1, 1.5];

type StageProps = { track: Track; previous: Track; next: Track; playing: boolean; pointer: DiscPointer };
function DiscModel({ track, previous, next, playing, pointer }: StageProps) {
  const stage = useRef<Group>(null);
  const tilt = useRef<Group>(null);
  const spindle = useRef<Group>(null);
  const panels = useRef<(Mesh | null)[]>([]);
  const orbit = useRef(1.04);
  const slowFrames = useRef(0);
  const lowerQuality = useRef(false);
  const invalidate = useThree(state => state.invalidate);
  const setDpr = useThree(state => state.setDpr);
  const parts = useMemo(() => buildDiscGeometry(128), []);
  const label = useMemo(() => createRecordTextures(track), [track]);
  const frames = useMemo(() => [track, next, previous].map(createFrameTexture), [track,next,previous]);
  const curvedPanel = useMemo(() => {
    const plane = new PlaneGeometry(.68,.34,24,1);
    const vertices = plane.attributes.position;
    for (let i=0;i<vertices.count;i++) {
      vertices.setZ(i,.46 * vertices.getX(i) ** 2);
    }
    plane.computeVertexNormals();
    return plane;
  },[]);
  const profile = useMemo(() => discMotion(track), [track]);
  const changedAt = useRef(0);

  useEffect(() => () => parts.dispose(), [parts]);
  useEffect(() => () => curvedPanel.dispose(), [curvedPanel]);
  useEffect(() => {
    frames.forEach(frame => frame.load(invalidate));
    return () => frames.forEach(frame => frame.dispose());
  }, [frames, invalidate]);
  useEffect(() => {
    label.load(invalidate);
    changedAt.current = performance.now();
    if (spindle.current) spindle.current.rotation.z = 0;
    invalidate();
    return () => label.dispose();
  }, [label, invalidate]);
  useEffect(() => {
    pointer.wake = invalidate;
    return () => { pointer.wake = undefined; };
  }, [pointer, invalidate]);
  useEffect(() => invalidate(), [playing, invalidate]);

  useFrame(({ viewport,gl }, rawDelta) => {
    if (!stage.current || !tilt.current || !spindle.current) return;
    const frame = Math.min(rawDelta, .045);
    const reveal = Math.max(0, 1 - (performance.now() - changedAt.current) / 440);
    const x = -.11 - pointer.y * .12 - profile.pitch * 1.2 * reveal ** 2;
    const y = -.15 + pointer.x * .15 + profile.turn * reveal ** 2;
    tilt.current.rotation.x = MathUtils.damp(tilt.current.rotation.x, x, 9, frame);
    tilt.current.rotation.y = MathUtils.damp(tilt.current.rotation.y, y, 9, frame);
    stage.current.scale.setScalar(Math.min(viewport.height * .96,viewport.width * .76));
    if (playing) {
      spindle.current.rotation.z = (spindle.current.rotation.z - frame * profile.spin) % (Math.PI * 2);
      orbit.current = (orbit.current + frame * (.56 + profile.spin * .26)) % (Math.PI * 2);
      if (!lowerQuality.current) {
        slowFrames.current = rawDelta > .045 ? slowFrames.current + 1 : Math.max(0,slowFrames.current - 1);
        if (slowFrames.current > 14) {
          lowerQuality.current = true;
          setDpr(Math.max(.76,gl.getPixelRatio() * .78));
        }
      }
    }
    panels.current.forEach((panel,index) => {
      if (!panel) return;
      const angle = orbit.current + index*Math.PI*2/3;
      const near = Math.cos(angle);
      panel.position.set(Math.sin(angle)*.77,.075+Math.sin(angle+.45)*.085,near*.415);
      panel.rotation.set(-.08,angle,.035*Math.sin(angle*2));
      panel.scale.setScalar(.87 + near*.12);
    });
    if (playing || reveal > 0 || Math.abs(tilt.current.rotation.x - x) > .002 || Math.abs(tilt.current.rotation.y - y) > .002) invalidate();
  });

  const geometry = parts.geometry;
  return <>
    <ambientLight intensity={.74} />
    <hemisphereLight args={['#d7e4ff','#47352d',.85]} />
    <directionalLight position={[-4,5,4]} color="#fff0d7" intensity={3.35} />
    <directionalLight position={[4,1,1]} color="#83a6d8" intensity={1.7} />
    <group ref={stage}>
      <group ref={tilt} rotation={[-.58,-.30,.10]}>
      <group ref={spindle}>
        <mesh geometry={geometry.face}>
          <meshPhysicalMaterial map={label.texture} bumpMap={label.bumps} bumpScale={.009}
            roughness={.35} metalness={.16} clearcoat={.32} clearcoatRoughness={.32} color="#eee9e3" />
        </mesh>
        <mesh geometry={geometry.reverse}><meshStandardMaterial side={BackSide} color="#b6c2ca" metalness={.45} roughness={.28} /></mesh>
        <mesh geometry={geometry.edge}><meshStandardMaterial side={DoubleSide} color="#9ba4ad" metalness={.4} roughness={.3} /></mesh>
        <mesh geometry={geometry.edgeFace}><meshStandardMaterial color="#4c535d" metalness={.46} roughness={.33} /></mesh>
        <mesh geometry={geometry.innerEdge}><meshStandardMaterial side={DoubleSide} color="#707a82" roughness={.3} /></mesh>
        <mesh geometry={geometry.hub}><meshPhysicalMaterial color="#8c9ba3" transparent opacity={.68} depthWrite={false} roughness={.30} clearcoat={.5} /></mesh>
        <mesh geometry={geometry.innerBand}><meshStandardMaterial color="#737f89" roughness={.3} /></mesh>
        <mesh geometry={geometry.hubLine}><meshStandardMaterial color="#e3e8e9" roughness={.24} /></mesh>
      </group>
      </group>
      {frames.map((panel,index) => <mesh key={index} ref={mesh => { panels.current[index] = mesh; }} geometry={curvedPanel}>
        <meshBasicMaterial map={panel.texture} side={DoubleSide} toneMapped={false} color="#d9dce5" />
      </mesh>)}
    </group>
  </>;
}

export const PlayerDisc = memo(function PlayerDisc({ track, previous, next, playing, reduced, introducing, onSettled }: {
  track: Track; previous: Track; next: Track; playing: boolean; reduced: boolean; introducing: boolean; onSettled: () => void;
}) {
  const [capable] = useState(hasWebGL);
  const [failed, setFailed] = useState(false);
  const pointer = useRef<DiscPointer>({ x: 0, y: 0 });
  const fallback = useCallback(() => setFailed(true), []);
  const webgl = capable && !failed && !reduced;
  const profile = useMemo(() => discMotion(track), [track]);
  const style = {
    '--entry-roll': `${profile.turn * 13}deg`,
    '--spin-period': `${2 * Math.PI / profile.spin}s`,
  } as CSSProperties;

  function move(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || !webgl) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointer.current.x = (event.clientX - bounds.left) / bounds.width * 2 - 1;
    pointer.current.y = 1 - (event.clientY - bounds.top) / bounds.height * 2;
    pointer.current.wake?.();
  }
  function reset() {
    pointer.current.x = pointer.current.y = 0;
    pointer.current.wake?.();
  }

  return <div className="player-visual" aria-hidden="true" data-renderer={webgl ? 'webgl' : 'flat'} data-spinning={playing && !reduced}
    style={style} onAnimationEnd={event => {
      if (introducing && event.target === event.currentTarget && event.animationName === 'player-rise') onSettled();
    }}
    onPointerMove={move} onPointerLeave={reset}>
    <span className="player-orbit-path" />
    {webgl ? <WebGLBoundary onFailure={fallback}>
      <Canvas dpr={dpr} frameloop="demand" camera={camera}
        onCreated={({gl}) => gl.domElement.addEventListener('webglcontextlost', fallback, { once:true })}>
        <DiscModel track={track} previous={previous} next={next} playing={playing} pointer={pointer.current} />
      </Canvas>
    </WebGLBoundary> : <div className="player-disc-fallback">
      <img src={track.artwork} alt="" draggable={false} />
      <span />
    </div>}
    {!webgl && <div className="player-flat-panels">
      <img src={previous.artwork} alt="" draggable={false} />
      <img src={next.artwork} alt="" draggable={false} />
    </div>}
  </div>;
});
