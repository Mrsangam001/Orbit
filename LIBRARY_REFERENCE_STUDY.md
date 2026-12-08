# Library recording study

The supplied `Screen Recording 2026-12-05 044240.mp4` is 10.300 seconds at 1526 × 880. I sampled 18 positions across the clip and inspected three larger frames. The wrapper credits Awwwards and identifies the interface as the SIRUP 5th Anniversary Site. [Contact sheet](evidence/library-reference/contact-sheet.jpg)

| Time | What changes |
| --- | --- |
| 0.04–0.64 s | A release detail with a white side panel gives way to a dark stage. A vertical pile of square cases takes over the center. |
| 0.64–3.63 s | The pile moves vertically. Most cases stay almost horizontal, exposing readable spines and occasional top faces. The cases sit at slightly different angles, so their edges overlap unevenly. |
| 3.63–4.23 s | The cyan featured case rises, pivots toward the viewer and becomes the main surface. A nearby lower case stays visibly in perspective. |
| 4.23–5.43 s | The cover is upright and large, with its edges angled and a round action near its lower right. Cover colors spread into the background while oversized type sits behind the case. |
| 5.43–6.63 s | The cover gives way to stack browsing again. Spines pass more quickly and the darker backdrop returns. |
| 6.63–8.42 s | A different case turns upright. Large type changes with it, and the case later moves upward out of frame while the stack remains. |
| 8.42–10.22 s | The pile reappears and another cover rises and settles against a new palette. |

The video establishes the apparent perspective, visible case faces, transitions and timing ranges. It does not show the original renderer, source code, easing curves or whether every transition was triggered by a click, hover or scroll.

## ORBIT treatment

- The Library uses CSS perspective and separate cover, spine and edge faces for each album case. Its upright pose is designed around the large-cover moment shown in the supplied still.
- Mouse wheel, vertical dragging, arrow keys and step buttons browse the same cyclic stack. The active case stands up, neighboring spines remain in view, and the stage and title transition with the selection.
- ORBIT's own song artwork and colors drive the covers. A circular control plays or pauses the featured track, while the searchable song list retains direct playback.
- The stage and track list stack on phones. The Library respects reduced motion and uses no additional WebGL context.

[Desktop Library](evidence/library-reference/orbit-library.jpg) · [Mobile Library](evidence/library-reference/orbit-mobile.jpg)
