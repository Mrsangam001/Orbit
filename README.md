# ORBIT Music Player

ORBIT is a browser-based music player by **Sangam Kumar**. Browse a looping 3D DVD carousel, search the Library, or pick a track from Discover. Audio and artwork are served from the project folder.

![Current ORBIT carousel with angled DVDs and a dark hover outline on the selected disc](evidence/readme/carousel.jpg)

## Current interface

| Music Library | Now Playing |
| --- | --- |
| ![Graphite Library with a 3D album case stack and searchable track list](evidence/readme/library.jpg) | ![Now Playing screen with a rotating disc, track information, and playback controls](evidence/readme/now-playing.jpg) |

### Library in motion

![Frame captured during a live drag as one album case folds into the stack and the next comes forward](evidence/readme/library-in-motion.jpg)

See the [capture and verification evidence](evidence/readme/README.md) for the mobile screenshot, viewports, and checks from the current build.

## Features

- **3D DVD carousel.** Drag, swipe, or use the arrow keys. Each disc has a modeled center hole and metallic rim. The hover outline uses black on Ivory and white on Graphite.
- **Music Library.** Search by title, artist, or collection. Wheel, trackpad, and swipe gestures move the 3D cover stack continuously in both directions, including across the end of the collection.
- **Now Playing.** A disc moves into view when you open the player. Play, pause, seek, skip, mute, and adjust the volume.
- **Discover.** Browse the track selection or cover gallery and start playback from either.
- **Themes and artwork.** Choose Ivory or Graphite, follow the current disc artwork, or upload a background. Change individual DVD images in the Wallpaper panel.
- **Responsive controls.** The player supports touch and keyboard input and provides a fallback for reduced motion or unavailable WebGL.

## Run locally

Install Node.js 22 or newer. To get started on Windows, run these commands in PowerShell. If you already have the project folder, start with `npm.cmd install` from that folder.

```powershell
git clone https://github.com/Mrsangam001/Orbit.git orbit
cd orbit
npm.cmd install
npm.cmd run dev
```

Open <http://127.0.0.1:4175/>. On macOS or Linux, use `npm` in place of `npm.cmd`.

If port 4175 is in use, run `npm.cmd run build`, then `npm.cmd run preview -- --port 4176` and open <http://127.0.0.1:4176/>.

## Controls

| View | Controls |
| --- | --- |
| DVD carousel | Drag or swipe horizontally. With keyboard focus on the carousel, use Left and Right to browse, or Enter or Space to play the selected disc. |
| Library | Scroll, drag, or swipe over the stack. Use the arrow keys or arrow buttons to preview an adjacent case. |
| Now Playing | Select **Back to discs** to browse while the song continues. |
| Wallpaper | Choose **Paper**, **Follow disc**, or upload an image. |

Themes, wallpapers, and disc images are stored in your browser profile for the current site address.

## Development

ORBIT uses React, TypeScript, Vite, Three.js, React Three Fiber, and Zustand. Playback uses native browser audio, and IndexedDB stores user-selected images. The production build is a static site.

| Command | What it does |
| --- | --- |
| `npm run dev` | Builds the app and starts the local preview |
| `npm run dev:hmr` | Starts the development server with live updates |
| `npm run build` | Generates the static site in `dist/orbit/` |
| `npm run preview` | Serves the existing build locally |
| `npm run typecheck` | Checks the TypeScript project |
| `npm run test:math` | Checks the carousel curve, disc geometry, and swipe motion |
| `npm test` | Runs the Playwright playback, Library, settings, and mobile checks |

Build before running `npm test`. Set `ORBIT_CHROME` to a Chrome or Chromium executable if it is installed outside the standard Windows location. The suite starts a preview on port 4185 unless `ORBIT_TEST_URL` is set.

| Path | What it contains |
| --- | --- |
| [`src/components/`](src/components) | Carousel, Library, player, and wallpaper controls |
| [`src/three/`](src/three) | Disc geometry, textures, and WebGL materials |
| [`src/animations/`](src/animations) | Carousel layout, facing angles, and motion |
| [`src/data/`](src/data) | Track metadata and media paths |
| [`public/`](public) | Audio, artwork, and static assets |
| [`tests/`](tests) | Browser and motion checks |

## Deploy to GitHub Pages

1. Prepare audio and artwork that you have permission to publish. Update [`tracks.ts`](src/data/tracks.ts) and [`addedTracks.ts`](src/data/addedTracks.ts) to match the media you include.
2. In the repository, open **Settings → Pages** and choose **GitHub Actions** as the publishing source.
3. In your Vite workflow, run `npm install` and upload `dist/orbit` as the Pages artifact. Build the `Mrsangam001/Orbit` project site with this command.

   ```bash
   npm run build -- --base=/Orbit/
   ```

   Use `npm run build` for a site served from the root of its domain.

[GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Vite deployment guide](https://vite.dev/guide/static-deploy.html#github-pages)

## Credits

Created by **Sangam Kumar**. [LinkedIn](https://www.linkedin.com/in/sangam-kumar-7704ab2a8)

[DVD motion study](DVD_MOTION_STUDY.md) · [Library motion study](LIBRARY_REFERENCE_STUDY.md) · [Playback motion study](PLAYBACK_REFERENCE_STUDY.md) · [Artwork notes](ORBIT_ARTWORK.md)
