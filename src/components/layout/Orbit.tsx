import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createMotion, go, setPhase, type SelectFilm } from '../../animations/swipe';
import { nearestSlot, wrap } from '../../animations/spline';
import { discLaunchDuration } from '../../animations/discMotion';
import { initialTrack } from '../../data/tracks';
import { useMusicLibrary } from '../../hooks/useMusicLibrary';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import { useAudioPlayer } from '../../hooks/useAudioPlayer';
import { useSelection } from '../../store/selection';
import { Carousel } from '../carousel/Carousel';
import { Navigation } from '../navigation/Navigation';
import { IndexDialog } from '../navigation/IndexDialog';
import { WallpaperDialog } from '../music/WallpaperDialog';
import { TrackHeading } from '../music/TrackHeading';
import { NowPlaying } from '../music/NowPlaying';
import { Discover } from '../music/Discover';

const playerHash = '#now-playing';
type Intro = { id: string; step: 'launch' | 'arrival' };

export function Orbit() {
  const storedSelection = useSelection(state=>state.selected);
  const setSelected = useSelection(state=>state.select);
  const [motion] = useState(() => createMotion(initialTrack));
  const reduce = useMotionPreference();
  const [dark,setDark] = useState(() => localStorage.getItem('orbit-theme') === 'graphite');
  const [playerOpen,setPlayerOpen] = useState(() => location.hash === playerHash);
  const [playingId,setPlayingId] = useState<string | null>(() => history.state?.orbitTrack ?? null);
  const [intro,setIntro] = useState<Intro | null>(null);
  const playOnArrival = useRef<string | null>(null);
  const main = useRef<HTMLElement>(null);
  const lastView = useRef(playerOpen);
  const browseScroll = useRef(0);
  const index = useRef<HTMLDialogElement>(null);
  const wallpaperDialog = useRef<HTMLDialogElement>(null);
  const library = useMusicLibrary();
  const { ready, wallpaper, tracks } = library;
  const selected = Math.min(storedSelection, tracks.length - 1);
  const count = tracks.length;
  const previousCount = useRef(count);
  const playingIndex = Math.max(0,tracks.findIndex(item => item.id === playingId));
  const playingTrack = tracks[playingIndex];
  const track = playerOpen ? playingTrack : tracks[selected];
  const choose = useCallback<SelectFilm>((slot, velocity, duration) => {
    if (reduce) {
      motion.position = slot;
      motion.target = slot;
      setPhase(motion,'idle');
      motion.wake();
    } else go(motion,slot,velocity,duration);
    setSelected(wrap(slot,count));
  }, [reduce,motion,count,setSelected]);

  useLayoutEffect(() => {
    if (storedSelection !== selected) setSelected(selected);
    if (previousCount.current === count && !reduce) return;
    previousCount.current = count;
    const current = useSelection.getState().selected;
    motion.position = current;
    motion.target = current;
    setPhase(motion,'idle');
    motion.wake();
  }, [count,reduce,motion,storedSelection,selected,setSelected]);

  const cancelIntro = useCallback(() => {
    playOnArrival.current = null;
    motion.launch = undefined;
    motion.wake();
    setIntro(null);
  },[motion]);

  useEffect(() => {
    const sync = () => {
      const open = location.hash === playerHash;
      if (!open) cancelIntro();
      setPlayerOpen(open);
    };
    window.addEventListener('popstate',sync);
    window.addEventListener('hashchange',sync);
    return () => {
      window.removeEventListener('popstate',sync);
      window.removeEventListener('hashchange',sync);
    };
  },[cancelIntro]);
  useEffect(() => {
    if (!playerOpen) return;
    setPlayingId(current => current ?? playingTrack.id);
    history.replaceState({...history.state,orbitTrack:playingTrack.id},'');
  },[playerOpen,playingTrack.id]);
  useLayoutEffect(() => {
    if (lastView.current === playerOpen) return;
    lastView.current = playerOpen;
    window.scrollTo(0,playerOpen ? 0 : browseScroll.current);
    main.current?.focus({preventScroll:true});
  },[playerOpen]);

  function movePlayback(direction: number, start = false) {
    const next = wrap(playingIndex + direction,count);
    setPlayingId(tracks[next].id);
    if (playerOpen) choose(nearestSlot(next,motion.target,count));
    if (start) player.play(tracks[next].source);
  }
  const player = useAudioPlayer(playingTrack.source,()=>movePlayback(1));

  const openPlayer = useCallback(() => {
    if (location.hash !== playerHash) {
      browseScroll.current = window.scrollY;
      history.pushState({...history.state,orbitPlayerEntry:true},'',playerHash);
    }
    setPlayerOpen(true);
  },[]);
  const openBrowse = useCallback(() => {
    cancelIntro();
    if (location.hash !== playerHash) {
      window.scrollTo(0,0);
      return;
    }
    if (history.state?.orbitPlayerEntry) history.back();
    else {
      history.replaceState(history.state,'',location.pathname+location.search);
      setPlayerOpen(false);
    }
  },[cancelIntro]);
  const playTrack = useCallback((trackIndex: number) => {
    const item = tracks[trackIndex];
    if (!item) return;
    setPlayingId(item.id);
    player.play(item.source);
  },[tracks,player.play]);
  const activateDisc = useCallback((index = selected) => {
    const item = tracks[index];
    if (!item || playOnArrival.current) return;
    if (reduce) {
      playTrack(index);
      openPlayer();
      return;
    }
    player.stop();
    playOnArrival.current = item.id;
    motion.launch = { index, start: performance.now() };
    motion.wake();
    setIntro({ id: item.id, step: 'launch' });
  },[motion,openPlayer,player.stop,playTrack,reduce,selected,tracks]);

  const finishIntro = useCallback(() => {
    if (intro?.step !== 'arrival' || !playerOpen || playOnArrival.current !== intro.id) return;
    playOnArrival.current = null;
    player.play(playingTrack.source);
    setIntro(null);
  },[intro,playerOpen,player.play,playingTrack.source]);

  useEffect(() => {
    if (!intro) return;
    const timer = window.setTimeout(() => {
      if (intro.step === 'arrival') {
        finishIntro();
      } else if (playOnArrival.current === intro.id) {
        motion.launch = undefined;
        setPlayingId(intro.id);
        setIntro({ id: intro.id, step: 'arrival' });
        openPlayer();
      }
    }, reduce ? 0 : intro.step === 'launch' ? discLaunchDuration : 600);
    return () => window.clearTimeout(timer);
  },[finishIntro,intro,motion,openPlayer,reduce]);

  useEffect(() => {
    if (!intro) return;
    function onEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (playerOpen) openBrowse();
        else cancelIntro();
      }
    }
    window.addEventListener('keydown',onEscape);
    return () => window.removeEventListener('keydown',onEscape);
  },[intro,openBrowse,playerOpen,cancelIntro]);
  const playFromLibrary = useCallback((trackIndex: number) => {
    if (trackIndex !== selected) choose(nearestSlot(trackIndex,motion.target,count));
    playTrack(trackIndex);
  },[playTrack,choose,count,motion,selected]);
  const toggleFromLibrary = useCallback(() => {
    if (playingId === null) setPlayingId(playingTrack.id);
    player.toggle();
  },[playingId,playingTrack.id,player.toggle]);
  const playFromDiscover = useCallback((index: number) => {
    const entry = tracks[index];
    if (!entry || playOnArrival.current) return;
    choose(nearestSlot(index,motion.target,count));
    if (reduce) {
      playTrack(index);
    } else {
      player.stop();
      setPlayingId(entry.id);
      playOnArrival.current = entry.id;
      setIntro({id:entry.id,step:'arrival'});
    }
    openPlayer();
  },[choose,count,motion,openPlayer,player.stop,playTrack,reduce,tracks]);
  const changeTheme = useCallback((value:boolean) => {
    setDark(value);
    localStorage.setItem('orbit-theme',value?'graphite':'ivory');
  },[]);
  const jumpTo = useCallback((id: string) => {
    const section = document.getElementById(id);
    section?.focus({preventScroll:true});
    section?.scrollIntoView({behavior:reduce?'instant':'smooth',block:'start'});
  },[reduce]);
  const backToDiscs = useCallback(()=>jumpTo('disc-carousel'),[jumpTo]);
  const image = wallpaper.mode==='current' ? track.artwork : wallpaper.mode==='custom' ? wallpaper.url : undefined;
  const style = image ? {'--wallpaper-image':'url("'+image+'")'} as CSSProperties : undefined;

  return <div className="orbit orbit-music" data-view={playerOpen?'player':'browse'} data-intro={intro?.step} data-theme={dark?'graphite':'ivory'} data-selected={selected} data-wallpaper={image?'photo':'paper'} style={style}>
    <a className="skip" href="#music-player" onClick={event=>{event.preventDefault();main.current?.focus();}}>Skip to main content</a>
    <Navigation openLibrary={()=>{cancelIntro();index.current?.showModal();}} openBrowse={openBrowse}
      openPlayer={!playerOpen && !intro && playingId !== null ? openPlayer : undefined}
      openWallpaper={()=>{cancelIntro();wallpaperDialog.current?.showModal();}} dark={dark} toggleTheme={()=>changeTheme(!dark)} ready={ready} />
    <main id="music-player" ref={main} tabIndex={-1}>
      {playerOpen ?
        <NowPlaying player={player} track={playingTrack} previous={tracks[wrap(playingIndex-1,count)]} next={tracks[wrap(playingIndex+1,count)]} change={movePlayback} back={openBrowse} reduced={reduce}
          introducing={intro?.step === 'arrival'} onSettled={finishIntro} /> :
        <>
          <section className="browse-deck" id="disc-carousel" aria-label="Disc carousel" tabIndex={-1}>
            <Carousel motion={motion} tracks={tracks} selected={selected} reduced={reduce} dark={dark} select={choose} activate={activateDisc} />
            <TrackHeading track={track} index={selected} playing={selected === playingIndex && player.playing} />
            <p className="browse-hint" role="status">{intro ? 'Opening player…' : 'Drag to browse · Select a disc to play'}</p>
            <a className="discover-link" href="#discover" onClick={event=>{event.preventDefault();jumpTo('discover');}}>Discover <span aria-hidden="true">↓</span></a>
          </section>
          <Discover tracks={tracks} current={playingId} playing={player.playing} reduced={reduce} play={playFromDiscover} back={backToDiscs} />
        </>}
      <audio ref={player.audio} preload="metadata" {...player.events} />
    </main>
    <p className="sr-only" role="status">{track.title+', track '+((playerOpen ? playingIndex : selected)+1)+' of '+count}</p>
    {library.storageError && <p role="status" className="storage-error">{library.storageError}</p>}
    <IndexDialog dialog={index} tracks={tracks} selected={playingIndex} playing={player.playing} play={playFromLibrary} toggle={toggleFromLibrary} error={player.error} />
    <WallpaperDialog dialog={wallpaperDialog} library={library} track={track} dark={dark} setDark={changeTheme} />
  </div>;
}
