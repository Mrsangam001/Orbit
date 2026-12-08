import { useCallback, useEffect, useRef, useState } from 'react';

export function useAudioPlayer(source: string, onEnded: () => void) {
  const audio = useRef<HTMLAudioElement>(null);
  const intended = useRef(false);
  const request = useRef(0);
  const [playing,setPlaying] = useState(false);
  const [loading,setLoading] = useState(false);
  const [time,setTime] = useState(0);
  const [duration,setDuration] = useState(0);
  const [volume,setVolume] = useState(.8);
  const [error,setError] = useState('');

  const play = useCallback(() => {
    const node = audio.current;
    if (!node || !node.src) return;
    const ticket = ++request.current;
    intended.current = true;
    setError('');
    void node.play().catch(reason => {
      if (ticket !== request.current || reason.name === 'AbortError') return;
      intended.current = false;
      setError(reason.name === 'NotAllowedError' ? 'Press play to start listening.' : 'This track could not be played.');
    });
  },[]);

  const prepareSource = useCallback((nextSource: string) => {
    const node = audio.current;
    if (!node || (node.getAttribute('src') ?? '') === nextSource) return false;
    request.current++;
    setTime(0);
    setDuration(0);
    setError('');
    setLoading(!!nextSource);
    if (nextSource) node.src = nextSource;
    else node.removeAttribute('src');
    node.load();
    return true;
  },[]);

  const playSelected = useCallback((nextSource?: string) => {
    if (nextSource) prepareSource(nextSource);
    play();
  },[play,prepareSource]);
  const stop = useCallback(() => {
    request.current++;
    intended.current = false;
    setLoading(false);
    audio.current?.pause();
  },[]);

  useEffect(() => {
    if (prepareSource(source) && intended.current) play();
  }, [source,play,prepareSource]);
  useEffect(() => {
    if (audio.current) audio.current.volume = volume;
  },[volume]);

  const toggle = useCallback(() => {
    const node = audio.current;
    if (!node) return;
    if (!node.paused || intended.current) stop();
    else play();
  },[play,stop]);
  function seek(seconds: number) {
    const node = audio.current;
    if (node && Number.isFinite(node.duration)) node.currentTime = seconds;
  }
  function syncDuration() {
    const amount = audio.current?.duration ?? 0;
    setDuration(Number.isFinite(amount) ? amount : 0);
  }

  return { audio, playing, loading, time, duration, volume, error, setVolume, toggle, play: playSelected, stop, seek,
    events: {
      onLoadStart:()=>setLoading(true),
      onCanPlay:()=>setLoading(false),
      onWaiting:()=>setLoading(true),
      onPlaying:()=>{setLoading(false);setPlaying(true);},
      onPause:()=>{setLoading(false);setPlaying(false);},
      onEmptied:()=>setPlaying(false),
      onEnded:()=>{ setLoading(false);setPlaying(false);onEnded(); },
      onLoadedMetadata:syncDuration,
      onDurationChange:syncDuration,
      onTimeUpdate:()=>setTime(audio.current?.currentTime ?? 0),
      onError:()=>{
        setLoading(false);
        if (!audio.current?.error) return;
        intended.current = false;
        setError('This track could not be loaded.');
      },
    },
  };
}
