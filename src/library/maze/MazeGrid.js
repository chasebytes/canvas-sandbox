import { createSeededRandom } from '../math/createSeededRandom.js';

// Wall bits run clockwise from north. Opposite walls are always carved together.
export const WALL = Object.freeze({ north: 1, east: 2, south: 4, west: 8 });
export const DIRECTIONS = [
    [0, -1, WALL.north, WALL.south], [1, 0, WALL.east, WALL.west],
    [0, 1, WALL.south, WALL.north], [-1, 0, WALL.west, WALL.east]
];

// Shared grid storage and seeded randomness; generation policy belongs to each algorithm.
export class MazeGrid {
    constructor({ columns = 36, rows = 24, seed = 'labyrinth' } = {}) {
        for (const dimension of [columns, rows]) {
            if (!Number.isInteger(dimension) || dimension < 1 || dimension > 100) {
                throw new RangeError('Maze dimensions must be integers between 1 and 100.');
            }
        }
        this.columns = columns;
        this.rows = rows;
        this.seed = String(seed);
        this.walls = new Uint8Array(columns * rows).fill(15);
        this.visited = new Uint8Array(columns * rows);
        this.visitedCount = 0;
        this.passages = 0;
        this.done = false;
        this.random = createSeededRandom(this.seed);
    }

    // Backtracker and Prim both grow a tree from a start cell and need this pair kept in sync;
    // pulling it up here avoids duplicating it in each subclass. Kruskal marks everything
    // visited up front instead, so it never calls this.
    visit(cell) {
        this.visited[cell] = 1;
        this.visitedCount++;
    }

    neighbors(cell) {
        const x = cell % this.columns, y = Math.floor(cell / this.columns);
        return DIRECTIONS.flatMap(([dx, dy, wall, opposite]) => {
            const nx = x + dx, ny = y + dy;
            return nx >= 0 && nx < this.columns && ny >= 0 && ny < this.rows
                ? [{ from: cell, next: ny * this.columns + nx, wall, opposite }] : [];
        });
    }

    // Opposite walls are cleared together so adjacent cells always agree on whether a passage exists.
    carve({ from, next, wall, opposite }) {
        this.walls[from] &= ~wall;
        this.walls[next] &= ~opposite;
        this.passages++;
    }
}
