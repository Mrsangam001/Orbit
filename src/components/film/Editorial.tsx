import type { Film } from '../../data/films';

export function Editorial({ film, details }: { film: Film; details: () => void }) {
  const split = film.title.lastIndexOf(' ');
  const words = split > 0 ? [film.title.slice(0,split),film.title.slice(split+1)] : [film.title];
  return <div className="editorial">
    <div className="film-heading">
      <p className="eyebrow"><i /> {film.genre}</p>
      <h1 aria-label={film.title}>{words.map((word,i)=><span aria-hidden="true" className="line-mask" key={i}><span className={i?'title-em':''}>{word}</span></span>)}</h1>
      <dl className="credits">
        <div><dt>Director</dt><dd>{film.director}</dd></div>
        <div><dt>Release</dt><dd>{film.year} <span>·</span> {film.duration} min</dd></div>
        <div><dt>Starring</dt><dd>{film.cast.join(', ')}</dd></div>
      </dl>
      <button className="text-button" type="button" onClick={details}>Film notes <span aria-hidden="true">↗</span></button>
    </div>
    <aside className="film-review" aria-label="Catalogue review">
      <p className="rating" aria-label={film.rating+' out of 5'}><span aria-hidden="true">✦</span> {film.rating.toFixed(1)} <small>/ 5</small></p>
      <blockquote>“{film.reviews[0].text}”</blockquote>
    </aside>
  </div>;
}
