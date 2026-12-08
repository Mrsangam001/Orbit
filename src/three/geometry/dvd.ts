import { CylinderGeometry, RingGeometry } from 'three';

export const dimensions = { radius: .5, hole: .068, thickness: .01, hub: .117 };
export function buildDiscGeometry(segments: number) {
  const { radius, hole, thickness, hub } = dimensions;
  const ring = (inner: number, outer: number, depth: number) =>
    new RingGeometry(inner, outer, segments).translate(0, 0, depth);
  const tube = (r: number) => new CylinderGeometry(r, r, thickness, segments, 1, true).rotateX(Math.PI / 2);
  const geometry = {
    face: ring(hub, radius - .007, thickness/2), reverse: ring(hub, radius - .007, -thickness/2),
    edge: tube(radius), innerEdge: tube(hole),
    edgeFace: ring(radius-.007, radius, thickness/2 + .0003),
    edgeRear: ring(radius-.007, radius, -thickness/2 - .0003),
    hub: ring(hole, hub+.002, thickness/2),
    rearHub: ring(hole, hub+.002, -thickness/2),
    innerBand: ring(.079, .093, thickness/2 + .0008),
    hubLine: ring(.108, .111, thickness/2 + .001),
  };
  return { geometry, dispose: () => Object.values(geometry).forEach(item => item.dispose()) };
}
