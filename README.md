# Canvas Sandbox

A visual workshop for exploring the HTML Canvas API and building a reusable JavaScript library for drawing, animation, geometry, and input. This portfolio project pairs interactive browser experiments with the code that supports them.

**[Explore the live site →](https://chasebytes.github.io/canvas-sandbox/)**

Built with vanilla JavaScript, native ES modules, HTML, and CSS. The site runs directly on GitHub Pages with no framework, bundler, or runtime dependencies.

## Explore the experiments

| Experiment | What to try | What it demonstrates |
| --- | --- | --- |
| [Interactive flow field](https://chasebytes.github.io/canvas-sandbox/) | Move your pointer through the landing page to disturb the particles. | Procedural motion, pointer interaction, additive blending, and persistent trails. |
| [Orbital demo](https://chasebytes.github.io/canvas-sandbox/src/pages/demo.html) | Hover over a planet to inspect its profile, then adjust the time scale. | Data-driven animation, hit testing, responsive composition, and canvas-to-DOM interaction. |
| [Snake](https://chasebytes.github.io/canvas-sandbox/src/pages/snake.html) | Steer with arrow keys, WASD, or the on-screen D-pad. Use Enter or the Start/Pause button to start, pause, resume, or restart after game over. | Grid-based gameplay, timed movement, keyboard state tracking, and score/state feedback. |

The orbital demo uses the eight planets' relative orbital periods, with logarithmic distance scaling and illustrative planet sizes. It is a stylized visualization; its data source is credited on the demo page.

The [Labyrinths](https://chasebytes.github.io/canvas-sandbox/src/pages/labyrinths.html) experiment builds seeded mazes with recursive backtracking, randomized Prim’s, and randomized Kruskal’s. Choose an algorithm, rows, columns, and seed, then watch it carve and retrace its path. Build speed, pause/resume, and instant completion control playback without changing the resulting maze. The generators run independently of the canvas: backtracking uses an explicit stack, Prim’s grows an edge frontier, and Kruskal’s joins disjoint regions. Each has its own construction highlights. Optional entrance and exit openings appear on the canvas and in exports. Completed mazes can be downloaded as PNG or SVG, or opened in a print view to save as PDF through the browser. Exports use clean walls on white without animation overlays.

## Design and structure

The experiments share infrastructure while keeping their own behavior and presentation. A page creates a scene, connects its controls, and hands the scene to a `Canvas2DStage`.

- **Canvas lifecycle:** `CanvasController` owns the animation loop, frame timing, and canvas sizing. `Canvas2DController` adds the 2D context, drawing defaults, and clearing behavior.
- **Scene composition:** `Canvas2DStage` connects a scene's required `render` method and optional `update`, `resize`, and `dispose` methods to the controller. It observes size changes and coordinates cleanup.
- **Display sizing:** Controllers account for device pixel ratio so scenes can draw in logical coordinates while using a sharper backing buffer.
- **Reusable input and geometry:** Keyboard and pointer trackers expose input state; geometry modules provide vectors, bounds, shapes, and mesh primitives independently of the demo pages.
- **Page integration:** Page modules connect scene callbacks to HTML controls and dispose their stages on `pagehide`, releasing animation and scene resources.

The library also includes a WebGL controller and configuration types. The current showcase scenes use Canvas 2D.

```text
index.html              Landing page and experiment links
main.js                 Flow-field scene setup
styles.css              Shared site and demo styling
src/
  library/
    canvas/             Controllers, configuration, frame data, and stage
    geometry/           2D and 3D geometry primitives
    input/              Keyboard and pointer tracking
    math/               Seeded numeric helpers and random streams
    maze/               Generators, wall geometry, canvas drawing, and SVG export
    index.js            Public library exports
  demo/                 Scenes, playback, rendering effects, and algorithm descriptions
  pages/                Experiment HTML and page integration modules
tests/
  input/                Keyboard tracker behavior
  demo/                 Solar-system data checks
```

Start with [the landing-page setup](main.js) for a small example of scene composition, [Canvas2DStage](src/library/canvas/Canvas2DStage.js) for lifecycle ownership, or [SnakeGame](src/demo/SnakeGame.js) for a complete interactive scene.

## Run locally

Serve the repository root with a static HTTP server. For example, with Python 3 installed:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://localhost:8000) in a modern browser. Use HTTP instead of opening the HTML files directly so the browser can load ES modules correctly. There is no install or build step.

## Tests

With Node.js installed, run the built-in test runner from the repository root:

```sh
node --test
```

`npm test` runs the same command. The current tests cover keyboard press/release tracking, repeat handling, reset and disposal, planet ordering and Earth's distance/period baseline, and maze connectivity, wall consistency, reproducibility, playback behavior, and shared canvas/export geometry. Visual rendering and full gameplay are checked interactively in the browser.

## Project status

An evolving collection of canvas experiments and a growing shared library. The live showcase currently includes the flow field, orbital demo, Snake, and Labyrinths; `drawing.html` is an empty placeholder for future work.

## License

[MIT](LICENSE) · Copyright © 2026 Chase Wille

### Reusing maze generation

```js
import { Prim, mazeToSvg } from './src/library/index.js';

const maze = new Prim({ columns: 36, rows: 24, seed: 'ariadne' });
while (!maze.done) maze.step();
const svg = mazeToSvg(maze, { openings: true });
```

Use incremental `step()` calls for animation, or run to completion for export. Openings are a presentation option: the underlying wall data and seeded generation remain unchanged. SVG serialization is DOM-independent; PNG encoding and the print view run in the browser.
