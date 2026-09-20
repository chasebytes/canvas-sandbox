# Canvas Sandbox

A visual workshop for exploring the HTML Canvas API and growing a reusable JavaScript library for drawing, animation, geometry, input, and procedural generation.

**[Explore the live site →](https://chasebytes.github.io/canvas-sandbox/)**

Canvas Sandbox is a portfolio project built with vanilla JavaScript, native ES modules, HTML, and CSS. It runs directly on GitHub Pages with no framework, bundler, install step, or runtime dependencies.

## Experiments

### [Interactive flow field](https://chasebytes.github.io/canvas-sandbox/)

The landing page is itself an experiment. Move the pointer through the background to disturb the particles and their persistent trails.

**Demonstrates:** procedural motion, pointer interaction, additive blending, responsive canvas sizing, and animation lifecycle management.

### [Orbital demo](https://chasebytes.github.io/canvas-sandbox/src/pages/demo.html)

A stylized, data-driven model of the solar system. Hover over a planet to inspect its profile and adjust the time scale to change the simulation speed.

**Demonstrates:** scene composition, hit testing, canvas-to-DOM interaction, responsive layouts, and animation driven by structured data. Orbital periods are relative, distances use logarithmic scaling, and planet sizes are illustrative rather than physically scaled.

### [Snake](https://chasebytes.github.io/canvas-sandbox/src/pages/snake.html)

A complete retro arcade game with keyboard and touch controls, scoring, acceleration, pausing, and restart behavior. Steer with the arrow keys, WASD, or the on-screen D-pad; use Enter, Space, or the Start/Pause button to control the game.

**Demonstrates:** grid-based gameplay, fixed-step movement, input-state tracking, collision handling, and UI feedback driven by scene state.

### [Labyrinths](https://chasebytes.github.io/canvas-sandbox/src/pages/labyrinths.html)

A seeded maze generator that treats construction as the performance rather than revealing only the final result. Choose recursive backtracking, randomized Prim's, or randomized Kruskal's; configure the grid and seed; then pause, resume, accelerate, or instantly finish the build.

Completed mazes can include entrance and exit openings and be exported as PNG or SVG. A print view supports saving to PDF through the browser. Canvas and export rendering share the same wall geometry, so the generated result stays consistent across formats.

**Demonstrates:** incremental algorithms, deterministic generation, playback orchestration, disjoint-set construction, shared rendering geometry, and browser-native export.

### [Wireframe Rendering](https://chasebytes.github.io/canvas-sandbox/src/pages/wireframe.html)

Open or drop an ASCII/binary STL or polygon OBJ to explore its wireframe. A generated torus knot is available as a sample. Drag to orbit, Shift/right-drag to pan, and scroll to zoom. Touch supports one-finger rotation and two-finger pan/pinch; focused keyboard controls and view buttons provide alternatives.

The viewer uses this project's own geometry classes and WebGL controller. It renders all unique edges in an orthographic X-ray view: STL triangle edges and OBJ polygon boundaries, without materials or textures. Files are parsed locally in a worker and never uploaded or saved. Imports are limited to 16 MiB, 50,000 faces, 150,000 vertices, and 150,000 unique edges; invalid coordinates, missing vertex references, and faces with repeated vertices are rejected. WebGL 2 is required.

**Demonstrates:** mesh parsing, existing `MeshGeometry` / `Face` / `Edge` reuse, GPU line rendering, orbit controls, worker isolation, and graphics-context restoration.

## Run locally

Serve the repository root with any static HTTP server. For example, with Python 3:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Then open [localhost:8000](http://localhost:8000). Use HTTP rather than opening the HTML files directly so the browser can load the ES modules correctly.

## How it is organized

The project separates reusable browser primitives from showcase-specific scenes and page wiring:

```text
index.html              Landing page and experiment index
main.js                 Landing-page flow-field setup
styles.css              Shared site styling
src/
  library/
    canvas/             Canvas lifecycle, sizing, stages, and export helpers
    geometry/           2D and 3D geometry primitives
    input/              Keyboard and pointer state tracking
    math/               Seeded random-number helpers
    maze/               Maze models, generators, drawing, and SVG serialization
    wireframe/          STL/OBJ import, mesh preparation, orbit camera, GPU line scene
    index.js            Public library surface
  demo/                 Experiment scenes, renderers, and domain data
  pages/                HTML, styles, controls, and page-level integration
tests/
  demo/                 Maze and solar-system behavior
  input/                Keyboard-tracker behavior
  wireframe/            Mesh imports, normalization, and camera behavior
```

The ownership chain is intentionally small:

1. A page module creates a scene and connects its DOM controls.
2. `Canvas2DStage` connects that scene to a `Canvas2DController`.
3. The controller owns sizing, device-pixel-ratio scaling, frame timing, and the animation loop.
4. The stage forwards `update`, `render`, and `resize` calls, then coordinates cleanup on `pagehide`.

Scenes only require `render`; they can add `update`, `resize`, and `dispose` when needed. Wireframe Rendering uses `WebGLCanvasStage` and `WebGLCanvasController` instead. Its stage renders on demand and calls scene `initialize` to create or restore GPU resources. `OrbitControls` changes the camera, then requests a frame. Imports return the existing `MeshGeometry` type; `prepareWireframe` caches normalized positions and unique edges without changing the source mesh.

Good starting points are [the landing-page composition](main.js), [Canvas2DStage](src/library/canvas/Canvas2DStage.js), and [SnakeGame](src/demo/SnakeGame.js).

## Reusing the library

Public modules are re-exported through `src/library/index.js`. Most APIs can be imported directly into another browser module without page-specific dependencies.

For example, maze generators expose incremental `step()` calls for animation while remaining independent of the canvas:

```js
import { Prim, mazeToSvg } from './src/library/index.js';

const maze = new Prim({ columns: 36, rows: 24, seed: 'ariadne' });

while (!maze.done) {
  maze.step();
}

const svg = mazeToSvg(maze, { openings: true });
```

Entrance and exit openings are presentation options; they do not mutate the generated maze. SVG serialization is DOM-independent, while PNG encoding and the print workflow use browser APIs.

## Tests

Run the test suite with Node.js:

```sh
node --test
```

`npm test` invokes the same command when npm is available. The suite uses Node's built-in test runner and covers:

- keyboard state, repeat handling, reset, and disposal;
- solar-system ordering and Earth-relative data baselines;
- maze connectivity, acyclic structure, boundaries, and invalid dimensions;
- seeded reproducibility and playback independence;
- consistent wall geometry across canvas and SVG output; and
- export openings without mutation of maze state; and
- STL/OBJ import, invalid-file handling, geometry preservation, and orbit-camera behavior.

Visual rendering, responsive behavior, downloads, and full gameplay are verified interactively in the browser.

## Project status

Canvas Sandbox is an evolving collection of experiments and a growing shared library. The current showcase includes the flow field, orbital demo, Snake, Labyrinths, and Wireframe Rendering. `drawing.html` remains a placeholder for a future experiment.

## License

[MIT](LICENSE) · Copyright © 2026 Chase Wille
