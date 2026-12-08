import { StudioEnvironment } from '#orbit-lighting';
import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { BackSide, DoubleSide, Group, MathUtils, Mesh, MeshPhysicalMaterial, PerspectiveCamera, Raycaster, Vector2, Vector3 } from 'three';
import type { Track } from '../../data/tracks';
import { sampleRail, bound, discDiameter, railOffset, wrap } from '../../animations/spline';
import { faceDisc } from '../../animations/facing';
import { discMotion, launchPose, launchProgress } from '../../animations/discMotion';
import { advance, openingDuration, type Motion } from '../../animations/swipe';
import { buildDiscGeometry } from '../../three/geometry/dvd';
import { buildDvdOutlineGeometry } from '../../three/geometry/dvdOutline';
import { createLabel, createOrbitStroke } from '../../three/materials/dvdMaterials';

export const Scene = memo(function Scene({ motion, tracks, dark, onReady }: { motion: Motion; tracks:Track[]; dark: boolean; onReady: () => void }) {
  const { invalidate, size, camera, gl, setDpr } = useThree();
  const groups = useRef<(Group | null)[]>([]);
  const surfaces = useRef<(Mesh | null)[]>([]);
  const edges = useRef<(Mesh | null)[]>([]);
  const hubs = useRef<(Mesh | null)[]>([]);
  const outlines = useRef<(Mesh | null)[]>([]);
  const hovering = useRef<number[]>([]);
  const hoverVectors = useRef<Vector2[]>([]);
  const labels = useRef<({ track: Track; label: ReturnType<typeof createLabel> } | undefined)[]>([]);
  const segments = size.width < 800 ? 96 : 128;
  const parts = useMemo(() => buildDiscGeometry(segments), [segments]);
  const outlineGeometry = useMemo(() => buildDvdOutlineGeometry(segments), [segments]);
  const slots = useMemo(() => Array.from({length:Math.min(10,tracks.length)},(_,index)=>index), [tracks.length]);
  const profiles = useMemo(() => tracks.map(discMotion), [tracks]);
  const strokes = useMemo(() => slots.map(createOrbitStroke), [slots]);
  const ray = useMemo(() => new Raycaster(), []);
  const pointer = useMemo(() => new Vector2(), []);
  const projected = useMemo(() => new Vector3(), []);
  const perspective = camera as PerspectiveCamera;
  const startFrame = useRef(false);
  const openingTime = useRef(0);
  const slowFrames = useRef(0);
  const reducedQuality = useRef(false);

  useEffect(() => () => parts.dispose(), [parts]);
  useEffect(() => () => outlineGeometry.dispose(), [outlineGeometry]);
  useEffect(() => () => labels.current.forEach(entry => entry?.label.dispose()), []);
  useEffect(() => () => strokes.forEach(stroke => stroke.dispose()), [strokes]);
  useEffect(() => {
    strokes.forEach(outline => {
      outline.uniforms.ink.value.set(dark ? '#ffffff' : '#100e0e');
    });
    invalidate();
  }, [dark, strokes, invalidate]);
  useEffect(() => {
    motion.wake = invalidate;
    motion.pick = (x,y) => {
      const frame = gl.domElement.getBoundingClientRect();
      if (!frame.width || !frame.height || x < frame.left || x > frame.right || y < frame.top || y > frame.bottom) return -1;
      pointer.set((x-frame.left)/frame.width*2-1, 1-(y-frame.top)/frame.height*2);
      ray.setFromCamera(pointer, camera);
      const mesh = ray.intersectObjects([...surfaces.current, ...hubs.current, ...edges.current].filter((item): item is Mesh => !!item?.parent?.visible),false)[0]?.object;
      return mesh ? Number(mesh.userData.index) : -1;
    };
    return () => {
      motion.pick = undefined;
      if (motion.wake === invalidate) motion.wake = () => {};
    };
  }, [motion, invalidate, camera, gl, pointer, ray]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, .05);
    const now = performance.now() / 1000;
    advance(motion, now);
    if (!openingTime.current) openingTime.current = now;
    motion.start = Math.min(openingDuration, Math.max(motion.start, now-openingTime.current));
    if (motion.start >= openingDuration) gl.domElement.dataset.settled = 'true';
    const aspect = size.width / size.height;
    const field = Math.tan(MathUtils.degToRad(perspective.fov/2)) * 2;
    const launching = motion.launch;
    const progress = launchProgress(launching, now * 1000);
    let animate = motion.phase === 'snap' || motion.start < openingDuration || !!(launching && progress < 1);
    const windowStart = Math.floor(motion.position) - 4;
    for (let offset=0; offset<slots.length; offset++) {
      const absolute = windowStart + offset;
      const slot = wrap(absolute,slots.length);
      const i = wrap(absolute,tracks.length);
      const group = groups.current[slot];
      if (!group) continue;
      const relative = railOffset(i, motion.position, tracks.length);
      const pose = sampleRail(relative, aspect);
      const profile = profiles[i];
      const departure = launching?.index === i ? launchPose(progress,profile) : undefined;
      const distance = Math.abs(Math.round(railOffset(i, motion.target, tracks.length)));
      const delay = distance === 0 ? 0 : .35 + Math.min(3, distance - 1) * .065;
      const entrance = bound((motion.start-delay)/.68, 0, 1);
      const lift = (1-entrance)**4;
      group.visible = pose.opacity > .01 && entrance > 0;
      if (!group.visible) continue;
      const surface = surfaces.current[slot];
      const edge = edges.current[slot];
      const hub = hubs.current[slot];
      const material = surface?.material as MeshPhysicalMaterial | undefined;
      if (labels.current[slot]?.track !== tracks[i] && material) {
        labels.current[slot]?.label.dispose();
        const label = createLabel(tracks[i],i);
        if (!material.map) material.needsUpdate = true;
        material.map = label.texture;
        labels.current[slot] = {track:tracks[i],label};
        label.load(invalidate);
        hovering.current[slot] = 0;
        hoverVectors.current[slot]?.set(0,0);
      }
      if (surface) surface.userData.index = i;
      if (edge) edge.userData.index = i;
      if (hub) hub.userData.index = i;
      const z = pose.z - lift*.42 + (departure?.depth ?? 0);
      const height = field * (perspective.position.z-z);
      const target = (motion.hovered === i || departure) ? 1 : 0;
      hovering.current[slot] = MathUtils.damp(hovering.current[slot] ?? 0, target, 13, delta);
      const hover = hovering.current[slot];
      const x = departure ? MathUtils.lerp(pose.x,.49,departure.travel) + departure.x
        : pose.x + Math.sign(relative) * progress * .10;
      const y = departure ? MathUtils.lerp(pose.y,.47,departure.travel) - departure.y : pose.y + progress * .055;
      group.position.set((x-.5)*height*aspect + lift*.22, (.5-y)*height + lift*height*.83, z);
      group.scale.setScalar(height * discDiameter(aspect) * pose.scale * (1-lift*.24) * (1+hover*.018) * (departure?.scale ?? 1));
      faceDisc(relative, group.quaternion);
      if (lift) group.rotateY(lift*.55);
      if (departure) {
        group.rotateX(departure.pitch);
        group.rotateY(departure.yaw);
        group.rotateZ(departure.roll);
      }
      let targetX = 0;
      let targetY = 0;
      if (hover > .001 && motion.hovered === i) {
        projected.copy(group.position).project(camera);
        const radiusY = group.scale.x*.5 / ((perspective.position.z-z)*Math.tan(MathUtils.degToRad(perspective.fov/2)));
        const radiusX = radiusY/aspect;
        targetX = bound((motion.pointerX-projected.x)/Math.max(radiusX,.001),-1,1);
        targetY = bound((motion.pointerY-projected.y)/Math.max(radiusY,.001),-1,1);
      }
      const vector = hoverVectors.current[slot] ?? (hoverVectors.current[slot] = new Vector2());
      vector.x = MathUtils.damp(vector.x,targetX,14,delta);
      vector.y = MathUtils.damp(vector.y,targetY,14,delta);
      if (hover > .001) {
        group.position.x += vector.x*height*.026*hover;
        group.position.y += vector.y*height*.026*hover;
        group.position.z -= height*.007*hover;
        group.rotateX(-vector.y*profile.pitch*.36*hover);
        group.rotateY(vector.x*Math.abs(profile.turn)*.17*hover);
      }
      if (material) {
        material.opacity = pose.opacity;
        material.transparent = pose.opacity < .999;
        material.clearcoat = .09 + hover*.24 + (departure ? .25 * progress : 0);
      }
      if (edge) {
        const material = edge.material as MeshPhysicalMaterial;
        material.emissive.set('#ded6ca');
        material.emissiveIntensity = hover*.08;
      }
      const outline = outlines.current[slot];
      const opacity = hover * pose.opacity * (departure ? 1-progress : 1);
      if (outline) outline.visible = opacity > .006;
      const stroke = strokes[slot];
      const drawing = motion.hovered === i && !departure;
      if (drawing) stroke.uniforms.progress.value = hover * 1.09;
      stroke.uniforms.alpha.value = opacity;
      animate ||= Math.abs(hover-target)>.006 || Math.abs(vector.x-targetX)>.004 || Math.abs(vector.y-targetY)>.004;
    }
    if (!startFrame.current) {
      startFrame.current = true;
      onReady();
    }
    if (animate && !reducedQuality.current) {
      slowFrames.current = rawDelta > .038 ? slowFrames.current + 1 : Math.max(0, slowFrames.current - 2);
      if (slowFrames.current >= 8) {
        reducedQuality.current = true;
        setDpr(Math.max(.76, gl.getPixelRatio() * .78));
      }
    }
    if (animate) invalidate();
  });
  const g = parts.geometry;
  return <>
    <StudioEnvironment />
    <ambientLight intensity={1.65} />
    <hemisphereLight args={['#fff1d7','#798283',1.1]} />
    <directionalLight position={[4,5,6]} color="#fff4dd" intensity={2.3} />
    <directionalLight position={[-5,2,-3]} color="#c2dbff" intensity={1.1} />
    {slots.map(i => <group key={i} visible={false} ref={node => { groups.current[i] = node; }}>
      <mesh ref={node => { surfaces.current[i] = node; }} userData={{ index:i }} geometry={g.face}>
        <meshPhysicalMaterial roughness={.45} metalness={.06} clearcoat={.09} color="#ecdfd0" toneMapped={false} />
      </mesh>
      <mesh geometry={g.reverse}>
        <meshPhysicalMaterial side={BackSide} color="#b6c2ca" metalness={.58} roughness={.23} iridescence={.94} iridescenceIOR={1.6} iridescenceThicknessRange={[180,530]} />
      </mesh>
      <mesh geometry={g.edge}><meshStandardMaterial color="#acadb0" metalness={.66} roughness={.25} side={DoubleSide} /></mesh>
      <mesh geometry={g.innerEdge}><meshStandardMaterial color="#92989d" roughness={.3} side={DoubleSide} /></mesh>
      <mesh geometry={g.edgeFace} ref={node => { edges.current[i] = node; }} userData={{index:i}}><meshPhysicalMaterial color="#b8b7b2" metalness={.55} roughness={.26} /></mesh>
      <mesh geometry={g.edgeRear}><meshPhysicalMaterial color="#b8b7b2" side={BackSide} metalness={.55} roughness={.26} /></mesh>
      <mesh geometry={g.hub} ref={node => { hubs.current[i] = node; }} userData={{index:i}}><meshPhysicalMaterial color="#89949a" opacity={.62} transparent roughness={.35} clearcoat={.38} depthWrite={false} /></mesh>
      <mesh geometry={g.rearHub}><meshPhysicalMaterial color="#89949a" side={BackSide} opacity={.62} transparent roughness={.35} depthWrite={false} /></mesh>
      <mesh geometry={g.innerBand}><meshStandardMaterial color="#7a8188" roughness={.32} /></mesh>
      <mesh geometry={g.hubLine}><meshStandardMaterial color="#e1e4e4" roughness={.24} /></mesh>
      <mesh ref={node => { outlines.current[i] = node; }} geometry={outlineGeometry}
        material={strokes[i]} renderOrder={5} visible={false} />
    </group>)}
  </>;
});
