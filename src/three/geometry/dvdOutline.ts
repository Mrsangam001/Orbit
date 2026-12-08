import { BufferGeometry, Float32BufferAttribute, MathUtils } from 'three';

const strokes = [
  { start: 3.48, end: .08, radius: .519, width: .0062, delay: .08, phase: 1.9 },
  { start: 3.15, end: -.20, radius: .541, width: .0068, delay: 0, phase: .25 },
];

// Stagger the ends and vary the spacing so the two strokes read as drawn lines.
export function sampleDvdOutline(segments: number) {
  return strokes.map(stroke => Array.from({ length: segments + 1 }, (_, index) => {
    const along = index / segments;
    const angle = MathUtils.lerp(stroke.start, stroke.end, along);
    const wobble = .0068 * Math.sin(angle * 4 + stroke.phase) +
      .0041 * Math.sin(angle * 7 - stroke.phase);
    const radius = stroke.radius + wobble + (along - .5) * .012;
    const taper = MathUtils.smoothstep(along, 0, .12) * MathUtils.smoothstep(1 - along, 0, .14);
    const halfWidth = stroke.width * (.015 + .485 * taper) * (1 + .19 * Math.sin(angle * 5 + stroke.phase));
    return {
      inside: radius - halfWidth,
      outside: radius + halfWidth,
      x: Math.cos(angle),
      y: Math.sin(angle),
      progress: along * (1 - stroke.delay) + stroke.delay,
    };
  }));
}

export function buildDvdOutlineGeometry(segments: number) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (const stroke of sampleDvdOutline(segments)) {
    const start = positions.length / 3;
    stroke.forEach(({ inside, outside, x, y, progress }, index) => {
      positions.push(inside * x, inside * y, .006, outside * x, outside * y, .006);
      uvs.push(progress, 0, progress, 1);
      if (index === segments) return;
      const point = start + index * 2;
      indices.push(point, point + 2, point + 1, point + 1, point + 2, point + 3);
    });
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
}
