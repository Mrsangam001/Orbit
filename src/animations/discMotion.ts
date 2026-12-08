import type { Track } from '../data/tracks';
import { bound } from './spline';

type MotionProfile = { lift: number; sweep: number; pitch: number; turn: number; spin: number };

export function discMotion(track: Track): MotionProfile {
  const hash = Array.from(track.id).reduce((value, letter) => (value * 31 + letter.charCodeAt(0)) >>> 0, 0);
  const direction = hash & 1 ? -1 : 1;
  const variation = (hash % 9) / 8;
  const layout = track.disc?.layout;
  return {
    lift: (layout === 'cinema' ? .105 : .07) + variation * .035,
    sweep: direction * (.018 + variation * .037),
    pitch: (layout === 'foil' ? .42 : .27) + variation * .1,
    turn: direction * ((layout === 'groove' ? .88 : .53) + variation * .22),
    spin: (layout === 'groove' ? .43 : .24) + variation * .11,
  };
}

export type DiscLaunch = { index: number; start: number };
export const discLaunchDuration = 620;

export function launchProgress(launch: DiscLaunch | undefined, now: number) {
  return launch ? bound((now - launch.start) / discLaunchDuration,0,1) : 0;
}

export function launchPose(progress: number, profile: MotionProfile) {
  const travel = progress * progress * (3 - 2 * progress);
  const arc = Math.sin(Math.PI * progress);
  return {
    travel,
    x: profile.sweep * arc,
    y: profile.lift * arc + .035 * travel,
    depth: 1.2 * travel + .45 * arc,
    scale: 1 + .20 * travel,
    pitch: -profile.pitch * arc,
    yaw: profile.turn * .72 * arc,
    roll: profile.turn * travel,
  };
}
