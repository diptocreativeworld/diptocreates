# Farhan Dipto

The edit suite: picture and sound on one timeline.

This is the design system of **farhan-dipto.vercel.app**, the portfolio of Farhan Dipto, a director, editor and drummer in Dhaka. It is built from the live site's code (`v2/` in diptocreativeworld/diptocreates) and is separate from the Dipto Creates brand system: different palette, different type, different idea. Use this one for anything that extends the Farhan Dipto portfolio; use Dipto Creates for Dipto Creates work.

## The idea

The page is an edit timeline. A program monitor sits at the top, a multitrack strip stays pinned under the top bar, and every section is a clip on one of four tracks. A red playhead follows the scroll and reads out a timecode, one frame per pixel at 24fps. Everything else in the system is quiet so that the timeline, the thumbnails and the work carry the colour.

| Track | Token | Holds |
|---|---|---|
| V1 | `track-v1` indigo | Picture: the feature, music videos, documentaries |
| V2 | `track-v2` magenta | Brand films, stills and aerials, about, milestones |
| A1 | `track-a1` ochre | Talk: podcasts and the 80+ episode count |
| A2 | `track-a2` teal | Sound: drums, live sets, recording credits |
| — | `playhead` red | The playhead, live timecodes, the one primary button, focus |

## Content fundamentals

- **First person, plain and specific.** "I directed and edited it." "I edit like a drummer because I am one." No agency voice, no superlatives.
- **Section headings are "Label: one claim".** "Sound: I edit like a drummer because I am one." "Talk: more than 80 podcast episodes, supervised and engineered."
- **Credits are exact or absent.** A clip's meta line reads format · my role · year. If a role is not verified by a published credit list or by Farhan himself, leave the role out rather than guess. Never invent results, views or awards.
- **Titles follow the release:** "Artist × Artist — Title". Episode lists use "S04 E01".
- **Names:** always "Farhan Dipto". Collaborators are named as credited (Partho Sheikh, Shahriar Ahmed).

## Visual foundations

**Colour.** Two neutral grounds alternate band by band: `bg` and `bg-2`. Text is `ink`; supporting text is `dim`; dividers are `line`. The four track colours appear only where they mean a track: timeline segments, the 3px rule over a track heading, the hover bar on a thumbnail, mono years in a credit list, one big numeral. `playhead` red is a signal, never decoration. Light and dark themes follow the visitor's system setting.

**Type.** Archivo, a variable grotesque with a width axis, does all the talking: condensed (wdth 70–78) and heavy for display and headings, normal width for reading. IBM Plex Mono at 500 is only for timecodes, years, episode codes and track labels, always with tabular figures. Both load from Google Fonts.

**Layout.** One column of bands, content max `page-max` 1240px, gutters clamp 16–48px. Clips sit in 3-column grids with `space-5` / `space-6` gaps. Lists are hairline-ruled, never boxed. Corners are nearly square: 2–6px.

**Imagery.** Real stills from the films, 16:9, with letterbox bars trimmed. Aerial and photo work goes in a tight 6px-gap grid with one image doubled. No stock, no channel or page names burned into images, no decorative illustration.

**Motion.** Motion is tied to the edit metaphor: the playhead moves with scroll; a thumbnail draws its track-colour bar on hover; films preview their first 12 seconds silently on hover (or mid-screen on phones), fading in after 3 seconds. Under Reduce Motion nothing previews and transitions are off.

## Iconography

None. The site uses words, timecodes and colour instead of icons: "Play film", "Copy", "Watch ↗". There is no logo or mark; the name is set in Archivo at 750 weight, wdth 118, in the top bar.

## Accessibility

Every text pair meets WCAG AA (4.5:1) in both themes, measured on the live site on 24 December 2026. The bright track colours stay for fills, rules and markers; text uses a text-safe twin.

| Use | Token | Lowest ratio |
|---|---|---|
| Episode codes, hovered episode title | `track-a1-text` | 5.2:1 |
| Credit and milestone years | `track-*-text` | 4.5:1 |
| Playhead timecode | `playhead-text` | 5.3:1 |
| Primary button, Play film chip | `button-red` with white | 5.2:1 |
| Labels on ochre and teal segments | `label-dark` | 4.7:1 |

The 80+ numeral stays in `track-a1` because it is display size (64px and up), where 3:1 is the rule.

## Components

Button, ProgramMonitor, Timeline, TrackHeading, ClipCard, EpisodeList, CreditRows, Milestones, ToolChips. They are CSS classes in `components/bundle.css` scoped under `.fd`; there is no JavaScript bundle. The site's player dialog, preview script and scroll timecode live in `v2/script.js` in the repository.
