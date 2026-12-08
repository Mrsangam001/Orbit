import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { PMREMGenerator } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function StudioEnvironment() {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    const previous = scene.environment;
    const intensity = scene.environmentIntensity;
    const generator = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const lights = generator.fromScene(room, .07);
    room.dispose();
    generator.dispose();
    scene.environment = lights.texture;
    scene.environmentIntensity = .42;
    invalidate();
    return () => {
      scene.environment = previous;
      scene.environmentIntensity = intensity;
      lights.dispose();
    };
  },[gl,scene,invalidate]);
  return null;
}
