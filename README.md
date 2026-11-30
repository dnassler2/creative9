# 16MM — Experimental Celluloid Study

A self-contained, zero-dependency generative art experiment built with HTML5 Canvas, CSS, and vanilla JavaScript. Inspired by experimental 16mm avant-garde cinema (Stan Brakhage, Norman McLaren, and Len Lye), it combines kinetic vertical bars, periodic organic colour washes, single-frame monumental typography, and real-time analog film emulation.

## Features

- **16mm Film Gate & Analog Emulation**:
  - Full-viewport (`100vw × 100vh`) responsive canvas with rounded 16mm film-gate corners and a soft radial vignette.
  - Procedural real-time film grain, subtle X/Y gate weave, vertical emulsion scratches, fleeting dust specks and micro-fibers, 24fps-cadence brightness flicker, and occasional archival grey background flashes.
- **Kinetic Vertical Bars**:
  - Full-height vertical lines oscillating smoothly across the frame with sine and cubic easing using `screen` blending.
  - **Auto Mode** (enabled by default) periodically shifts line width, line density, and line colour palette over time.
  - Curated, randomizable line colour palettes across multiple themes: *Black & White*, *Blue, White, Black & Greys*, and *Colourful Coherent*.
- **Periodic Colour Splashes**:
  - Occasional single-frame screen-filling colour blobs and multi-frame top-to-bottom evolving colour washes.
- **Monumental Single-Frame Typography**:
  - Full-height single characters (upright or rotated `±90°`) and words spelled out character-by-character on consecutive 24fps frames, alternating periodically between black and white.
- **Unobtrusive UI**:
  - Collapsible control drawer (hidden by default) and auto-hiding mouse cursor after 2 seconds of inactivity.

## Controls & Shortcuts

Click the corner toggle icon or press **`H`** to open the control panel.

| Control / Key | Description |
| :--- | :--- |
| **`H`** | Toggle the control panel |
| **`Space`** | Play / Pause |
| **`S`** | Save current frame as a PNG |
| **`A`** | Toggle Auto Mode (periodic line width & density shifts) |
| **`P`** | Randomize line colour palette within the selected theme |

### Sliders & Options
- **Evolution Speed** (`0.10x` – `3.00x`)
- **Splash Intensity** (`0%` – `150%`, default `150%`)
- **Line Density** (`0%` – `150%`, auto-shifting in Auto Mode)
- **Line Width** (`0.2x` – `8.0x`, auto-shifting in Auto Mode)
- **Line Velocity** (`0.10x` – `3.00x`, default `0.10x`)
- **Text Flash Freq** (`0%` – `200%`, default `65%`)
- **Grain & Weave** (`0%` – `200%`, default `200%`)
- **Line Palette Theme** (*Any Theme*, *Black & White*, *Blue, White, Black & Greys*, *Colourful Coherent*)

## Running Locally

No build step or external dependencies are required.

1. Open `index.html` directly in any modern browser, **or**
2. Serve the directory with a local static server:
   ```bash
   python3 -m http.server 8000
   ```
   Then open `http://localhost:8000` in your browser.

## Project Structure

- `index.html` — Viewport canvas and collapsible control panel markup
- `style.css` — Archival `#0a0a0a` styling, control drawer, and cursor auto-hide rules
- `script.js` — 24fps cadence engine, generative layers, analog film effects, and PNG export
