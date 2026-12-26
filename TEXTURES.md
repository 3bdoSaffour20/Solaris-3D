# Planet Textures — Solaris 3D

## Where to get textures

Download the free **2K** planet maps from
[SolarsystemScope Textures](https://www.solarsystemscope.com/textures/).

## Files to download

Place each file in `public/textures/` of this project:

| File on solarsystemscope.com | Save as in `public/textures/` | Used by |
|------------------------------|-------------------------------|---------|
| Sun                          | `2k_sun.jpg`                  | Sun     |
| Mercury                      | `2k_mercury.jpg`              | Mercury |
| Venus (atmosphere)           | `2k_venus_atmosphere.jpg`     | Venus   |
| Earth (daymap)               | `2k_earth_daymap.jpg`         | Earth   |
| Mars                         | `2k_mars.jpg`                 | Mars    |
| Jupiter                      | `2k_jupiter.jpg`              | Jupiter |
| Saturn                       | `2k_saturn.jpg`               | Saturn  |
| Uranus                       | `2k_uranus.jpg`               | Uranus  |
| Neptune                      | `2k_neptune.jpg`              | Neptune |

## How it works

- `src/three/Planet.js` loads `textures/<textureFile>` via `THREE.TextureLoader` and tags each color image as `THREE.SRGBColorSpace` (per the threejs-textures skill — untagged color images render washed out).
- `src/three/Sun.js` loads `textures/2k_sun.jpg` the same way.
- If a file is missing, each body falls back to a generated `DataTexture` so the app never breaks.
- Textures are disposed in `dispose()` to avoid GPU memory leaks.

## Notes

- The site's files are often ZIP archives (e.g. `2k_earth_daymap.tar.gz`). Extract the `.jpg` before placing it in `public/textures/`.
- The free 2K textures are plenty for this visual scale; higher-resolution packs work too — just rename the file to match the expected name above.
- No texture is required to run: the app renders fully with generated fallback textures.

## Texture mapping reference (in `src/data/planets.js`)

```js
textureFile: "2k_mercury.jpg",   // Mercury
textureFile: "2k_venus_atmosphere.jpg", // Venus
textureFile: "2k_earth_daymap.jpg",     // Earth
textureFile: "2k_mars.jpg",             // Mars
textureFile: "2k_jupiter.jpg",          // Jupiter
textureFile: "2k_saturn.jpg",           // Saturn
textureFile: "2k_uranus.jpg",           // Uranus
textureFile: "2k_neptune.jpg",          // Neptune
textureFile: "2k_sun.jpg",              // Sun
```
