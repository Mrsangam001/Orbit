import { memo } from 'react';
import { number, type Track } from '../../data/tracks';

export const TrackHeading = memo(function TrackHeading({ track, index, playing }: { track:Track; index:number; playing:boolean }) {
  const cut = track.title.lastIndexOf(' ');
  const parts = cut > 0 && track.title.length < 30 ? [track.title.slice(0,cut),track.title.slice(cut+1)] : [track.title];
  return <div className="editorial">
    <div className="film-heading track-heading">
      <p className="eyebrow"><i /> {playing ? 'Now playing' : 'Selected track'} <span>/</span> {number(index)}</p>
      <h1 aria-label={track.title}>{parts.map((word,i)=>
        <span aria-hidden="true" className="line-mask" key={i}><span className={i?'title-em':''}>{word}</span></span>,
      )}</h1>
      <dl className="credits">{track.artist && <div><dt>Artist</dt><dd>{track.artist}</dd></div>}<div><dt>Collection</dt><dd>{track.category}</dd></div></dl>
    </div>
  </div>;
});
