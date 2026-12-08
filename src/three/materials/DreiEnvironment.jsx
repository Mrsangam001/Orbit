import { Environment, Lightformer } from '@react-three/drei';

export function StudioEnvironment() {
  return <Environment frames={1} resolution={64} environmentIntensity={.55}>
    <Lightformer form="rect" intensity={1.4} position={[0,4,3]} scale={[6,3,1]} rotation={[Math.PI/2,0,0]} />
    <Lightformer form="rect" intensity={.75} color="#d1e1ff" position={[-4,1,0]} scale={[4,2,1]} rotation={[0,Math.PI/2,0]} />
  </Environment>;
}
