# Dipto Creates

Cinematic portfolio for Farhan Masud Dipto. Static HTML, CSS and JavaScript; serve `dist/` as the document root. No build dependencies.

The site is an editorial portfolio: hero, selected-work index, case studies (Qinetic Network; ChefOnline, Salik & Co and ARTA; Slick Marketing; The Interrogation), the five material studies, services, about and contact.

- `dist/index.html`: page content. Films open in an in-page player (YouTube via youtube-nocookie, Google Drive via `/preview`) and fall back to a normal link.
- `dist/assets/work/`: local thumbnails for client and film work.
- `dist/assets/materials/`: material-study films and posters (also used for the hero loop).
- An Awtomatig slot is reserved as the first index item in an HTML comment in `index.html`.

The previous scroll-scrubbed "material worlds" hero has been replaced; it remains in git history (commit f0dc30f).

Current preview: https://dipto-creates-material-worlds.fmasud4479.chatgpt.site/

Custom domain diptocreates.com is attached in Sites but DNS and TLS validation remain pending. Hosting is managed through Sites; pushing to this repository does not automatically deploy it. AI-assisted imagery and motion are included as personal concept studies.
