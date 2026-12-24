# EpisodeList
A dense, linkable list of podcast episodes: episode code in mono, title, guest underneath, date right-aligned.

- Grid 66px / 1fr / auto; rows at least 48px tall with 1px `line` dividers.
- Codes "S04 E01" in `timecode`, coloured `track-a1-text` (5.2:1+ in both themes).
- Dates are month and year ("Jul 2023"); inferred dates are noted in the source, not shown differently.
- Hovering a row turns its title `track-a1-text`. Each row opens the episode in the player.
