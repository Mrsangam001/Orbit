import { useEffect, useMemo, useRef, useState } from 'react';
import { bundledTracks, type Track } from '../data/tracks';
import { loadLibrary, prepareArtwork, writeLibrary, type SavedTrack, type Wallpaper } from '../data/mediaLibrary';

export function useMusicLibrary() {
  const [imports, setImports] = useState<Track[]>([]);
  const [covers, setCovers] = useState<Record<string,string>>({});
  const [wallpaper, setWallpaper] = useState<{ mode:Wallpaper['mode']; url?:string }>({ mode:'current' });
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState('');
  const wallpaperBlob = useRef<Blob | undefined>(undefined);
  const urls = useRef(new Map<string,string>());
  const tracks = useMemo(() => [...bundledTracks,...imports].map(track =>
    covers[track.id] ? { ...track, artwork:covers[track.id] } : track,
  ), [imports,covers]);

  function assign(key: string, blob?: Blob) {
    const previous = urls.current.get(key);
    if (previous) URL.revokeObjectURL(previous);
    const url = blob ? URL.createObjectURL(blob) : undefined;
    if (url) urls.current.set(key,url);
    else urls.current.delete(key);
    return url;
  }
  function toTrack(track: SavedTrack): Track {
    const template = bundledTracks[track.order % bundledTracks.length];
    return {
      id:track.id, title:track.title, artist:track.artist, category:'Your library',
      source:assign('song:'+track.id,track.file)!, artwork:template.artwork,
      color:template.color, ink:template.ink,
    };
  }

  useEffect(() => {
    let active = true;
    const owned = urls.current;
    loadLibrary().then(saved => {
      if (!active) return;
      setImports(saved.tracks.sort((a,b)=>a.order-b.order).map(toTrack));
      setCovers(Object.fromEntries(saved.covers.map(cover => [cover.id, assign('cover:'+cover.id,cover.image)!])));
      if (saved.wallpaper) {
        wallpaperBlob.current = saved.wallpaper.image;
        setWallpaper({ mode:saved.wallpaper.mode, url:assign('wallpaper',saved.wallpaper.image) });
      }
    }).catch(() => {
      if (active) setStorageError('This browser could not open your saved library.');
    }).finally(() => { if (active) setReady(true); });
    return () => {
      active = false;
      for (const value of owned.values()) URL.revokeObjectURL(value);
      owned.clear();
    };
  },[]);

  async function setDiscImage(id: string, file?: File) {
    const image = file ? await prepareArtwork(file) : undefined;
    await writeLibrary('covers',store=> { if (image) store.put({id,image}); else store.delete(id); });
    const url = assign('cover:'+id,image);
    setCovers(current => {
      const updated = {...current};
      if (url) updated[id] = url;
      else delete updated[id];
      return updated;
    });
  }
  async function setSiteWallpaper(mode: Wallpaper['mode'], file?: File) {
    const image = file ? await prepareArtwork(file) : wallpaperBlob.current;
    await writeLibrary('settings',store=>store.put({mode,image},'wallpaper'));
    wallpaperBlob.current = image;
    setWallpaper({ mode, url:file ? assign('wallpaper',image) : urls.current.get('wallpaper') });
  }

  return { tracks, ready, storageError, wallpaper, covers, setDiscImage, setSiteWallpaper };
}
