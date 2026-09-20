import { renderLabyrinth } from './LabyrinthRenderer.js';
import { getAlgorithm } from './maze/algorithms.js';

export class LabyrinthDemo {
    constructor({ onChange = () => {} } = {}) {
        this.onChange = onChange;
        this.speed = 120;
        this.state = 'ready';
        this.maze = null;
        this.budget = 0;
        this.reveal = 0;
        this.lastEvent = null;
        this.finishGlow = 0;
        this.openings = false;
    }

    generate({ algorithm = 'backtracker', ...parameters } = {}) {
        // The algorithm's generation logic (Backtracker/Prim/Kruskal, from the maze library) is fully
        // independent of this scene's playback/rendering concerns — swapping algorithms is just swapping the Generator class.
        const definition = getAlgorithm(algorithm);
        this.maze = new definition.Generator(parameters);
        this.algorithm = algorithm;
        this.state = 'building';
        this.budget = 0;
        this.reveal = 0;
        this.finishGlow = 0;
        this.lastEvent = { type: 'carve', cell: 0 };
        this.onChange(this);
    }

    toggle() {
        if (this.state !== 'building' && this.state !== 'paused') return;
        this.state = this.state === 'building' ? 'paused' : 'building';
        this.onChange(this);
    }

    finish() {
        if (!this.maze || this.maze.done) return;
        // Drains the same step() calls the animation loop would have made, just without waiting between them —
        // the finished maze is identical whether it was watched or skipped.
        while (!this.maze.done) this.lastEvent = this.maze.step();
        this.complete();
        this.onChange(this);
    }

    complete() {
        this.state = 'complete';
        this.reveal = 1;
        this.finishGlow = 1;
        this.budget = 0;
    }

    update(frame) {
        if (this.state !== 'paused') this.finishGlow = Math.max(0, this.finishGlow - frame.deltaTime * 0.65);
        if (this.state !== 'building') return;
        this.reveal = Math.min(1, this.reveal + frame.deltaTime * 2.5);
        if (this.reveal < 1) return;
        // Same accumulator pattern as fixed-step games: convert elapsed time into a whole number of
        // maze.step() calls so build speed (steps/sec) stays independent of frame rate.
        this.budget += frame.deltaTime * this.speed;
        let changed = false;
        while (this.budget >= 1 && !this.maze.done) {
            this.lastEvent = this.maze.step();
            this.budget--;
            changed = true;
        }
        if (this.maze.done) this.complete();
        if (changed) this.onChange(this);
    }

    render(ctx, frame, controller) {
        renderLabyrinth(ctx, this, controller);
    }
}
