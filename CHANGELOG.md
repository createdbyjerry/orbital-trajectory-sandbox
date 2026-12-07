# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-04

First tagged release. Brings the repo up to the createdbyjerry house standard. The prototype looks and behaves as before.

### Added
- `.github/workflows/ci.yml` and `pages.yml`: token check on every push and pull request, and deploys of `main` to GitHub Pages through GitHub Actions.
- `.editorconfig`, `.nojekyll`, `.nvmrc` (Node 24), `LICENSE` (MIT) and this changelog.
- `docs/screenshot.png` and `docs/og-image.png`, plus theme-color, Open Graph tags and an SVG favicon (Earth, dashed orbit, red spacecraft) on every page.
- A palette layer (`c-`), 3D scene tokens (`scene-`) for every scene color and light level, and size tokens, so CSS and the scene use tokens instead of raw values.
- Media overrides in `tokens.json`: a larger loader and tighter design system padding below 768px, and 0s motion for `prefers-reduced-motion`. Under reduced motion the Earth's idle spin, the Moon's drift and the loader's minimum wait also stop.
- Labels tied to every slider, `role="status"` on the banner and accessible names on the three views.

### Changed
- Restored the dotfiles the web upload stripped: `github/` → `.github/`, `gitignore` → `.gitignore`, `editorconfig` → `.editorconfig`.
- `deploy.yml` and `tokens-check.yml` → `pages.yml` and `ci.yml`, with the Node version from `.nvmrc`. Pages now publishes the repo as committed instead of rebuilding tokens.
- `package.json`: version 1.0.0; adds license, author, repository and homepage; Node `>=22`; standard `start` (http-server on port 8080) and token scripts.
- `tokens/tokens.json`: from W3C DTCG to the house `groups`/`media` format, with the standard prefixes (for example `--font-size-12` → `--fs-12`, `--letter-spacing-1-5` → `--ls-1-5`, `--z-index-panel` → `--z-panel`, `--breakpoint-mobile` → `--bp-mobile`, `--border-width-1` → `--size-border`, `--duration-base` → `--motion-base`).
- `scripts/build-tokens.mjs` replaced with the shared house compiler.
- Three.js: r128 global build from cdnjs → 0.187.0 ES module through an importmap. Lights use physically based intensities, textures are tagged sRGB, and growing lines reuse fixed buffers.
- JavaScript: classic scripts became ES modules with one entry per page.
- CSS: `main.css` and `loader.css` split into `base.css`, `components.css` and `app.css`; `design-system-guide.css` merged into `design-system.css`. Buttons use `.btn`, `.btn-primary` and `.btn-danger`.
- The design system page renders every token group straight from `tokens.json`, shows each component with the prototype's own classes and has no inline `style` attributes. The token reference shows each group as a table and fits a 360px screen.
- Textures: `assets/img/*.png` → `assets/images/*.webp` (1.5 MB → 340 KB).
- On desktop the Orbital Elements panel scrolls instead of sliding under the Simulation panel on short screens.
- README rewritten to the house template; placeholder URLs replaced.

### Removed
- `assets/js/design-system-guide.js` and the hand-written token lists on the design system page, which could drift from `tokens.json`.
- The version number in the prototype footer: versions live in git tags.

[1.0.0]: https://github.com/createdbyjerry/orbital-trajectory-sandbox/releases/tag/v1.0.0
