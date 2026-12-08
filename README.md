# ORBIT Music Player

ORBIT is a browser-based music player by Sangam Kumar. Browse a looping shelf of 3D DVDs, pick a disc to start listening, or open the Library to glide through 3D album cases.

![The ORBIT carousel with tilted DVDs and a hand-drawn hover outline](evidence/orbit-music/readme-carousel.jpg)

## Features

- **3D DVD carousel.** Drag, swipe, or use the arrow keys to browse. Each disc has a modeled center hole and metallic rim. Two strokes trace the hovered disc in black on Ivory and white on Graphite.
- **Music Library.** Search by title, artist, or collection. Scroll or swipe through the continuously looping cover stack, or select a track directly from the list.
- **Now Playing.** A disc moves into the player when you select it. Use the playback controls to pause, seek, skip, mute, or change the volume.
- **Themes and artwork.** Choose Ivory or Graphite, follow the current disc artwork, or upload a background. Change any DVD image independently in the Wallpaper panel.
- **Responsive and reduced-motion layouts.** ORBIT supports touch and keyboard input. A fallback preserves playback and browsing when WebGL is unavailable or reduced motion is enabled.

## Run locally

Use Node.js 22 or newer. Run these commands in PowerShell from the repository folder.

```powershell
npm.cmd install
npm.cmd run dev
```

Open <http://127.0.0.1:4175/>. On macOS or Linux, use `npm` in place of `npm.cmd`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Builds the app and starts a local preview |
| `npm run dev:hmr` | Starts Vite with live updates during development |
| `npm run build` | Creates the static site in `dist/orbit/` |
| `npm run typecheck` | Checks the TypeScript project |
| `npm run test:math` | Checks the carousel curve, disc geometry, and swipe motion |
| `npm test` | Runs the Playwright playback, Library, settings, and mobile checks |

Build before running `npm test`. The test uses Chrome at the standard Windows installation path. Set `ORBIT_CHROME` to the Chrome or Chromium executable if it is installed elsewhere. The test starts its own preview on port 4185 unless `ORBIT_TEST_URL` is set.

## Controls

| Where | Action |
| --- | --- |
| DVD carousel | Drag or swipe left or right, or focus the carousel and press Left or Right |
| DVD carousel | Click a disc, or press Enter or Space on the focused carousel to open the player |
| Library cover stack | Scroll, swipe in either direction, or use the arrow keys |
| Now Playing | Select **Back to discs** to browse while the song continues |
| Wallpaper | Choose **Paper**, **Follow disc**, or upload an image |

Themes, wallpapers, and disc images are saved in the browser profile for the current site address. A different host or port uses a separate set of saved settings.

## Project structure

ORBIT uses React, TypeScript, Vite, Three.js, React Three Fiber, and Zustand. Playback uses the browser’s native audio element. IndexedDB stores user-selected images. The app builds to static files and runs without a backend.

| Path | What’s inside |
| --- | --- |
| [`src/components/`](src/components) | Carousel, Library, player, and wallpaper controls |
| [`src/three/`](src/three) | Disc geometry, textures, and WebGL materials |
| [`src/animations/`](src/animations) | Carousel layout, facing angles, and motion |
| [`src/data/`](src/data) | Track metadata and media paths |
| [`public/`](public) | Audio, artwork, and other static assets |
| [`tests/`](tests) | Browser and motion checks |

## Deploy to GitHub Pages

1. Prepare a catalogue with audio and artwork you have permission to publish. The local catalogue points to files in `public/audio/` and `public/textures/`. Update [`tracks.ts`](src/data/tracks.ts) and [`addedTracks.ts`](src/data/addedTracks.ts) to match the media you ship.
2. In the GitHub repository, open **Settings → Pages** and choose **GitHub Actions** as the publishing source.
3. Use the Vite deployment workflow. Set the install step to `npm install` and the artifact path to `dist/orbit`. For a site at `<username>.github.io/<repository>/`, set the build step to the command below and replace `YOUR-REPO-NAME` with the repository name.

   ```bash
   npm run build -- --base=/YOUR-REPO-NAME/
   ```

   Use `npm run build` for a site served from the root of its domain.

[GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Vite deployment guide](https://vite.dev/guide/static-deploy.html#github-pages)

## Credits

Created by **Sangam Kumar**. [LinkedIn](https://www.linkedin.com/in/sangam-kumar-7704ab2a8)

[DVD motion study](DVD_MOTION_STUDY.md) · [Library motion study](LIBRARY_REFERENCE_STUDY.md) · [Playback motion study](PLAYBACK_REFERENCE_STUDY.md) · [Artwork notes](ORBIT_ARTWORK.md)
