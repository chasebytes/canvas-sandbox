import { MazeGrid } from './MazeGrid.js';

/** Randomized edge-frontier Prim: each step inspects one frontier wall. */
export class Prim extends MazeGrid {
    constructor(parameters) {
        super(parameters);
        this.visited[0] = 1;
        this.visitedCount = 1;
        this.edges = [];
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
        const index = Math.floor(this.random() * this.edges.length);
        const edge = this.edges[index];
        this.edges[index] = this.edges.at(-1);
        this.edges.pop();
        this.frontier[edge.next]--;
        if (this.visited[edge.next]) return { type: 'skip', from: edge.from, cell: edge.next };
        this.carve(edge);
        this.visited[edge.next] = 1;
        this.visitedCount++;
        this.expand(edge.next);
        this.done = this.visitedCount === this.walls.length;
        return { type: 'carve', from: edge.from, cell: edge.next };
    }
}
