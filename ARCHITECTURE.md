# Fieldlight Records architecture

## Structure

```text
src/
  pages.mjs        Static document templates and import dialog
  catalogue.mjs    Built-in recordings, display helpers and URLs
  app.mjs          Selection, playback, gestures and accessible controls
  stage.mjs        WebGL mesh, shaders, textures and animation
  physics.mjs      Wrapping, bounds and critically damped spring
  levels.mjs       AudioContext analyser and reactive transport meter
  import-audio.mjs File detection, browser decode and PCM AIFF conversion
  library.mjs      Local audio validation, storage, artwork and index entries
  styles.css       Player, index, dialog and flat-disc rendering
scripts/
  build.mjs        Build pages and artwork into dist/
  serve.mjs        Loopback static preview with byte-range support
  lint.mjs         Syntax and whitespace checks
media/             Original source artwork, paper texture and favicon
tests/             Node integration tests and Playwright scenarios
evidence/          Reference research and browser QA
dist/              Deployable documents, images and ES modules
```

## Document and audio flow

The build generates home, tracklist, 15 track pages and a 404. The initial page contains the current track, an official release link and a CSS-rendered row. ES modules enhance those controls, attach gesture handling, then lazily start WebGL when motion is allowed. DOM metadata remains selectable and readable. The transport uses one HTML audio element. Selection updates its source, background texture, accessible status, document title and URL together. A monotonic revision prevents a stale playback rejection from changing the current track’s UI.

The catalogue cursor can pass either end of the array. Modulo indexing selects the recording while a fractional position drives the scene. Drag moves the row continuously. Release chooses a neighbor once the horizontal threshold is crossed. Vertical gestures retain normal page scrolling. The spring eases from release position to the selected slot. Reduced-motion mode preserves the same controls on a static shelf.

## Scene

Each mesh has a front annulus, a rear annulus and two cylindrical edge walls, subdivided into 144 segments. A vertex shader rotates positions and normals and applies perspective. Neighbors change size, horizontal separation, height and depth. A separate damped vertical spring brings the first disc down from above and gives later selections a smaller settling movement. A click ray intersects transformed disc planes and selects the nearest face under the pointer. Pointer movement tilts the selected disc. The reverse action rotates its mesh through half a turn. Front labels combine artwork and type into 768-pixel canvas textures. A fragment shader generates metallic and angle-dependent interference colours. The scene skips invisible frames, stops when settled and paused, reacts to musical energy during playback, and limits drawing-buffer density and overall pixels. Uploaded cover images are generated locally. On context loss the DOM shelf is shown and context restoration rebuilds GPU resources.

## Personal library

IndexedDB database `fieldlight-records`, version 1, has one object store `songs`. Each record contains `localId` (UUID primary key), `addedAt` (epoch milliseconds), title, artist, media duration in seconds, original audio Blob, JPEG cover Blob and display colour. An optional linkedSlug lets a locally stored file take over playback on a catalogue disc. Its existing URL and slot remain usable, and other browser profiles continue to show the official player. The ingestion form waits for readable browser media metadata, generates artwork, and commits the complete record in one transaction. An imported song joins the player upon a successful commit. On later visits the library restores records in insertion order. Blob URLs are scoped to the document. Search and selection use the same combined collection.

## HTTP and deployment

Initial public requests retrieve static documents, images and scripts. A catalog disc opens a visible YouTube video frame and preserves a direct release link. Local imports play through the page audio element. Native media loading can request byte ranges. The preview supports GET, HEAD, 206 and unsatisfiable-range responses. Personal tracks use same-origin IndexedDB plus document-owned Blob URLs. This architecture needs no application API, server database, accounts or credentials. Host the build at a domain root with HTTPS and directory-index support.

The preview binds to loopback. Its content policy permits same-origin content, YouTube’s privacy-enhanced iframe and media/image Blob URLs for local files. The server validates paths and methods, sets nosniff, and restricts framing and embedding. Dynamic titles and artist names enter the interface through DOM text properties. Browser clearing, a changed origin, or private browsing can remove access to local recordings. Users keep their original audio files.

## Audio-reactive accents

A browser AudioContext is armed from the play gesture. Its analyser measures five frequency bands from the audio element. A compact meter and the selected disc’s highlight follow the recording at a maximum sample rate of 30 visual updates per second. The animation suspends when the page is hidden, the transport pauses or reduced motion is requested.
