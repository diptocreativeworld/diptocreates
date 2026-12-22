# Timeline
The signature: a sticky multitrack strip under the top bar. Every section of the page is a clip on one of four tracks, positioned by where it sits on the page, and a red playhead follows the scroll with a live timecode.

- Tracks: V2 `track-v2`, V1 `track-v1`, A1 `track-a1`, A2 `track-a2`, each a `lane` 15px tall with `radius-1` corners.
- Segments rest at 55% opacity; the one in view is 100%. Clicking a segment scrolls to its section.
- Playhead: 2px `playhead` line with a triangle and a `timecode` label that flips side near the right edge.
- Under 900px it collapses to one 8px bar with no labels.
- Contrast: white segment labels fail on A1 (3.05:1) and A2 (3.9:1). They are decorative (the section headings carry the names), so the strip is `aria-hidden`.
