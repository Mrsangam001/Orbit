# ORBIT interface and verification evidence

These captures are from the local production build on Windows in Chrome 158. The desktop carousel and player used WebGL. The mobile capture uses the browser's reduced-motion preference.

| Capture | Viewport | What it shows |
| --- | --- | --- |
| [Carousel](carousel.jpg) | 1440 × 900 | Ivory theme and the two-stroke hover outline |
| [Library](library.jpg) | 1440 × 900 | Graphite theme, featured case, and searchable track list |
| [Library in motion](library-in-motion.jpg) | 1440 × 900 | A real pointer drag held partway between the last and first covers |
| [Now Playing](now-playing.jpg) | 1440 × 900 | Playback, track information, and controls |
| [Mobile Library](mobile-library.jpg) | 390 × 844 | Portrait layout with reduced motion |

<img src="mobile-library.jpg" alt="ORBIT Library on a 390-pixel mobile viewport, with an album cover above the searchable track list" width="390">

## Checks

| Check | Result |
| --- | --- |
| `npm run build` | Production build completed |
| `npm run typecheck` | Passed |
| `npm run test:math` | Six tests passed |
| Desktop Chrome | WebGL carousel and hover responded. Library search found the selected track. Audio advanced and paused in the player. |
| Library motion | A pointer drag produced a fractional case position. Wheel scrolling wrapped from the final track to the first and settled. |
| Mobile Chrome | Reduced-motion fallback loaded. The Library showed all 37 tracks and fit within the viewport. |

[Back to the project README](../../README.md)
