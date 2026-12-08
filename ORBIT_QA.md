# ORBIT verification

## Motion evidence

The original screen recording is a 1914 × 900 AVC recording with 486 frames at 30 fps. Its browsing motion was previously sampled at 100 ms intervals. ORBIT takes the six supplied normalized anchors from the brief as calibration and builds a continuous cubic Hermite rail through them. [Source motion study](DVD_MOTION_STUDY.md)

## Automated checks

- The math suite checks the six desktop anchors and continuity, forward-facing quaternion interpolation, raycast passage through the physical center hole, and position handoff during an interrupted snap.
- Playwright verified WebGL rendering and settled artwork, selection on drag or touch, synchronized film information, index selection, film notes, first and last boundaries, and absence of page exceptions, console errors, and horizontal page overflow. The desktop interaction scenario also checks real DVD hover and selecting a neighboring disc by clicking it. The mobile scenario sends Chromium touch events. A separate reduced-motion check exercises the flat fallback and next-film control.
- These were Chromium browser runs. Performance limits were exercised with adaptive DPR, demand-driven frames, and viewport-dependent geometry. Sustained 60 FPS on physical desktop GPUs remains unmeasured.

## Captures

| Viewport | Screenshot |
| --- | --- |
| 1914 × 900 | [Reference resolution](evidence/orbit/1914x900.jpg) |
| 1920 × 1080 | [Full HD](evidence/orbit/1920x1080.jpg) |
| 1440 × 900 | [Desktop](evidence/orbit/1440x900.jpg) |
| 1366 × 768 | [Compact desktop](evidence/orbit/1366x768.jpg) |
| 768 × 1024 | [Tablet](evidence/orbit/768x1024.jpg) |
| 390 × 844 | [Phone](evidence/orbit/390x844.jpg) |

The [swipe recording](evidence/orbit/swipe.webm) captures a real scripted drag of the desktop catalogue and its settling animation. The capture comes from Chromium screencast frames re-encoded to WebM. It is a visual interaction artifact rather than a frame-rate benchmark.
