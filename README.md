# Solaris 3D — Interactive Solar System Explorer

A visually stunning, fully interactive 3D Solar System Explorer built with **Three.js** and **Vite**. Explore the Sun, all eight planets, their moons, Saturn's rings, the asteroid belt, and a deep-space starfield in real time.

## Features

- **Realistic 3D Solar System** — glowing animated Sun, all 8 planets, Earth's Moon, Jupiter's Galilean moons, Saturn's rings, asteroid belt, starfield, and nebula particles.
- **Planet Selection** — click any planet to select it, highlight it, smoothly fly the camera to it, and view its astronomical data panel.
- **Camera Controls** — OrbitControls for drag-to-rotate, wheel-to-zoom, pan, touch gestures, plus a Reset Camera button.
- **Simulation Controls** — play/pause, adjustable simulation speed, reset to normal speed, toggle orbital paths, labels, starfield, and info panels.
- **Planet Navigation** — left-side planet list with search, Previous/Next navigation, and a search field.
- **Astronomical Information Panel** — classification, distance, diameter, orbital period, rotation period, moon count, temperature, and interesting facts for each planet.
- **Premium UI** — dark navy/black space theme, neon blue/purple accents, glassmorphism panels, smooth transitions, responsive layout.
- **Guided Tour** — automatically visits each planet in order.
- **Cinematic Mode** — slow auto-rotating camera.
- **Sound Toggle** — optional space-themed audio (disabled by default, no autoplay).
- **Responsive Design** — works on desktop, tablet, and mobile.
- **Performance** — optimized geometries, efficient animation loop, resource disposal, WebGL fallback message.

## Tech Stack

- HTML5, CSS3, JavaScript (ES6+ modules)
- [Three.js](https://threejs.org/) — 3D rendering
- [Vite](https://vitejs.dev/) — dev server and build tool
- [OrbitControls](https://threejs.org/examples/#misc_controls_orbit) — camera navigation

## Project Structure

```text
solaris-3d/
├── public/
│   ├── textures/
│   ├── audio/
│   └── icons/
├── src/
│   ├── components/
│   │   ├── LoadingScreen.js
│   │   ├── PlanetNavigation.js
│   │   ├── PlanetInfo.js
│   │   └── SimulationControls.js
│   ├── three/
│   │   ├── SolarSystem.js
│   │   ├── Sun.js
│   │   ├── Planet.js
│   │   ├── StarField.js
│   │   ├── AsteroidBelt.js
│   │   └── CameraController.js
│   ├── data/
│   │   └── planets.js
│   ├── styles/
│   │   └── main.css
│   └── main.js
├── index.html
├── package.json
└── README.md
```

## Setup & Usage

### Prerequisites

- Node.js (v16 or higher)
- npm

### Install dependencies

```bash
cd solaris-3d
npm install
```

### Run development server

```bash
npm run dev
```

Then open the local URL shown by Vite (typically `http://localhost:5173`).

### Build for production

```bash
npm run build
```

The output goes to `dist/`. Preview it locally with:

```bash
npm run preview
```

## Controls

| Action | Control |
|--------|---------|
| Rotate camera | Left-click + drag (or one-finger touch drag) |
| Zoom | Mouse wheel (or pinch) |
| Pan | Right-click + drag (or two-finger drag) |
| Select planet | Click a planet in the 3D view |
| Fly to selected planet | Click the planet again or use the "Focus" behavior on selection |
| Reset camera | Bottom toolbar → Reset Camera |
| Play / Pause | Bottom toolbar → Pause/Play button |
| Simulation speed | Bottom toolbar → Speed slider (0–5x) |
| Toggle orbits/labels/stars/info | Bottom toolbar checkboxes |
| Previous / Next planet | Left panel navigation buttons |
| Search planet | Left panel search field |
| Fullscreen | Top nav → Fullscreen button |
| Sound | Top nav → Sound toggle (off by default) |
| Guided tour | Top nav → Tour button |
| Cinematic mode | Top nav → Cinematic button |

## Browser Support

Works in any modern browser with WebGL support (Chrome, Firefox, Safari, Edge). A fallback message is shown if WebGL is unavailable.

## License

MIT
