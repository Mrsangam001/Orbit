import type { RefObject } from 'react';
import { artworkUrl, type Film } from '../../data/films';

export function Details({ dialog, film }: { dialog: RefObject<HTMLDialogElement | null>; film: Film }) {
  return <dialog className="detail-dialog" ref={dialog} aria-labelledby="detail-title">
    <button type="button" className="dialog-close" aria-label="Close film notes" onClick={()=>dialog.current?.close()}>×</button>
    <img src={artworkUrl(film)} alt="" loading="lazy" />
    <div className="detail-body">
      <p className="eyebrow">{film.genre} / {film.year} / {film.duration} min</p>
      <h2 id="detail-title">{film.title}</h2>
      <p>{film.synopsis}</p>
      <dl className="credits"><div><dt>Director</dt><dd>{film.director}</dd></div><div><dt>Cast</dt><dd>{film.cast.join(', ')}</dd></div></dl>
      {film.reviews.map(review=><blockquote key={review.source}>“{review.text}” <cite>{review.source}</cite></blockquote>)}
      <p className="detail-disclaimer">A fictional film in the ORBIT collection.</p>
    </div>
  </dialog>;
}
