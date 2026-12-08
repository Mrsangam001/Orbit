import { bound } from './spline.ts';
import type { DiscLaunch } from './discMotion';

export const openingDuration = 1.22;
type Phase = 'idle' | 'drag' | 'snap';
export type SelectFilm = (slot: number, velocity?: number, duration?: number) => void;

export type Motion = {
  position: number;
  target: number;
  origin: number;
  tangent: number;
  phase: Phase;
  startedAt: number;
  duration: number;
  hovered: number;
  pointerX: number;
  pointerY: number;
  launch?: DiscLaunch;
  start: number;
  wake: () => void;
  onPhaseChange?: (phase: Phase) => void;
  pick?: (x: number, y: number) => number;
};

export const createMotion = (index: number): Motion => ({
  position: index, target: index, origin: index, tangent: 0, phase: 'idle',
  startedAt: 0, duration: 0, hovered: -1, pointerX: 0, pointerY: 0, start: 0, wake: () => {},
});

export const destination = (position: number, velocity: number) =>
  Math.round(position + bound(velocity * .12, -1.7, 1.7));

export function setPhase(motion: Motion, phase: Phase) {
  if (motion.phase === phase) return;
  motion.phase = phase;
  motion.onPhaseChange?.(phase);
}

export function go(motion: Motion, index: number, velocity?: number, duration?: number) {
  const distance = index - motion.position;
  motion.origin = motion.position;
  motion.target = index;
  motion.startedAt = performance.now() / 1000;
  motion.duration = duration ?? bound(.68 + .13 * Math.sqrt(Math.abs(distance)), .68, 1.15);
  motion.tangent = velocity === undefined ? 2.1 : bound(velocity * motion.duration / (distance || 1), 0, 2.2);
  if (Math.abs(distance) < .0001) {
    motion.position = index;
    setPhase(motion, 'idle');
  } else {
    setPhase(motion, 'snap');
  }
  motion.wake();
}

export function advance(motion: Motion, now: number) {
  if (motion.phase !== 'snap') return;
  const t = bound((now - motion.startedAt) / motion.duration, 0, 1);
  const easing = t * t * (3 - 2 * t) + motion.tangent * t * (1 - t) ** 2;
  motion.position = motion.origin + (motion.target - motion.origin) * easing;
  if (t === 1) setPhase(motion, 'idle');
}
