import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { nearestSlot, railIndex, railOffset, railX } from '../animations/spline';
import { destination, openingDuration, setPhase, type Motion, type SelectFilm } from '../animations/swipe';

type Gesture = {
  id: number;
  x: number;
  y: number;
  width: number;
  aspect: number;
  anchor: number;
  anchorX: number;
  base: number;
  direction?: 'x' | 'y';
  lastPosition: number;
  at: number;
  speed: number;
};
const dragSensitivity = .50;
const releaseMomentum = .62;

export function useCarouselInput(motion: Motion, selected: number, count: number, select: SelectFilm, activate: (index?:number) => void) {
  const gesture = useRef<Gesture | null>(null);
  const wheel = useRef<{ timeout?: number; at: number; speed: number }>({ at: 0, speed: 0 });
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = stage.current;
    const state = wheel.current;
    if (!node) return;
    function onWheel(event: WheelEvent) {
      if (!node || event.ctrlKey || gesture.current || motion.launch) return;
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      if (!horizontal && !event.shiftKey) return;
      event.preventDefault();
      const width = node.clientWidth;
      const aspect = width / node.clientHeight;
      const delta = (horizontal ? event.deltaX : event.deltaY) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? width : 1);
      const anchor = Math.round(motion.position);
      const x = railX(anchor - motion.position, aspect) - delta * dragSensitivity / width;
      const position = anchor - railIndex(x, aspect, -count, count);
      const elapsed = event.timeStamp - state.at;
      const step = position - motion.position;
      state.speed = elapsed < 90 ? .6 * state.speed + .4 * step * 1000 / Math.max(12, elapsed) : 0;
      state.at = event.timeStamp;
      motion.start = openingDuration;
      motion.hovered = -1;
      delete node.dataset.hover;
      motion.position = position;
      setPhase(motion, 'drag');
      motion.wake();
      clearTimeout(state.timeout);
      state.timeout = window.setTimeout(() => {
        if (motion.phase === 'drag') select(destination(motion.position, state.speed * .45), state.speed);
      }, 105);
    }
    node.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      node.removeEventListener('wheel', onWheel);
      clearTimeout(state.timeout);
    };
  }, [motion, select, count]);

  function pick(x: number, y: number) {
    if (motion.pick) return motion.pick(x, y);
    const element = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-fallback-disc]');
    if (!element || !stage.current?.contains(element)) return -1;
    return Number(element.dataset.fallbackDisc);
  }

  function down(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || gesture.current || motion.launch) return;
    clearTimeout(wheel.current.timeout);
    const node = event.currentTarget;
    const width = node.clientWidth;
    const aspect = width / node.clientHeight;
    const hit = pick(event.clientX, event.clientY);
    const base = motion.position;
    const anchor = hit >= 0 ? Math.round(base + railOffset(hit, base, count)) : Math.round(base);
    gesture.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY, width, aspect, anchor,
      anchorX: railX(anchor - base, aspect), base, lastPosition: base, at: event.timeStamp, speed: 0,
    };
    if (motion.phase === 'snap') setPhase(motion, 'drag');
    motion.start = openingDuration;
    motion.wake();
    node.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    if (motion.launch) return;
    const running = gesture.current;
    const rect = event.currentTarget.getBoundingClientRect();
    const pointerX = rect.width ? ((event.clientX-rect.left)/rect.width)*2-1 : 0;
    const pointerY = rect.height ? 1-((event.clientY-rect.top)/rect.height)*2 : 0;
    const pointerChanged = Math.abs(pointerX-motion.pointerX)>.002 || Math.abs(pointerY-motion.pointerY)>.002;
    motion.pointerX = pointerX;
    motion.pointerY = pointerY;
    if (!running) {
      if (event.pointerType !== 'mouse') return;
      const hit = pick(event.clientX, event.clientY);
      if (motion.hovered !== hit) {
        motion.hovered = hit;
        event.currentTarget.dataset.hover = hit >= 0 ? 'yes' : 'no';
        motion.wake();
      } else if (pointerChanged) motion.wake();
      return;
    }
    if (event.pointerId !== running.id) return;
    const dx = event.clientX - running.x;
    const dy = event.clientY - running.y;
    if (!running.direction && Math.max(Math.abs(dx), Math.abs(dy)) >= 8) {
      running.direction = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }
    if (running.direction !== 'x') return;
    const { anchor, anchorX, aspect, width } = running;
    const position = anchor - railIndex(anchorX + dx * dragSensitivity / width, aspect, -count, count);
    const elapsed = event.timeStamp - running.at;
    if (elapsed >= 7) {
      const speed = (position - running.lastPosition) * 1000 / elapsed;
      running.speed = elapsed > 110 ? 0 : .30 * running.speed + .70 * speed;
      running.lastPosition = position;
      running.at = event.timeStamp;
    }
    motion.position = position;
    motion.hovered = -1;
    delete event.currentTarget.dataset.hover;
    setPhase(motion, 'drag');
    event.currentTarget.dataset.dragging = 'true';
    motion.wake();
  }

  function release(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const running = gesture.current;
    if (!running || event.pointerId !== running.id) return;
    const node = event.currentTarget;
    gesture.current = null;
    delete node.dataset.dragging;
    if (node.hasPointerCapture(event.pointerId)) node.releasePointerCapture(event.pointerId);
    if (cancelled || running.direction === 'y') {
      select(motion.target);
      return;
    }
    if (running.direction === 'x') {
      const speed = event.timeStamp - running.at > 100 ? 0 : running.speed * releaseMomentum;
      const nearest = Math.round(running.base);
      const travel = event.clientX - running.x;
      let next = destination(motion.position, speed);
      if (next === nearest && Math.abs(travel) >= Math.max(48, running.width * .16)) {
        next = nearest - Math.sign(travel);
      }
      select(next, speed);
      return;
    }
    const hit = pick(event.clientX, event.clientY);
    if (hit < 0) select(motion.target);
    else {
      if (hit !== selected) select(Math.round(motion.position + railOffset(hit, motion.position, count)));
      activate(hit);
    }
  }

  function leave(event: PointerEvent<HTMLDivElement>) {
    motion.hovered = -1;
    motion.pointerX = 0;
    motion.pointerY = 0;
    delete event.currentTarget.dataset.hover;
    motion.wake();
  }

  function key(event: KeyboardEvent<HTMLDivElement>) {
    if (motion.launch) return;
    const commands: Record<string, number> = {
      ArrowLeft: motion.target - 1, ArrowRight: motion.target + 1,
      Home: nearestSlot(0, motion.target, count), End: nearestSlot(count - 1, motion.target, count),
    };
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      activate(selected);
    } else if (Object.hasOwn(commands, event.key)) {
      event.preventDefault();
      clearTimeout(wheel.current.timeout);
      select(commands[event.key]);
    }
  }

  return { stage, down, move, release, leave, key };
}
