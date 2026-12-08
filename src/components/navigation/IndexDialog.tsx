import { memo, useCallback, useMemo, useState, type CSSProperties, type RefObject } from 'react';
import { number, type Track } from '../../data/tracks';
import { nearestSlot, wrap } from '../../animations/spline';
import { CaseArchive } from './CaseArchive';

export const IndexDialog = memo(function IndexDialog({ dialog, tracks, selected, playing, play, toggle, error }: {
  dialog: RefObject<HTMLDialogElement | null>; tracks: Track[]; selected: number; playing: boolean;
  play: (index: number) => void; toggle: () => void; error: string;
}) {
  const [query, setQuery] = useState('');
  const [preview, setPreview] = useState<{ id: string; position: number; following?: boolean } | null>(null);
  const entries = useMemo(() => tracks.map((track, index) => ({
    track, index, searchable: [track.title, track.artist, track.category].join(' ').toLocaleLowerCase(),
  })), [tracks]);
  const results = useMemo(() => {
    const terms = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    return entries.filter(entry => terms.every(term => entry.searchable.includes(term)));
  }, [entries,query]);
  const focus = Math.max(0,results.findIndex(entry => entry.track.id === (preview?.id ?? tracks[selected]?.id)));
  const position = results.length ? nearestSlot(focus, preview?.position ?? focus, results.length) : 0;
  const featured = results[focus];
  const featuredPlaying = !!featured && playing && featured.index === selected;
  const resultCount = `${results.length} ${results.length === 1 ? 'track' : 'tracks'}`;

  const follow = useCallback((casePosition: number) => {
    if (!results.length) return;
    const entry = results[wrap(casePosition, results.length)];
    setPreview({ id: entry.track.id, position: casePosition, following: true });
  }, [results]);

  const pick = useCallback((index: number, casePosition?: number) => {
    if (results[index]) {
      setPreview({
        id: results[index].track.id,
        position: casePosition ?? nearestSlot(index, position, results.length),
      });
    }
  }, [position, results]);
  const step = useCallback((delta: number) => {
    const total = results.length;
    if (!total) return;
    setPreview(current => {
      const index = current ? Math.max(0, results.findIndex(entry => entry.track.id === current.id)) : focus;
      const nextPosition = nearestSlot(index, current?.position ?? position, total) + delta;
      return { id: results[wrap(nextPosition, total)].track.id, position: nextPosition };
    });
  }, [focus, position, results]);
  function playFeatured() {
    if (!featured) return;
    if (featured.index === selected) toggle();
    else play(featured.index);
  }
  return <dialog className="library-dialog" ref={dialog} aria-labelledby="index-title" onClose={() => {
    setQuery('');
    setPreview(null);
  }}>
    <div className="library-panel">
      <header className="library-header">
        <h2 id="index-title">Music library</h2>
        <span className="library-count" role="status">{resultCount}</span>
        <button type="button" className="dialog-close library-close" aria-label="Close music library" onClick={() => dialog.current?.close()}>
          <span aria-hidden="true">×</span>
        </button>
      </header>
      <div className="library-layout">
        <section className="library-feature" aria-label="Featured release">
          <CaseArchive entries={results} position={position} following={!!preview?.following}
            pick={pick} follow={follow} step={step} />
          {featured && <>
            <button type="button" className="library-main-play" aria-label={featuredPlaying ? 'Pause selected track' : 'Play selected track'} onClick={playFeatured}>
              <span className={featuredPlaying ? 'pause-mark' : 'play-mark'} aria-hidden="true" />
            </button>
            <div className="archive-caption">
              <div className="library-feature-meta" key={featured.track.id} aria-live="polite">
                <p className="library-play-state">{featuredPlaying ? 'Now playing' : `${number(focus)} / ${number(results.length - 1)}`}</p>
                <h3>{featured.track.title}</h3>
                <p className="library-track-credit">{featured.track.artist || featured.track.category}
                </p>
              </div>
              <div className="archive-controls">
                <button type="button" aria-label="Previous album case" onClick={() => step(-1)} disabled={results.length < 2}><span aria-hidden="true">↑</span></button>
                <button type="button" aria-label="Next album case" onClick={() => step(1)} disabled={results.length < 2}><span aria-hidden="true">↓</span></button>
              </div>
              {error && <p className="library-error" role="status">{error}</p>}
            </div>
          </>}
        </section>
        <section className="library-browse" aria-label="Browse tracks">
          <div className="library-toolbar">
            <label className="library-search">
              <span className="library-search-icon" aria-hidden="true" />
              <input type="search" aria-label="Search tracks" placeholder="Find a track" value={query} onChange={event => setQuery(event.target.value)} />
            </label>
          </div>
          <div className="library-scroll">
            {results.length ? <ul className="library-tracks" aria-label="Tracks">{results.map(({track,index},position) =>
              <li key={track.id} style={{'--row-index':Math.min(position,14)} as CSSProperties}><button type="button" className="library-track" aria-current={selected === index ? 'true' : undefined}
                data-featured={featured?.index === index} onClick={() => { pick(position); play(index); }}>
                <span className="library-row-number" aria-hidden="true">{number(index)}</span>
                <img src={track.artwork} alt="" loading="lazy" decoding="async" draggable={false} />
                <span className="library-track-meta">
                  <strong>{track.title}</strong>
                  <small>{track.artist || track.category}</small>
                </span>
                <span className={playing && selected === index ? 'library-playing-icon' : 'library-row-play'} aria-hidden="true" />
              </button></li>,
            )}</ul> : <p className="library-empty">No tracks match your search.</p>}
          </div>
        </section>
      </div>
    </div>
  </dialog>;
});
