# Orbital Trajectory Sandbox

An interactive orbital mechanics sandbox for students and space fans: tweak the six classical orbital elements and watch the trajectory propagate in 3D, in an Earth-locked overview and on a ground track.

[![CI](https://github.com/createdbyjerry/orbital-trajectory-sandbox/actions/workflows/ci.yml/badge.svg)](https://github.com/createdbyjerry/orbital-trajectory-sandbox/actions/workflows/ci.yml)
[![Pages](https://github.com/createdbyjerry/orbital-trajectory-sandbox/actions/workflows/pages.yml/badge.svg)](https://createdbyjerry.github.io/orbital-trajectory-sandbox/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

![Orbital Trajectory Sandbox screenshot](docs/screenshot.png)

**Live demo:** https://createdbyjerry.github.io/orbital-trajectory-sandbox/
**Design system:** https://createdbyjerry.github.io/orbital-trajectory-sandbox/design-system/
**Token reference:** https://createdbyjerry.github.io/orbital-trajectory-sandbox/design-system/tokens.html

## Features
- **Six orbital-element sliders.** Semimajor axis, eccentricity, inclination, RAAN, argument of periapsis and true anomaly, with live periapsis and apoapsis altitudes.
- **Presets.** LEO, GTO, Molniya, GEO, polar and a suborbital impact trajectory, one click each.
- **Three synchronized views.** A free 3D camera, an Earth-locked overview and an equirectangular ground track with the sub-satellite point.
- **Live telemetry.** Orbit type (circular, elliptical, escape, impact), altitude, speed, apsides, eccentricity, semimajor axis, period and mission elapsed time.
- **Real physics.** The elements become a position and velocity, propagated with a 4th-order Runge-Kutta integrator under two-body gravity (μ = 398,600.4418 km³/s²). If the path meets the surface, the run ends in an impact.
- **Built for phones too.** At 768px and below (or a phone on its side) the app shows two views and an icon dock that opens one bottom sheet at a time, with drag to orbit and pinch to zoom. It respects `prefers-reduced-motion`.

## Quick start
    git clone https://github.com/createdbyjerry/orbital-trajectory-sandbox.git
    cd orbital-trajectory-sandbox
    npm start        # http://localhost:8080

Open `/` for the prototype, `/design-system/` for the design system and `/design-system/tokens.html` for the token reference. Use a server rather than opening the files directly: browsers block ES modules and the token fetch on `file://`. Needs a browser with WebGL.

## Design tokens
Edit `tokens/tokens.json`, run `npm run tokens:build`, commit both files.
CI fails if `tokens.css` is stale. `npm run tokens:watch` rebuilds on every save.

146 tokens in nine groups: palette (`c-`), semantic colors (`color-`), 3D scene (`scene-`), typography (`font-`, `fs-`, `lh-`, `ls-`), spacing (`space-`), radius (`radius-`), shadow and effects (`shadow-`, `blur-`), layout (`z-`, `bp-`, `size-`) and motion (`motion-`). `{name}` references compile to `var(--name)`, so `rgba({c-red-rgb}, 0.6)` follows the palette. Two media blocks enlarge the loader and tighten the design system page padding below 768px, and drop every `motion-` duration to `0s` for `prefers-reduced-motion`.

The 3D scene and the ground-track canvas can't use CSS directly, so `assets/js/main.js` reads the `scene-` colors and light intensities, and the `bp-` breakpoints, from `tokens.css` at runtime. Media queries can't read custom properties, so `assets/css/app.css` repeats the two breakpoint values: change them in both places.

## Project structure
```
orbital-trajectory-sandbox/
├── .github/
│   └── workflows/
│       ├── ci.yml                CI: npm run tokens:check on pushes to main and pull requests
│       └── pages.yml             Deploys main to GitHub Pages
├── assets/
│   ├── css/
│   │   ├── tokens.css            Generated from tokens/tokens.json. Don't edit
│   │   ├── base.css              Reset, page defaults, reduced motion
│   │   ├── components.css        Component library, shared by the prototype and the design system
│   │   ├── app.css               Prototype layout: view panes, floating panels, mobile dock and sheets
│   │   └── design-system.css     Design system and token reference page layout
│   ├── images/
│   │   ├── earth-texture.webp    Earth map (2:1), used on the globe and behind the ground track
│   │   ├── favicon.svg
│   │   └── moon-texture.webp     Moon map (2:1)
│   └── js/
│       ├── main.js               Prototype entry: scene, physics, ground track, UI and mobile dock
│       ├── loader.js             Page loader (percentage counter)
│       └── design-system.js      Design system entry: renders tokens from tokens/tokens.json
├── design-system/
│   ├── index.html                The design system: theme, every token group, components
│   └── tokens.html               Token reference: every token in a table, click to copy
├── docs/
│   ├── og-image.png              Link preview, 1200×630
│   └── screenshot.png            README screenshot, 1600×900
├── scripts/
│   └── build-tokens.mjs          Token compiler (--check, --watch), zero dependencies
├── tokens/
│   └── tokens.json               Design tokens: the single source of truth
├── .editorconfig
├── .gitignore
├── .nojekyll
├── .nvmrc
├── CHANGELOG.md
├── LICENSE
├── README.md
├── index.html                    The prototype
└── package.json
```

## Deploy
Pushing to `main` deploys to GitHub Pages through `.github/workflows/pages.yml`.

## Tech stack
Plain HTML, CSS and JavaScript (ES modules, no framework, no bundler). [Three.js](https://threejs.org/) 0.187.0 through an importmap from jsDelivr. The Earth and Moon fall back to procedurally drawn textures if the images can't load. Node 24 (see `.nvmrc`) only to build tokens and run the local server.

## Credits
- [Three.js](https://threejs.org/) (MIT), served by [jsDelivr](https://www.jsdelivr.com/).
- Orbital constants: WGS 84 Earth radius (6,378.137 km) and Earth's standard gravitational parameter.
- Earth and Moon halftone textures by Jerry Borunda.

## License
Code: [MIT](LICENSE). Art, 3D models and images: © Jerry Borunda, all rights reserved.
