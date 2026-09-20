import { MazeGrid } from './MazeGrid.js';
export { WALL } from './MazeGrid.js';

/** Incremental depth-first maze generation using an explicit backtracking stack. */
export class Backtracker extends MazeGrid {
    constructor({ columns = 36, rows = 24, seed = 'labyrinth' } = {}) {
        super({ columns, rows, seed });
        this.visit(0);
        this.stack = [0];
    }

    // One step = one stack operation, so a caller can drive generation frame-by-frame,
    // finish it instantly with a while loop, or replay it headlessly for tests.
    step() {
        if (this.done) return { type: 'complete', cell: 0 };
        const cell = this.stack.at(-1);
        const choices = this.neighbors(cell).filter(edge => !this.visited[edge.next]);
        if (choices.length) {
            const edge = choices[Math.floor(this.random() * choices.length)];
            const { next } = edge;
            this.carve(edge);
            this.visit(next);
            this.stack.push(next);
            return { type: 'carve', from: cell, cell: next };
        }
        this.stack.pop();
        this.done = this.stack.length === 0;
        return { type: this.done ? 'complete' : 'backtrack', from: cell, cell: this.stack.at(-1) ?? cell };
    }
}
