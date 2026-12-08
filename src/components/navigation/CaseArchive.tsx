import { useCallback, useEffect, useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import type { Track } from '../../data/tracks';
import { bound, wrap } from '../../animations/spline';
import { useMotionPreference } from '../../hooks/useMotionPreference';

type Entry = { track: Track; index: number };
const offsets = [-8,9,-5,6,-10,3,8,-7];
const wheelPixelsPerCover = 130;
const settleDelayMs = 190;
const flickTravelMs = 155;
const maxGlidePerMs = .010;

type Drag = {
  id: number; x: number; y: number; base: number; pixelsPerCover: number;
  axis?: 'x' | 'y'; lastPosition: number; lastAt: number; velocity: number;
};

function Case({ track, slot, index, near, pick }: {
  track: Track; slot: number; index: number; near: boolean; pick: () => void;
}) {
  const active = slot === 0;
  const look = {
    '--case-slot': slot,
    '--case-angle': offsets[index % offsets.length],
    '--case-tint': track.color,
    '--case-type': track.ink,
    '--case-accent': track.disc?.accent || track.ink,
  } as CSSProperties;
  return <button type="button" className="archive-case" style={look} tabIndex={-1}
    aria-label={`Preview ${track.title}`} aria-pressed={active} aria-hidden={!near}
    data-active={active} data-near={near}
    onClick={pick}>
    <span className="archive-case-front">
      <img src={track.artwork} alt="" decoding="async" draggable={false} />
      <span className="archive-case-print" aria-hidden="true">
        <strong>{track.disc?.title || track.title}</strong>
        <small>{track.artist || track.category}</small>
      </span>
    </span>
    <span className="archive-case-spine" aria-hidden="true">
      <span>{track.disc?.title || track.title}</span><i />
    </span>
    <span className="archive-case-edge archive-case-top" aria-hidden="true" />
    <span className="archive-case-edge archive-case-left" aria-hidden="true" />
    <span className="archive-case-edge archive-case-right" aria-hidden="true" />
  </button>;
}

export function CaseArchive({ entries, position, following, pick, follow, step }: {
  entries: Entry[]; position: number; following: boolean;
  pick: (index: number, casePosition?: number) => void; follow: (casePosition: number) => void; step: (delta: number) => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const blockClick = useRef(false);
  const reduced = useMotionPreference();
  const controls = useRef({ entries, follow, reduced });
  const motion = useRef({
    displayed: position, target: position, reported: position,
    reportFocus: false, settleAt: 0, lastFrame: 0, frame: 0,
  });
  const featured = entries.length ? entries[wrap(position, entries.length)].track : undefined;
  const reach = entries.length < 2 ? 0 : Math.min(6, Math.ceil(entries.length / 2) + 1);
  const stageColors = featured ? {
    '--archive-cover-color': featured.color,
    '--archive-cover-light': featured.disc?.accent || featured.ink,
    '--case-fade-edge': reach ? reach - .5 : 5,
  } as CSSProperties : undefined;

  const paint = useCallback(() => {
    const node = stack.current;
    if (!node) return;
    const center = Number(node.dataset.center);
    node.style.setProperty('--archive-offset', String(motion.current.displayed - center));
  }, []);

  const wake = useCallback(function scheduleFrame() {
    const state = motion.current;
    if (state.frame) return;
    state.frame = requestAnimationFrame(now => {
      state.frame = 0;
      const node = stack.current;
      const { entries, follow, reduced } = controls.current;
      if (!node?.closest('dialog')?.open || !entries.length) {
        const center = Number(node?.dataset.center ?? 0);
        state.displayed = state.target = state.reported = center;
        state.lastFrame = state.settleAt = 0;
        stage.current?.removeAttribute('data-gliding');
        paint();
        return;
      }
      if (state.settleAt && now >= state.settleAt) {
        state.target = Math.round(state.target);
        state.settleAt = 0;
      }
      const elapsed = state.lastFrame ? Math.min(now - state.lastFrame, 45) : 16.7;
      state.lastFrame = now;
      const remaining = state.target - state.displayed;
      if (reduced) {
        state.displayed = Math.round(state.target);
      } else if (Math.abs(remaining) < .001) {
        state.displayed = state.target;
      } else {
        const dragging = !!drag.current?.axis;
        const travel = remaining * (1 - Math.exp(-elapsed * (dragging ? .027 : .010)));
        const maxTravel = dragging ? Math.abs(remaining) : maxGlidePerMs * elapsed;
        state.displayed += bound(travel, -maxTravel, maxTravel);
      }
      const nearest = Math.round(state.displayed);
      if (state.reportFocus && nearest !== state.reported) {
        state.reported = nearest;
        follow(nearest);
      }
      paint();
      const settling = !reduced && Math.abs(state.target - state.displayed) > .003;
      stage.current?.toggleAttribute('data-gliding', settling || !!drag.current?.axis);
      if (settling || state.settleAt) {
        scheduleFrame();
      } else {
        if (!drag.current?.axis && !reduced) {
          state.displayed = state.target;
          paint();
        }
        state.lastFrame = 0;
      }
    });
  }, [paint]);

  useLayoutEffect(() => {
    const changedResults = controls.current.entries !== entries;
    controls.current = { entries, follow, reduced };
    const state = motion.current;
    if (changedResults || (!following && (position !== state.reported || state.reportFocus))) {
      state.reported = state.target = position;
      state.reportFocus = false;
      state.settleAt = 0;
      // Searching or jumping to a distant cover replaces the visible portion of the stack.
      if (changedResults || reduced || Math.abs(state.displayed - position) > 4) state.displayed = position;
      else wake();
    }
    paint();
  }, [entries, follow, following, paint, position, reduced, wake]);

  useEffect(() => () => {
    cancelAnimationFrame(motion.current.frame);
    motion.current.frame = 0;
  }, []);

  useEffect(() => {
    const node = stage.current?.closest<HTMLElement>('.library-feature');
    if (!node) return;
    function roll(event: WheelEvent) {
      if (entries.length < 2 || event.ctrlKey) return;
      const pageHeight = stage.current?.clientHeight ?? window.innerHeight;
      const multiplier = event.deltaMode === 1 ? 42 : event.deltaMode === 2 ? pageHeight : 1;
      const dominant = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      if (!dominant) return;
      event.preventDefault();
      if (drag.current?.axis && event.buttons) return;
      if (drag.current) {
        drag.current = null;
        stage.current?.removeAttribute('data-dragging');
      }
      const state = motion.current;
      const travel = dominant * multiplier;
      const magnitude = Math.abs(travel);
      const distance = magnitude >= 44 ? Math.max(.58, magnitude / wheelPixelsPerCover) : magnitude / wheelPixelsPerCover;
      const delta = bound(distance * Math.sign(travel), -3, 3);
      const pending = state.target - state.displayed;
      const start = Math.abs(pending) > .35 && pending * delta < 0 ? state.displayed : state.target;
      state.target = state.displayed + bound(start + delta - state.displayed, -5, 5);
      state.reportFocus = true;
      state.settleAt = performance.now() + settleDelayMs;
      wake();
    }
    node.addEventListener('wheel',roll,{passive:false});
    return () => node.removeEventListener('wheel',roll);
  }, [entries.length, wake]);

  function grab(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || entries.length < 2) return;
    blockClick.current = false;
    const state = motion.current;
    drag.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      base: state.displayed, pixelsPerCover: bound(event.currentTarget.clientHeight * .28, 105, 175),
      lastPosition: state.displayed, lastAt: event.timeStamp, velocity: 0,
    };
    if (state.reportFocus) {
      state.target = state.displayed;
      state.settleAt = 0;
    }
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse') {
      const bounds = event.currentTarget.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / Math.max(1,bounds.width);
      const y = (event.clientY - bounds.top) / Math.max(1,bounds.height);
      event.currentTarget.style.setProperty('--archive-pointer-x',`${(50+x*30).toFixed(1)}%`);
      event.currentTarget.style.setProperty('--archive-pointer-y',`${(16+y*58).toFixed(1)}%`);
      event.currentTarget.style.setProperty('--archive-tilt-x',String((x-.5)*2));
      event.currentTarget.style.setProperty('--archive-tilt-y',String((y-.5)*2));
    }
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    const dx = current.x - event.clientX;
    const dy = current.y - event.clientY;
    if (!current.axis && Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
    const state = motion.current;
    if (!current.axis) {
      current.axis = Math.abs(dy) >= Math.abs(dx) ? 'y' : 'x';
      current.base = current.lastPosition = state.displayed;
      state.settleAt = 0;
      state.reportFocus = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging = 'true';
    }
    const distance = current.axis === 'y' ? dy : dx;
    const nextPosition = current.base + distance / current.pixelsPerCover;
    const elapsed = event.timeStamp - current.lastAt;
    if (elapsed >= 8) {
      current.velocity = elapsed < 90 ? .3 * current.velocity + .7 * (nextPosition - current.lastPosition) / elapsed : 0;
      current.lastPosition = nextPosition;
      current.lastAt = event.timeStamp;
    }
    state.target = nextPosition;
    wake();
  }
  function resetPointer(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse') return;
    for (const property of ['--archive-pointer-x','--archive-pointer-y','--archive-tilt-x','--archive-tilt-y']) {
      event.currentTarget.style.removeProperty(property);
    }
  }
  function release(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
    const state = motion.current;
    if (!current.axis) {
      if (state.reportFocus) {
        state.target = Math.round(state.displayed);
        wake();
      }
      return;
    }
    blockClick.current = true;
    const momentum = cancelled || reduced || event.timeStamp - current.lastAt > 90 ? 0 : current.velocity * flickTravelMs;
    state.target = Math.round((cancelled ? state.displayed : state.target) + bound(momentum, -2.8, 2.8));
    wake();
  }
  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    switch (event.key) {
      case 'ArrowDown': case 'ArrowRight': step(1); break;
      case 'ArrowUp': case 'ArrowLeft': step(-1); break;
      case 'Home': pick(0); break;
      case 'End': pick(entries.length-1); break;
      default: return;
    }
    event.preventDefault();
  }

  return <div className="archive-stage" style={stageColors}>
    {featured && <>
      <div className="archive-ghost" key={featured.id} aria-hidden="true">{featured.disc?.title || featured.title}</div>
      <div className="archive-gesture" ref={stage} role="group" tabIndex={0}
        aria-label="Album case stack. Use arrow keys to browse."
        onKeyDown={navigate} onPointerDown={grab} onPointerMove={move}
        onPointerUp={event => release(event)} onPointerCancel={event => release(event,true)}
        onLostPointerCapture={event => {
          if (event.target === event.currentTarget) release(event,true);
        }}
        onPointerLeave={event => { if (drag.current && !drag.current.axis) release(event,true); resetPointer(event); }}
        onClickCapture={event => {
          if (!blockClick.current) return;
          event.preventDefault();
          event.stopPropagation();
          blockClick.current = false;
        }}>
        <div className="archive-stack" ref={stack} data-center={position}>
          {Array.from({ length: reach * 2 + 1 }, (_, index) => {
            const slot = index - reach;
            const casePosition = position + slot;
            const entryIndex = wrap(casePosition, entries.length);
            const entry = entries[entryIndex];
            return <Case key={`${casePosition}:${entry.track.id}`} track={entry.track} index={entry.index}
              slot={slot} near={slot === 0 || Math.abs(slot) < reach} pick={() => pick(entryIndex, casePosition)} />;
          })}
        </div>
      </div>
    </>}
  </div>;
}
