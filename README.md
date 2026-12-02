# Hurricane evacuation research: presentation site

Static single-page site (plain HTML, CSS and JavaScript, no build step). Open `index.html` directly or publish with GitHub Pages.

## Structure

```
index.html          all text: Home + Why / How / Where / What
css/main.css        layout and colours
js/core.js          router, steps, keyboard, animation loop
js/lib.js           palette and drawing helpers
js/data/geo.js      Florida base map + Hurricane Ian best track
js/anim/*.js        one animation per slide
```

| Part  | Slides | Animation file(s)                                   |
|-------|--------|-----------------------------------------------------|
| Home  | –      | `hero.js`                                           |
| Why   | 01–03  | `phases.js`, `model.js`, `vision.js`                |
| How   | 04–05  | `graph.js` (framework), `stream.js`                 |
| Where | 06     | `graph.js` (progress)                               |
| What  | 07–09  | `graph.js` (future), `events.js`, `tools.js`        |

## Editing

- **Text:** each slide is a `<div class="sub">` in `index.html`. Each `<li>` in `.pts` is one step; the animation reacts to the active step.
- **Animation ↔ bullets:** the canvas `data-anim` names the file; `api.step` is the active bullet index.
- **Framework nodes / project status:** the `FAM` list at the top of `js/anim/graph.js` (status 2 = tested, 1 = in progress, 0 = to explore).
- **Speaker notes:** `<div class="note">` per slide; press **N**.

## Presenting

→ / Space: next bullet, then next slide. ← back. 1–4 jump to Why / How / Where / What. H home. N notes. Hover a bullet to jump the animation to it.
