# Retro Racing

An endless 3D arcade highway racer built with Three.js and Web Audio API.

## Features
- **Dynamic Day → Noon → Sunset → Night Cycle**: Smoothly shifting skies, sun/moon position, stars, highway streetlamps, and car headlights.
- **4 Maps with Unique Climates**:
  - **Pacific Coast** — Clear Breeze
  - **Mojave Outrun** — Desert Dust
  - **Neo-Tokyo Rain** — Monsoon Rain & wet reflective asphalt
  - **Alpine Blizzard** — Snowstorm
- **7 Playable Vehicles**: Hatchbacks, superbikes, supercars, muscle coupes, city buses, semi-trucks, and Le Mans prototypes—each with unique 3D geometry, paint colors, and upgrades.
- **Diverse Highway Traffic**: Bikes, sedans, sports coupes, vans, buses, and semi-trucks.
- **Built-in Synth Radio**: Multi-track procedural synthwave music & engine/collision SFX via Web Audio API.

## Controls
- **Steer**: `A` / `D` or `Left` / `Right` Arrow
- **Accelerate / Brake**: `W` / `S` or `Up` / `Down` Arrow
- **Overdrive Boost**: `Space` or `Shift` (when Boost Charge is full)
- **Radio**: `M` or click `RADIO` on the HUD
- **Pause**: `P` or `Esc`
- **Quick Restart**: `R`

## How to Run Locally

Because the game uses ES modules (`<script type="module">`), it must be served over HTTP (not opened directly via `file://`).

### Option 1: Using Python (recommended)
```bash
git clone https://github.com/VYSAKHVINOD/Retro-Racing.git
cd Retro-Racing
python -m http.server 4173
```
Then open **http://localhost:4173** in your browser.

### Option 2: Using Node.js (`serve`)
```bash
git clone https://github.com/VYSAKHVINOD/Retro-Racing.git
cd Retro-Racing
npx serve .
```
Then open the local URL printed in your terminal.
