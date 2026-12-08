# Discover section reference study

The reference is the supplied screenshot and [BitChord's public landing page](https://bitchord.kushagrasingh.in/). In a Chromium browser scenario, REA reached the landing page and closed the temporary browser after observation. The public page's headings, link destinations and footer corroborate the screenshot. The local Playwright process could not load the external site because its network access was denied. Framework internals and the reference site's mobile interaction timing were outside this capture.

| Reference observation | ORBIT design decision |
| --- | --- |
| “Best New Songs” has compact artwork, left-aligned song and artist text, faint dividers, and several rows per horizontal column. | Track selection places four local tracks in each column. A play affordance and the active track indicator provide playback context. |
| “New This Week” shifts from dense rows to large square covers with two lines of metadata, exposing part of the next column. | Cover gallery uses the existing ORBIT art with perspective, a visible sleeve backing, and a pointer-responsive highlight. The rail remains scrollable with touch, trackpads, keyboard arrows, or explicit buttons. |
| Both rails sit on near-black surfaces with light titles, muted secondary text and small navigation arrows. | Discover uses an original near-black palette and a subdued mint accent. The styling is scoped to this section. |
| The reference is part of BitChord's public product page. The visible browsing links point to GitHub, and the page describes the artwork as illustration. | ORBIT uses the local track catalogue. Selecting a card opens the existing player and starts the matching file after the player entrance. |

In the supplied desktop crop, about five song columns fit across the width, with the rightmost column partly visible. Small track artwork is about 50 pixels square, while the cover rail uses roughly 260-pixel squares. Titles and credits stay on one line. The large gap between rails gives the covers a separate visual beat without adding a border or panel.

The carousel remains the first screen. Swipe up or choose **Discover** to reach the new section. The cover movement uses CSS perspective and honors reduced motion.
