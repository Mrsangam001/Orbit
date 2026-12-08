# A24 tribute website · Technical and visual research

Reference site: <https://a24.raviklaassens.com/>  
Investigation date: December 3, 2026  
Scope: public pages and browser behavior.

## Executive summary

Ravi Klaassens designed and developed an independent A24 tribute that presents a curated set of films and series as discs. The filmography is delivered as HTML. A WebGL scene turns the catalogue into a physical browsing surface while credits, reviews and links remain in the document. The project uses the same object to connect discovery, title details and related productions.

[Creator's case study](https://www.raviklaassens.com/work/a24) · [Awwwards case](https://www.awwwards.com/sites/a24) · [Official studio catalogue](https://a24films.com/films)

## Public route inventory

| Surface | Route or behavior | Public evidence |
| --- | --- | --- |
| Films | `/` | Twelve featured film links and a DOM record per film |
| Television | `/television` | Twelve series links and a DOM record per series |
| Details | `/production/<slug>` | Standalone pages with credits, imagery, a trailer trigger and related productions |
| Index | Shared in-page navigation | Title and year links in catalogue HTML |
| Trailer | Shared in-page overlay | Audio opt-in, play/pause, time and expand controls present in the document |
| Error page | Unknown URL | Custom 404 documented in the creator's case study |

Film slugs: `backrooms`, `the-invite`, `tony`, `marty-supreme`, `the-smashing-machine`, `the-brutalist`, `the-zone-of-interest`, `everything-everywhere-all-at-once`, `uncut-gems`, `hereditary`, `lady-bird`, `ex-machina`.

Television slugs: `hazbin-hotel`, `the-sympathizer`, `sunny`, `beef`, `the-curse`, `such-brave-girls`, `irma-vep`, `mo`, `dreaming-whilst-black`, `euphoria`, `ramy`, `random-acts-of-flyness`.

[Films](https://a24.raviklaassens.com/) · [Television](https://a24.raviklaassens.com/television) · [Film detail](https://a24.raviklaassens.com/production/ex-machina) · [TV detail](https://a24.raviklaassens.com/production/hazbin-hotel)

## Interaction and visual structure

- A sparse header switches category or opens the index. In the catalogue, the centered disc controls the adjacent credits and review excerpts. A gesture can move the physical row. Selecting the active disc opens a detail page.
- Fine divider rules, generously sized display serif titles and compact credit labels borrow from physical-media packaging. Awwwards lists black and `#F2F2F2`. Published visual inspection identifies PP Eiko, PP Neue Montreal and PP Museum. Stone gray appears on the details.
- The detail template uses a large title and tabular metadata, followed by a trailer still, synopsis and related production. Film duration and series episode count use different fields. Streaming and purchase destinations vary by title.
- The creator documents a mobile drag gesture, a film-to-TV handoff, a catalogue-to-detail transition, a preloader and a themed 404. The mobile composition shows fewer objects, while the main selection remains prominent.
- The index is a useful alternative to the spatial carousel. The entry gesture creates a discoverability cost for visitors expecting the wheel to scroll vertically. Keyboard and screen-reader coverage require runtime checks. Animorio and the Awards Site Teardowns article also flag the distinction between CSS reduced motion and continuous canvas motion.

[Creator's interaction demonstrations](https://www.raviklaassens.com/work/a24) · [Animorio teardown](https://animorio.com/en/journal/a24-how-its-made/) · [Published performance and accessibility teardown](https://rickcreates.com/r/2026-09-17-a24)

## Frontend and graphics

Awwwards names Three.js, GSAP and Barba.js. Independent teardown reports identify Astro and Lenis and report GSAP Observer, Flip, ScrollTrigger, SplitText and CustomEase. The browser-delivered HTML contains the catalogue, credit labels, review text and versioned WebP art on a Bunny CDN hostname. Pre-rendering is a reasonable explanation for the HTML payload. It is not possible to determine the creation-time CMS or private infrastructure from this evidence.

The published bundle analysis describes a group of disc meshes on a curved track. The offset from the active index determines the disc position and orientation, a damped spring settles the stack, and pointer velocity produces impulses. Thin meshes model separate front artwork, bevel, reflective rear and hub. Lighting and iridescent materials supply depth without complex character assets. The detail reveal is reported as a procedural SVG-compatible CSS clip path based on noise and a contour. That distinction matters because an apparent particle or liquid effect may originate in DOM clipping without a WebGL post-processing pass. Dedicated post-processing pipelines, original project files, and private authoring data remain unverified.

[Awwwards technology listing](https://www.awwwards.com/sites/a24) · [Independent implementation analysis](https://animorio.com/en/journal/a24-how-its-made/)

## Performance and testing boundaries

One published September run reported roughly 1.3 MB delivered with disc images as the largest transfer class, plus a longest main-thread task of 1,162 ms. These measurements use that author's configuration. The separate Animorio figures for graphics-library size may measure decoded script, so they should not be added to transfer bytes. The largest plausible costs are art decoding, shader startup and a continuously rendered canvas. A device profile, repeatable throttle and Chrome trace are necessary for attributing those costs precisely.

Browser evidence is recorded separately under `evidence/`. A completed navigation measures the automation step in that browser profile. LCP, INP, CPU profiles, field performance, infrastructure topology and CDN billing remain outside this study.

[Published performance run](https://rickcreates.com/r/2026-09-17-a24) · [Published bundle analysis](https://animorio.com/en/journal/a24-how-its-made/)

## Findings applied to Fieldlight Records

The supplied screenshot shows an active disc in front of a diagonal series of neighboring discs. Discs at the left appear smaller and lower; the next disc on the right extends beyond the viewport. The visible bore stays open to the paper background. Release credits remain stable while the central selection changes. The browser evidence shows keyboard navigation and the creator demonstrates the catalogue in motion. These observations informed the framing and interaction. The reference’s numerical spring parameters, exact camera calibration, texture sources and shader equations were not measured.

Fieldlight uses original annular geometry, a continuous drag offset, a damped snap, pointer tilt, raised hubs rendered with radial shading, and separate front and back materials. It turns the active object into a playable recording. The label, artist and playback source all follow one selection. To handle user-supplied music the player adds an accessible file dialog, native decoding, locally generated disc art and an IndexedDB library. Original textures and recordings ship with the app. The implementation does not need a loading gate or a film-trailer transition.

## Live REA browser observations

- Opened both main catalogue routes using an isolated Edge/Chromium session. Independently fetched all 24 published production URLs and confirmed that each returned its corresponding title heading. Runtime samples covered the main catalogues, Ex Machina detail and the custom 404.
- The gallery exposes its current position to assistive technology and lists Left/Right, Enter and Space shortcuts. The Index button changes to expanded and provides real title links. The accessibility snapshot repeated some labels, including the Films and Television links. The unknown-path view returned a 4xx document and a custom heading.
- The finished Films and Television samples each recorded 25 requests, all 2xx. Each contained one HTML document, one stylesheet, nine scripts, three fonts and eight images, plus three additional requests. The browser contacted the site origin, a Bunny CDN host for media and two Umami hosts for analytics. The desktop capture showed generated asset URLs under /_astro/ and local font responses, directly supporting the Astro and typography identification. The Ex Machina sample also contacted YouTube and offered external viewing and retail destinations.
- An early 1440 × 900 screenshot still showed the loader, one rotated disc and the projecting indicator. The longer run showed the full gallery. There were intermittent connection resets on separate first attempts. A single network trace cannot attribute those delays to the application or establish a median loading time.
- Document and accessibility captures show a main gallery group, live selection text and semantic links surrounding the canvas. Exact original shader source, original scene graph, build settings, content management, private API and backend infrastructure were not established.

### Evidence references

| Observation | REA evidence ID |
| --- | --- |
| Films at desktop width | ev_212cd1543354f468f36e83c7488e19388d951391acbf99625c2a09c51e103d8b |
| Television at tablet width | ev_5908caf862940d0559f93492d61991343f3530b20d2b3f193632995b777cef7d |
| Films at mobile width | ev_951c6a151491824df2625d2ecc1dc08620d4ca147706bf3104565dcedd62fe11 |
| Film detail | ev_00830482e418749ec20aa9ab598c7a0ab585019032487b368da54ac7a53aec06 |
| Error route | ev_5c086de668c44d92c14cc4c913075e2d39ff57aef398d0a161690dd541936bfe |
| Index expanded | ev_b234abfd155aa683d77e6296b2c625380e5bc4d21c51ece33eece8eec68d0ebb |

See [browser screenshots and retained evidence](evidence/README.md).

### Additional interaction and asset observations

The settled 1440 × 900 Films capture places the navigation near the top center and two review excerpts beneath the active disc. At 820 × 1180 the navigation sits in a bottom tray, with two reviews above it. At 390 × 844 the credits expand across the top and the adjacent disc peeks in from the right. Review excerpts do not appear in this phone capture.

The loaded asset names identify the Three.js module and rectangular area light support directly. Versioned font responses identify PP Eiko Regular, PP Neue Montreal Medium and PP Museum Regular. An XHR requested the Backrooms HTML detail from the catalogue view, consistent with prefetching. The site also requested an Umami analytics script and analytics send endpoint.

The ArrowRight interaction changed Backrooms to The Invite and updated the announced position to 2 of 12. The next Space action flipped that disc. Opening the Ex Machina trailer created a named dialog containing an iframe, playback controls and a 2:05 duration. The actions are reproducible from the retained REA evidence.

| Additional observation | REA evidence ID |
| --- | --- |
| Keyboard selection and disc flip | ev_b081ac98d3faf7821ccbbb36784137fcb4465400114f9333364c702cb8603331 |
| Trailer dialog | ev_0319ae0fc169fbd17506f14b8f553a22bd03205d596ff375a127cebade4d5071 |

## Close-up disc study

The later supplied close-up highlights the cutout, layered silver hub, photographic printing, upper title band and perimeter credits. The black contours mark the selection in the supplied image. Fieldlight translates them into fine reactive selection rings. Its overhead entrance, disc-click playback, audio-reactive accents and personal library are original music interactions. They were not observed as features of the A24 film site.


## Supplied motion recording

The later local screen recording was reviewed at 100 ms intervals around two transitions. The frame timings, observed arc and implementation decisions are in the [recording study](MOTION_REPORT.md).
