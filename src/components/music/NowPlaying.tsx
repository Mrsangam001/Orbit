import { useRef, type CSSProperties } from 'react';
import { formatTime, type Track } from '../../data/tracks';
import type { useAudioPlayer } from '../../hooks/useAudioPlayer';
import { PlayerDisc } from './PlayerDisc';

export function NowPlaying({ player, track, previous, next, change, back, reduced, introducing, onSettled }: {
  player: ReturnType<typeof useAudioPlayer>; track: Track; previous: Track; next: Track;
  change: (direction: number, start?: boolean) => void; back: () => void; reduced: boolean;
  introducing: boolean; onSettled: () => void;
}) {
  const previousVolume = useRef(.8);
  const progress = player.duration ? 100 * player.time / player.duration : 0;
  function mute() {
    if (player.volume > 0) {
      previousVolume.current = player.volume;
      player.setVolume(0);
    } else player.setVolume(previousVolume.current);
  }

  return <section className="now-playing" aria-labelledby="playing-title"
    style={{ '--record-accent': track.disc?.accent || track.ink, '--record-color': track.color } as CSSProperties}>
    <button type="button" className="player-back" onClick={back}>
      <span aria-hidden="true">←</span> Back to discs
    </button>
    <div className="player-stage">
      <PlayerDisc track={track} previous={previous} next={next} playing={player.playing} reduced={reduced} introducing={introducing} onSettled={onSettled} />
      <div className="player-track" key={track.id}>
        <h1 id="playing-title">{track.title}</h1>
        <p className="player-credit">{track.artist || track.category}</p>
      </div>
    </div>
    <div className="player-console">
      <div className="player-next">
        <img src={next.artwork} alt="" />
        <div><span>Up next</span><strong>{next.title}</strong></div>
        <button type="button" aria-label={`Play ${next.title}`} disabled={introducing} onClick={() => change(1,true)}><span aria-hidden="true">↗</span></button>
      </div>
      <div className="player-timeline">
        <input aria-label="Playback position" type="range" min={0} max={player.duration || 1} step={.1}
          value={Math.min(player.time,player.duration || 1)} disabled={introducing || !player.duration}
          style={{ '--played': progress + '%' } as CSSProperties}
          onChange={event => player.seek(Number(event.target.value))} />
        <div className="player-times"><span>{formatTime(player.time)}</span><span>{formatTime(player.duration)}</span></div>
      </div>

      <div className="player-control-row">
        <div className="player-buttons" role="group" aria-label="Playback controls">
          <button type="button" className="player-skip" aria-label="Previous track" disabled={introducing} onClick={() => change(-1)}>
            <span aria-hidden="true">‹</span>
          </button>
          <button type="button" className="player-play" aria-label={player.playing ? 'Pause' : 'Play'} disabled={introducing} onClick={player.toggle}>
            <span aria-hidden="true" className={player.playing ? 'pause-mark' : 'play-mark'} />
          </button>
          <button type="button" className="player-skip" aria-label="Next track" disabled={introducing} onClick={() => change(1)}>
            <span aria-hidden="true">›</span>
          </button>
        </div>
      </div>
      <div className="player-monitor">
        <p className="player-state"><i aria-hidden="true" />{introducing ? 'Cueing disc' : player.loading ? 'Loading audio' : player.playing ? 'Now playing' : 'Paused'}</p>
        <div className="player-volume">
          <button type="button" aria-label={player.volume === 0 ? 'Unmute' : 'Mute'} onClick={mute}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
              <path d="M3 9v6h4l5 4V5L7 9Z" /><path d={player.volume===0 ? 'm16 10 5 5m0-5-5 5' : 'M15 9c2 1.7 2 4.3 0 6m3-8c3.6 3 3.6 7 0 10'} />
            </svg>
          </button>
          <input aria-label="Volume" type="range" min={0} max={1} step={.01} value={player.volume}
            onChange={event => player.setVolume(Number(event.target.value))} />
        </div>
      </div>
      {player.error && <p className="player-notice" role="status">{player.error}</p>}
    </div>
  </section>;
}
