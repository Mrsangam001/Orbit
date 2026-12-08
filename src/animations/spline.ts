const stops = [-3, -2, -1, 0, 1, 2];
const positions = [
  [-.09, .71, .50, -3.3], [.075, .678, .68, -2.3], [.262, .628, .76, -1.18],
  [.50, .487, 1, 0], [.826, .266, 1.15, 1.25], [1.30, -.15, 1.54, 2.25],
];
const channels = [0, 1, 2, 3].map(channel => positions.map(row => row[channel]));

export const bound = (value: number, lower: number, upper: number) => Math.min(upper, Math.max(lower, value));
export const wrap = (value: number, count: number) => ((value % count) + count) % count;
export const railOffset = (index: number, position: number, count: number) =>
  wrap(index - position + 3.65, count) - 3.65;
export const nearestSlot = (index: number, position: number, count: number) =>
  index + Math.round((position - index) / count) * count;

function slope(values: number[], index: number) {
  const previous = values[index] - values[index - 1];
  const next = values[index + 1] - values[index];
  if (!index) return next;
  if (index === values.length - 1) return previous;
  return previous * next <= 0 ? 0 : 2 * previous * next / (previous + next);
}

function hermite(values: number[], index: number, t: number) {
  const t2 = t * t;
  const t3 = t2 * t;
  return (2*t3-3*t2+1)*values[index] + (t3-2*t2+t)*slope(values,index)
    + (-2*t3+3*t2)*values[index+1] + (t3-t2)*slope(values,index+1);
}

function interpolate(values: number[], relative: number) {
  if (relative < -3) return values[0] + (relative + 3) * slope(values, 0);
  if (relative > 2) return values[5] + (relative - 2) * slope(values, 5);
  const index = Math.min(4, Math.floor(relative - stops[0]));
  return hermite(values, index, relative - stops[index]);
}
const desktopMix = (aspect: number) => bound((aspect - .56) / .98, 0, 1);

export function railX(relative: number, aspect: number) {
  const narrow = .5 + relative * .71;
  return narrow + (interpolate(channels[0], relative) - narrow) * desktopMix(aspect);
}

export function railIndex(x: number, aspect: number, min: number, max: number) {
  if (x <= railX(min, aspect)) return min;
  if (x >= railX(max, aspect)) return max;
  let lower = min;
  let upper = max;
  for (let i = 0; i < 18; i++) {
    const middle = (lower + upper) / 2;
    if (railX(middle, aspect) < x) lower = middle;
    else upper = middle;
  }
  return (lower + upper) / 2;
}

export const discDiameter = (aspect: number) => Math.min(.67, aspect * .80, Math.max(.49, aspect * .35));

export function sampleRail(relative: number, aspect: number) {
  const d = bound(relative, -4, 3);
  const y = interpolate(channels[1], d);
  const scale = interpolate(channels[2], d);
  const z = interpolate(channels[3], d);
  const wide = desktopMix(aspect);
  const phoneY = .51 - d * .16;
  const edge = Math.max(-3.15 - d, d - 1.95, 0);
  return {
    x: railX(d, aspect),
    y: phoneY + (y - phoneY) * wide,
    scale: scale * wide + (1 + (scale - 1) * .63) * (1-wide),
    z: z * (.64 + .36 * wide),
    opacity: bound(1 - edge * 2.6, 0, 1),
  };
}
