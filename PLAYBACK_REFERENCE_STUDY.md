# Playback recording study

Source: `Screen Recording 2026-12-05 042811.mp4` supplied by the user. The visible credit names Arvin Leeuwis and identifies the interface as a J Dilla `Donuts` anniversary tribute. Chrome decoded a 10.967-second video at 1526 × 866. I sampled 17 positions spanning 0.04–10.89 seconds, then inspected three larger frames for material, type and interface details. [Contact sheet](evidence/playing-reference/contact-sheet.jpg)

## What the recording shows

| Approximate time | Observation |
| --- | --- |
| 0.04–2.07 s | A wide image plane passes in front of an oversized dark record. Its perspective and apparent width change as it moves from left of center to the right. The next title begins to appear by 0.72 s and is readable by 1.40 s. |
| 2.75–4.11 s | Image planes move toward the sides and nearly disappear edge-on. The center label stays distinct against the grooved playing surface. A broad highlight makes the grooves visible on the upper left. |
| 4.11–4.79 s | The center label, surrounding imagery and title change. The big title occupies the lower center and can wrap to two lines. |
| 5.46–6.82 s | The next title fades in as the images change. Both flanking panels remain visibly tilted. |
| 7.50–8.85 s | The record tips close to edge-on at about 8.17 s. By 8.85 s it faces forward again with a different label, while a wide image passes near its front. |
| 9.53–10.89 s | The panel continues its sweep and crosses more of the record face. The title begins changing again near the end. |

In the middle sample, the record spans about half the frame width and its spindle sits near 51% of frame width and 45% of frame height. The title crosses its lower portion, with a dark falloff behind it. The rim and grooves catch warmer light on the left, while the right side of the stage has a cooler cast. A small playback action and a compact readout sit below the title. The credit strip and green resource button are visible over the recording and belong to its presentation wrapper. The recording is visual evidence. It does not expose the original rendering stack, shader code, assets, track-change inputs or exact easing.

## ORBIT implementation

- The player uses a real annular Three.js mesh with a grooved material and a center label made from the selected ORBIT artwork. Its hole remains open.
- Three curved panels carry the previous, current and next track artwork. They follow an ellipse in depth, turn edge-on at the sides and can pass in front of the record. These are still ORBIT images animated in 3D; they do not use the reference video or its footage.
- The record and panels move in sync with the playback state. Pause freezes their rotation, and track changes update the center label, imagery and title automatically. The existing disc-selection cue completes before playback starts.
- The title is centered below the spindle. Playback, seek, volume, and the up-next action stay available in the bottom console. Narrow screens stack the console controls. Reduced motion and unavailable WebGL use a disc and flanking artwork rendered in CSS.
