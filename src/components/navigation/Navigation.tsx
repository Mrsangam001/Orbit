export function Navigation({ openLibrary, openWallpaper, openBrowse, openPlayer, dark, toggleTheme, ready }:{
  openLibrary: () => void; openWallpaper: () => void;
  openBrowse: () => void; openPlayer?: () => void;
  dark: boolean; toggleTheme: () => void; ready: boolean;
}) {
  return <header className="masthead flex items-center justify-between">
    <a className="wordmark" href="./" aria-label="ORBIT Music Player" onClick={event=>{event.preventDefault();openBrowse();}}><i aria-hidden="true" />ORBIT<span>Music player</span></a>
    <div className="header-actions flex items-center">
      <button type="button" className="theme" onClick={toggleTheme} aria-pressed={dark} aria-label="Graphite theme"><span aria-hidden="true">◐</span></button>
      <button type="button" className="index-button library-link" onClick={openLibrary}>Library</button>
      <button type="button" className="index-button" onClick={openWallpaper} disabled={!ready}>Wallpaper</button>
      {openPlayer && <button type="button" className="index-button resume-player" onClick={openPlayer}>Player</button>}
    </div>
  </header>;
}
