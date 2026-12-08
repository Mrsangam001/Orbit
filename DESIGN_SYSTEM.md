# Fieldlight Records design system

## Composition

An ivory paper surface carries an editorial track title, small catalogue details and a wide optical-disc shelf. The selected disc is centered. Neighbors run from lower left to upper right and grow in apparent size toward the right edge. The audio controls occupy a separate bottom strip so a swipe over the art cannot seek the song accidentally. The searchable tracklist offers a compact way to jump between releases.

## Colour and type

| Element | Value | Use |
| --- | --- | --- |
| Paper | `#f5f3ec` | Player, dialog and index |
| Ink | `#241f21` | Titles, primary actions and transport |
| Quiet ink | `#635d5a` | Artist credits and secondary information |
| Oxblood | `#8c3039` | Current position, focus rings and playback position |
| Rule | `#c6c0b5` | Hairline dividers |
| Transport surface | `#eeece3` | Audio controls |

The display stack starts with Instrument Serif and falls back to Georgia. Interface text uses Instrument Sans or Segoe UI; small catalogue labels use IBM Plex Mono or Consolas. Fonts resolve locally. The title scales to the viewport, with reduced tracking and compact leading. The narrow header uses a short Fieldlight wordmark while retaining its full accessible name.

## Artwork

Original photographic compositions and color treatments distinguish the Bhojpuri releases. Each disc combines a photographic field, a contrasting upper title band, circular microtype, a silver hub and a center cutout. Two fine contours mark the front selection. Selected labels switch between serif and block lettering. Imported audio receives a coloured, curved-line sleeve derived from its title and artist. A second import of the same title and credit recreates the same graphic. The flip reveals a procedural iridescent reverse.

## Interactions

The first disc settles into view from overhead. Tapping any visible disc starts that recording. A five-band audio meter and a subtle change in the optical reflection follow the music. Pointer and touch drags follow the user’s movement before settling. Horizontal trackpad swipes advance a single record per gesture. Disc hover responds to pointer position, and play, mute, flip, focus and selection have visible states. The import dialog provides a native file chooser and editable credits. It derives the proposed title from the filename, shows progress during persistence, and gives a readable failure if the browser cannot decode the recording.

## Accessibility and responsive behavior

The interface retains a skip link, logical document headings, labeled navigation, visible focus, a native range slider and a keyboard-operable modal. Changes to the current recording and search results are announced. The flat visual fallback preserves playback and the flip state. Tablet and phone sizes reflow the metadata and transport. The seek control spans a separate row on narrow screens. JavaScript-disabled pages expose official YouTube links for the 15 built-in releases.
