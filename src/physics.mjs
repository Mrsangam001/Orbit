/** @param {number} value @param {number} min @param {number} max */
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/** @param {number} value @param {number} count */
export const wrap = (value, count) => ((value % count) + count) % count;

/** @param {number} index @param {number} current @param {number} count */
export function nearestSlot(index, current, count) {
  const base = Math.round((current - index) / count);
  return index + count * base;
}

/** @param {number} position @param {number} velocity @param {number} target @param {number} delta @param {number} [omega] */
export function springStep(position, velocity, target, delta, omega = 13) {
  const t = clamp(delta, 0, 0.04);
  const offset = position - target;
  const slope = velocity + omega * offset;
  const decay = Math.exp(-omega * t);
  return {
    position: target + (offset + slope * t) * decay,
    velocity: (velocity - omega * slope * t) * decay,
  };
}

/** @param {number} value */
function easeOutQuart(value) {
  const t = 1 - clamp(value, 0, 1);
  return 1 - t * t * t * t;
}

/** @param {number} elapsed @param {number} distance */
export function openingPose(elapsed, distance) {
  const selected = distance === 0;
  const start = selected ? 0 : 415 + Math.min(3, Math.abs(distance) - 1) * 50 + (distance < 0 ? 42 : 0);
  const duration = selected ? 810 : 600;
  const t = clamp((elapsed - start) / duration, 0, 1);
  return { visible: elapsed >= start, rest: 1 - easeOutQuart(t), progress: t };
}

export const openingDuration = 1200;

/** @param {number} distance @param {number} aspect */
export function shelfCenter(distance, aspect) {
  const wide = clamp((aspect - .72) / .75, 0, 1);
  // A rotated ellipse projected into the desktop viewport. The quadratic term
  // changes spacing along the ellipse without changing its shape.
  const angle = .170 * distance + .013 * distance * distance;
  const tangent = Math.sin(angle);
  const normal = 1 - Math.cos(angle);
  const desktopX = 1.679 * tangent + 1.298 * normal;
  const desktopY = .430 - 1.232 * tangent - 2.380 * normal;
  const mobileX = (distance > 0 ? .73 : .66) * distance;
  const mobileY = .51 - .19 * distance;
  return {
    x: mobileX + (desktopX - mobileX) * wide,
    y: mobileY + (desktopY - mobileY) * wide,
  };
}
