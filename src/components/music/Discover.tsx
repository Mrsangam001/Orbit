import { memo, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import type { Track } from '../../data/tracks';

function TrackRail({ id, title, className, reduced, children }: {
  id: string; title: string; className: string; reduced: boolean; children: ReactNode;
}) {
  const rail = useRef<HTMLUListElement>(null);
  const [range, setRange] = useState({ previous:false, next:false });
  useEffect(() => {
    const node = rail.current;
    if (!node) return;
    function update() {
      if (!node) return;
      const previous = node.scrollLeft > 3;
      const next = node.scrollLeft + node.clientWidth < node.scrollWidth - 3;
      setRange(range => range.previous === previous && range.next === next ? range : { previous,next });
    }
    const resize = new ResizeObserver(update);
    resize.observe(node);
    node.addEventListener('scroll',update,{passive:true});
    update();
    return () => {
      resize.disconnect();
      node.removeEventListener('scroll',update);
    };
  },[children]);
  function go(direction: number) {
    const node = rail.current;
    if (node) node.scrollBy({left:direction * node.clientWidth * .82,behavior:reduced?'instant':'smooth'});
  }
  return <section className="discover-rail" aria-labelledby={id+'-title'}>
    <div className="discover-rail-heading">
      <h3 id={id+'-title'}>{title}</h3>
      <div className="discover-arrows" role="group" aria-label={title+' navigation'}>
        <button type="button" aria-label={'Previous '+title.toLowerCase()} aria-controls={id} disabled={!range.previous} onClick={()=>go(-1)}><span aria-hidden="true">‹</span></button>
        <button type="button" aria-label={'Next '+title.toLowerCase()} aria-controls={id} disabled={!range.next} onClick={()=>go(1)}><span aria-hidden="true">›</span></button>
      </div>
    </div>
    <ul id={id} ref={rail} className={'discover-track-rail '+className} aria-labelledby={id+'-title'} tabIndex={0}
      onKeyDown={event=>{
        if (event.target !== event.currentTarget || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
        event.preventDefault();
        go(event.key === 'ArrowRight' ? 1 : -1);
      }}>
      {children}
    </ul>
  </section>;
}

function tiltCover(event: PointerEvent<HTMLButtonElement>) {
  if (event.pointerType !== 'mouse') return;
  const bounds = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - bounds.left)/bounds.width-.5;
  const y = (event.clientY - bounds.top)/bounds.height-.5;
  event.currentTarget.style.setProperty('--cover-x',`${-y*16}deg`);
  event.currentTarget.style.setProperty('--cover-y',`${x*18}deg`);
  event.currentTarget.style.setProperty('--cover-glint',`${50+x*43}%`);
}
function resetCover(event: PointerEvent<HTMLButtonElement>) {
  for (const key of ['--cover-x','--cover-y','--cover-glint']) {
    event.currentTarget.style.removeProperty(key);
  }
}

export const Discover = memo(function Discover({ tracks, current, playing, reduced, play, back }: {
  tracks: Track[]; current: string | null; playing: boolean; reduced: boolean;
  play: (index: number) => void; back: () => void;
}) {
  const entries = tracks.map((track,index)=>({track,index}));
  const covers = [...entries.slice(2),...entries.slice(0,2)];
  return <section className="discover" id="discover" tabIndex={-1} aria-labelledby="discover-title">
    <div className="discover-shell">
      <div className="discover-heading">
        <h2 id="discover-title">Discover</h2>
        <a href="#disc-carousel" onClick={event=>{event.preventDefault();back();}}>Back to discs <span aria-hidden="true">↑</span></a>
      </div>
      <TrackRail id="discover-songs" title="Track selection" className="discover-songs" reduced={reduced}>
        {entries.map(({track,index}) => <li key={track.id}>
          <button type="button" className="discover-song" aria-label={`Play ${track.title}`}
            aria-current={current === track.id ? 'true' : undefined} onClick={()=>play(index)}>
            <span className="discover-thumb"><img src={track.artwork} alt="" loading="lazy" decoding="async" draggable={false} /></span>
            <span className="discover-meta"><strong>{track.title}</strong><small>{track.artist || track.category}</small></span>
            <span className={playing && current === track.id ? 'discover-signal' : 'discover-song-play'} aria-hidden="true" />
          </button>
        </li>)}
      </TrackRail>
      <TrackRail id="discover-covers" title="Cover gallery" className="discover-covers" reduced={reduced}>
        {covers.map(({track,index}) => <li key={track.id}>
          <button type="button" className="discover-cover-button" aria-label={`Play ${track.title}`}
            aria-current={current === track.id ? 'true' : undefined} style={{'--cover-tint':track.color} as CSSProperties}
            onPointerMove={reduced?undefined:tiltCover} onPointerLeave={resetCover} onClick={()=>play(index)}>
            <span className="discover-sleeve">
              <span className="discover-sleeve-front">
                <img src={track.artwork} alt="" loading="lazy" decoding="async" draggable={false} />
                <span className="discover-cover-play" aria-hidden="true"><span className="play-mark" /></span>
              </span>
            </span>
            <span className="discover-meta"><strong>{track.title}</strong><small>{track.artist || track.category}</small></span>
          </button>
        </li>)}
      </TrackRail>
      <section className="discover-about" aria-labelledby="discover-about-title">
        <div>
          <h3 id="discover-about-title">About ORBIT</h3>
          <p>ORBIT is my personal listening room. I wanted choosing a song to feel like picking a record off a shelf, with artwork and motion that give each track its own character.</p>
          <div className="discover-credit">
            <p>Created by <strong>Sangam Kumar</strong></p>
            <a href="https://www.linkedin.com/in/sangam-kumar-7704ab2a8" target="_blank" rel="noreferrer">
              <span className="discover-linkedin" aria-hidden="true">in</span> LinkedIn
            </a>
          </div>
        </div>
        <a href="#disc-carousel" onClick={event=>{event.preventDefault();back();}}>Back to discs <span aria-hidden="true">↑</span></a>
      </section>
    </div>
  </section>;
});
