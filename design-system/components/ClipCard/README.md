# ClipCard
The unit of work: a 16:9 thumbnail, a meta line and a title, in a 3-column grid (2 under 760px, 1 under 520px).

- Meta reads format · my role · year ("Music video · drone operator · 2023"). Only verified roles: if a credit is unconfirmed, leave the role out.
- Title reads "Artist × Artist — Title".
- Hover or focus draws a 4px bar in the track colour along the thumb's bottom edge (0.5s), and after 180ms the first 12 seconds play muted over the still, fading in after 3s so player chrome never shows. On phones the card nearest mid-screen previews. Reduce Motion: no previews, no bar animation.
- Click opens the film in the page's player; inside a sandboxed frame it opens on YouTube.
- Thumbnails: 16:9, letterbox bars trimmed, no channel or page names in the image.
- The consumer provides the still, link, meta and title; an optional one-line description goes under the title in dim.
