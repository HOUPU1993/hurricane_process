# Hurricane evacuation research: presentation site

Single-page site in the visual style of [Anatomy](https://github.com/HOUPU1993/anatomy): monochrome, isometric figures inside framed plates. Ready for GitHub Pages.

## Structure

```
index.html            page content (edit text directly)
assets/iso.css        Anatomy design tokens (dark + light)
assets/site.css       page layout
assets/site.js        theme, speaker notes, section keys, figure tours
figures/lib.mjs       shared figure helpers
figures/fig-*.mjs     one file per figure
kit/iso-kit.mjs       Anatomy drawing kit (MIT, see kit/LICENSE-anatomy)
build.mjs             rebuilds figures into index.html
```

## Editing

- **Text:** edit `index.html`. Each section is marked `<!-- ===== NN NAME -->`.
- **Figures:** edit `figures/fig-<name>.mjs`, then run `node build.mjs` (Node 20+, no dependencies). The build only replaces content between `<!-- fig:<name> -->` and `<!-- /fig:<name> -->`.
- **New figure:** create `figures/fig-foo.mjs` exporting a default `build()` function, add `<!-- fig:foo --><!-- /fig:foo -->` to `index.html`, and run the build.
- **Speaker notes:** `<aside class="note">` blocks are hidden; press **N** to show them.
- **Draft markers:** `class="todo"` shows a red TODO tag. Remove the class when the text is final.

## Presenting

Open `index.html` in a browser. J / K (or PageDown / PageUp) move between sections, T toggles light/dark, N toggles notes. Arrow keys step through a focused figure.

## Publishing to GitHub Pages

```sh
git init && git add . && git commit -m "Initial site"
git branch -M main
git remote add origin https://github.com/HOUPU1993/<repo>.git
git push -u origin main
```

Then in the repository: Settings → Pages → Deploy from branch → `main` / root.
