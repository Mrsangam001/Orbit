import { useState, type ChangeEvent, type RefObject } from 'react';
import type { Track } from '../../data/tracks';
import type { useMusicLibrary } from '../../hooks/useMusicLibrary';

export function WallpaperDialog({ dialog, library, track, dark, setDark }:{
  dialog:RefObject<HTMLDialogElement|null>; library:ReturnType<typeof useMusicLibrary>; track:Track;
  dark:boolean; setDark:(dark:boolean)=>void;
}) {
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState('');
  const mode = library.wallpaper.mode;
  async function apply(action:()=>Promise<void>, updated:string) {
    if (busy) return;
    setBusy(true); setMessage('');
    try { await action(); setMessage(updated); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save this setting in your browser.'); }
    finally { setBusy(false); }
  }
  function upload(event:ChangeEvent<HTMLInputElement>, target:'site'|'disc') {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file || busy) return;
    if (target==='site') void apply(()=>library.setSiteWallpaper('custom',file),'Wallpaper saved on this device.');
    else void apply(()=>library.setDiscImage(track.id,file),'Disc artwork updated.');
  }
  const wallpaperPreview = mode==='custom' ? library.wallpaper.url : mode==='current' ? track.artwork : undefined;
  return <dialog className="settings-dialog wallpaper-dialog" ref={dialog} aria-labelledby="wallpaper-title" onClose={()=>setMessage('')}>
    <div className="dialog-head flex items-center justify-between">
      <div><p className="wallpaper-kicker">PERSONALIZE YOUR LISTENING ROOM</p><h2 id="wallpaper-title">Wallpaper</h2></div>
      <button type="button" className="dialog-close" aria-label="Close wallpaper" onClick={()=>dialog.current?.close()}>×</button>
    </div>
    <div className="settings-body wallpaper-body">
      <section className="wallpaper-section" aria-labelledby="website-background-label">
        <div className="wallpaper-section-heading"><div><h3 id="website-background-label">Website background</h3><p>Choose a surface or keep your own image saved here.</p></div><span className="saved-badge">SAVED LOCALLY</span></div>
        {wallpaperPreview && <div className="wallpaper-preview" style={{backgroundImage:`linear-gradient(0deg,#17161566,#17161500 62%),url("${wallpaperPreview}")`}}><span>{mode==='custom'?'YOUR WALLPAPER':'CURRENT DISC ART'}</span></div>}
        <div className="wallpaper-options" role="group" aria-label="Website background choice">
          <button type="button" disabled={busy} aria-pressed={mode==='paper'} onClick={()=>void apply(()=>library.setSiteWallpaper('paper'),'Paper background selected.')}>Paper</button>
          <button type="button" disabled={busy} aria-pressed={mode==='current'} onClick={()=>void apply(()=>library.setSiteWallpaper('current'),'Background now follows the current disc.')}>Follow disc</button>
          {library.wallpaper.url && <button type="button" disabled={busy} aria-pressed={mode==='custom'} onClick={()=>void apply(()=>library.setSiteWallpaper('custom'),'Saved wallpaper selected.')}>Saved image</button>}
          <label className="file-button"><span>{library.wallpaper.url?'Replace image':'Upload image'}</span><input aria-label="Website wallpaper image" type="file" accept="image/png,image/jpeg,image/webp,image/gif" disabled={busy} onChange={event=>upload(event,'site')} /></label>
        </div>
      </section>
      <section className="wallpaper-section theme-section" aria-labelledby="theme-label">
        <div className="wallpaper-section-heading"><div><h3 id="theme-label">Interface theme</h3><p>Set the tone of the listening room.</p></div></div>
        <div className="theme-options" role="group" aria-label="Interface theme">
          <button type="button" aria-pressed={!dark} onClick={()=>setDark(false)}><i className="theme-swatch ivory-swatch" aria-hidden="true" />Ivory</button>
          <button type="button" aria-pressed={dark} onClick={()=>setDark(true)}><i className="theme-swatch graphite-swatch" aria-hidden="true" />Graphite</button>
        </div>
      </section>
      <section className="wallpaper-section disc-section" aria-labelledby="disc-artwork-label">
        <div className="artwork-preview"><img src={track.artwork} alt="" /><div><h3 id="disc-artwork-label">DVD artwork</h3><p>{track.category==='Empty library'?'No track selected':track.title}</p></div></div>
        <div className="wallpaper-options">
          <label className="file-button"><span>Change disc image</span><input aria-label="DVD artwork image" type="file" accept="image/png,image/jpeg,image/webp,image/gif" disabled={busy} onChange={event=>upload(event,'disc')} /></label>
          {library.covers[track.id] && <button type="button" disabled={busy} onClick={()=>void apply(()=>library.setDiscImage(track.id),'Original disc art restored.')}>Restore original</button>}
        </div>
      </section>
      <p className="settings-feedback" role="status">{busy?'Saving…':message}</p>
    </div>
  </dialog>;
}
