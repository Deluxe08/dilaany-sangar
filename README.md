# Dilaany Sangar — Portfolio

Plain HTML/CSS/JS. No build step, no npm, no frameworks. Code is about 60 KB, and photos (1.5 MB in total) only load when you scroll to them.

| File | What to edit |
|---|---|
| `index.html` | All text. Cards are near the top; the side-panel stories are the `<template id="d-...">` blocks at the bottom |
| `js/pcb.js` | The interactive PCB: each component's box, glowing nets and hover text |
| `js/main.js` | Gear background, side panel, scroll timeline, lazy YouTube player |
| `css/style.css` | Colors and fonts are at the top (`--yl` yellow, `--cy` cyan, `--vi` violet) |
| `img/` | Photos. Keep them under ~150 KB (900–1000 px wide JPG). Hero photo is `img/me.png` (background removed; the bottom fade is done in CSS) |

**Add a card that opens the side panel:** give the card `data-d="xyz"` and add a `<template id="d-xyz">` with the story.
**Add a video:** put `<div class="yt-embed" data-yt="VIDEO_ID"></div>` in a template. Only the thumbnail loads until someone clicks it.

## Preview locally
```
python -m http.server 5173
```
Then open http://localhost:5173. Double-clicking `index.html` won't work, because the JS modules need a server.

## Publish on GitHub Pages
1. On github.com, create a repo named **`<your-username>.github.io`**. The site will be served at `https://<your-username>.github.io`.
2. In this folder:
   ```
   git init
   git add .
   git commit -m "Portfolio v2"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-username>.github.io.git
   git push -u origin main
   ```
3. In the repo, go to **Settings → Pages → Source: Deploy from a branch → `main` / root**. The site goes live in about a minute.

To update later: `git add . && git commit -m "update" && git push`.
