# Recording study and disc motion

Source file `Screen Recording 2026-12-03 203809.mp4`, decoded locally in Chrome at **1914 × 900**, duration **16.200 seconds**. I sampled the full recording at one-second intervals, then examined **6.1–8.3 s** and **11.0–13.9 s** at 100 ms steps. The timestamps and hub positions are visual estimates from sampled frames. The recording starts mid-browse, so it cannot establish the first-load timing or the input device.

| Sample | Observation |
| --- | --- |
| 0–2 s | The discs translate together. The right-hand neighbors enter high and at a larger apparent scale, then travel toward the center as the catalogue moves. |
| 2–6 s | The selected disc and metadata settle. The adjacent discs stay angled. The outline comes and goes as the pointer crosses the discs. |
| 6.9–7.6 s | A faster pass crosses several releases. Their hubs follow the same diagonal arc. No disc resets to the top when its title becomes active. |
| 11.9–12.4 s | The right-hand disc glides down and left. Its hub starts around 82% of the viewport width and 26% of its height and ends close to 51% across and 43% down. Movement is strongest early and slows near the center. |
| 12.6–13.4 s | The title and fine contours appear as the composition settles. |

Fieldlight now moves every disc on the same curved path and interpolates its angle and scale continuously. A damped spring brings the shelf to rest. Short swipes select one disc, while longer flicks carry momentum. A cursor ray intersects the disc surfaces to identify what is under the pointer. The hover cue shows that song’s title and the click opens that release. The selection outlines draw in during settling. The lead disc has an overhead entrance on initial load, based on the requested arrival behavior. Looping in both directions and optional automatic browsing are Fieldlight behaviors.

The numerical timing and coordinates above describe the visible recording. The player uses original graphics, its own camera layout, and its own playback controls.
