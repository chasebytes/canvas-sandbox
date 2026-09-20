import { MazeGrid } from './MazeGrid.js';

/** Randomized edge-frontier Prim: each step inspects one frontier wall. */
export class Prim extends MazeGrid {
    constructor(parameters) {
        super(parameters);
        this.visit(0);
        this.edges = [];
        // frontier counts pending candidate edges per cell; renderers use it to highlight the
        // growing boundary without recomputing it from `edges` every frame.
        this.frontier = new Uint8Array(this.walls.length);
        this.expand(0);
    }

    expand(cell) {
        for (const edge of this.neighbors(cell)) {
            if (this.visited[edge.next]) continue;
            this.edges.push(edge);
            this.frontier[edge.next]++;
        }
    }

    step() {
        if (this.done || !this.edges.length) {
            this.done = true;
            return { type: 'complete', cell: 0 };
        }
        // Swap-remove a random candidate instead of splicing so picking stays O(1) as the frontier grows.
        const index = Math.floor(this.random() * this.edges.length);
        const edge = this.edges[index];
        this.edges[index] = this.edges.at(-1);
        this.edges.pop();
        this.frontier[edge.next]--;
        // A cell can be queued by more than one neighbor before it's carved; the second arrival is a no-op.
        if (this.visited[edge.next]) return { type: 'skip', from: edge.from, cell: edge.next };
        this.carve(edge);
        this.visit(edge.next);
        this.expand(edge.next);
        this.done = this.visitedCount === this.walls.length;
        return { type: 'carve', from: edge.from, cell: edge.next };
    }
}
