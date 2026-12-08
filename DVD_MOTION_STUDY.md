# DVD gallery motion and frontend study

## Sources

- The supplied MP4 is 1914 × 900, encoded in AVC, with 486 video frames at 30 fps and a 16.200-second video track. Chrome decoded the recording for the earlier frame review. I sampled the full clip at one-second intervals and the two browsing sequences at 100 ms intervals. This clip begins with the catalogue already visible. See [the timed recording study](MOTION_REPORT.md).
- Ravi Klaassens describes the reference as an independent A24 tribute built around a shelf of physical objects. The live HTML exposes structured film entries and an index. The prior browser capture shows a single tilted disc in the loading view and an overlapping, diagonal shelf in the resting view. [Live catalogue](https://a24.raviklaassens.com/) · [Creator’s case study](https://www.raviklaassens.com/work/a24) · [Captured opening](evidence/reference-preloader.png)
- The showcase includes a dedicated preloader-to-hero demonstration and lists Three.js, GSAP and Barba.js. The earlier browser network evidence contains Astro asset paths and a Three.js module. The new isolated browser retest was reset by the host before navigation, so initial timings still rely on the earlier capture and public showcase. [Showcase and technology credits](https://www.awwwards.com/sites/a24) · [Frontend and network evidence](RESEARCH_REPORT.md)

## Motion in the recording

| Time | Observation |
| --- | --- |
| 0–2 s | Visible discs move as one row. A right-hand disc travels down and left toward the selection. |
| 2–6 s | The shelf rests at an angle. Pointer movement and the short outline animation supply feedback. |
| 6.9–7.6 s | A longer gesture crosses several DVDs. Each disc keeps moving along the same arc as the selection changes. |
| 11.9–12.4 s | A disc travels from about 82% across and 26% down to about 51% across and 43% down. Most of the travel occurs near the beginning. |
| 12.6–13.4 s | The selection treatment finishes after the main motion. |

The later placement screenshot measures approximately 1885 × 736. Coordinates are estimated from the centers of the visible DVD holes and normalized to the crop.

| DVD slot | Reference x | Reference y | Fieldlight desktop canvas target |
| --- | ---: | ---: | --- |
| Two before | 7% | 68% | 8% across, 68% down |
| Previous | 26% | 60% | 25% across, 59% down |
| Selected | 50% | 45% | 50% across, 43% down |
| Next | 83% | 17% | 83% across, 17% down |

The previous discs are smaller, while the next disc is larger and intentionally cropped. On narrow screens Fieldlight spaces the neighbors wider so the central DVD and controls stay readable.

## Fieldlight implementation

- The opening waits for the first disc image to finish loading, then eases one tilted disc into position. The first right neighbor joins after about 415 ms, the first left neighbor after about 457 ms, and the opening reaches its resting layout after about 1.2 seconds of active animation time. Replay is available from the header. Browsing can interrupt the opening. Reduced-motion mode uses the flat artwork and skips the sequence.
- The WebGL stage draws a mesh with a hollow hub, separate front and reverse surfaces, and metallic shading. A rotated ellipse fits the visible hub positions; a nonlinear angle changes the spacing along the same curve. Dragging follows the pointer, short releases snap one slot, and longer releases can carry through multiple slots. The damped spring settles the shelf. Hovering a DVD traces two black lines around that disc over 330 ms. The lines retract when the pointer leaves.
- The left title and DVD position remain stable while the artwork moves. The bottom row offers large arrow controls, automatic browsing, flip, and a thumbnail index. The index uses a native modal dialog and returns to the shelf when a disc is selected. The accessible label announces keyboard navigation. Opening the index suspends automatic browsing.

Fieldlight uses its own artwork, typography, control layout, and DVD-only content. Its launch timings and spatial model are tuned reconstructions from the evidence. The capture cannot identify the exact device input, internal easing parameters, shader code, or first-visit timing.

## Verification

Five automated tests passed. Chrome browser scenarios verified the timed single-disc replay, the 1885-pixel desktop composition and black hover rings, wheel navigation, index selection, flipping, and the 360-pixel reduced-motion fallback. The browser reported no page exceptions in these scenarios.
