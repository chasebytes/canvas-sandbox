import { MazeGrid, WALL } from './MazeGrid.js';

/** Randomized Kruskal: shuffle walls, then join disjoint sets without making cycles. */
export class Kruskal extends MazeGrid {
    constructor(parameters) {
        super(parameters);
        this.visited.fill(1);
        this.visitedCount = this.walls.length;
        this.parents = Int32Array.from(this.walls, (_, index) => index);
        this.sizes = new Uint32Array(this.walls.length).fill(1);
        this.regions = this.walls.length;
        this.edges = [];
        for (let cell = 0; cell < this.walls.length; cell++) {
            for (const edge of this.neighbors(cell)) {
                if (edge.wall === WALL.east || edge.wall === WALL.south) this.edges.push(edge);
            }
        }
        for (let i = this.edges.length - 1; i > 0; i--) {
            const j = Math.floor(this.random() * (i + 1));
            [this.edges[i], this.edges[j]] = [this.edges[j], this.edges[i]];
        }
    }

    // Read-only lookup is also used to color connected regions during rendering.
    regionOf(cell) {
        while (this.parents[cell] !== cell) cell = this.parents[cell];
        return cell;
    }

    step() {
        if (this.done || !this.edges.length) {
            this.done = true;
            return { type: 'complete', cell: 0 };
        }
        const edge = this.edges.pop();
        let a = this.regionOf(edge.from), b = this.regionOf(edge.next);
        if (a === b) return { type: 'skip', from: edge.from, cell: edge.next };
        if (this.sizes[a] < this.sizes[b]) [a, b] = [b, a];
        this.parents[b] = a;
        this.sizes[a] += this.sizes[b];
        this.regions--;
        this.carve(edge);
        this.done = this.regions === 1;
        return { type: 'carve', from: edge.from, cell: edge.next };
    }
}
