import assert from 'node:assert/strict';
import test from 'node:test';
import { ALGORITHMS } from '../../src/demo/maze/algorithms.js';
import { mazeWallSegments, mazeToSvg, drawMazeWalls, createSeededRandom } from '../../src/library/index.js';

for (const { Generator, name } of Object.values(ALGORITHMS)) {
    test(`${name}: openings remove only the intended boundary walls without mutating generation`, () => {
        const maze = new Generator({ columns: 7, rows: 5, seed: 'export' });
        while (!maze.done) maze.step();
        const walls = maze.walls.slice();
        const closed = Array.from(mazeWallSegments(maze));
        const open = Array.from(mazeWallSegments(maze, { openings: true }));
        assert.equal(closed.length - open.length, 2);
        const openKeys = new Set(open.map(segment => segment.join(',')));
        assert.deepEqual(closed.filter(segment => !openKeys.has(segment.join(','))), [
            [0, 0, 0, 1], [7, 4, 7, 5]
        ]);
        assert.equal(new Set(closed.map(segment => segment.join(','))).size, closed.length);
        assert.deepEqual(maze.walls, walls);
        assert.equal(maze.passages, 34);
    });
}

test('canvas and SVG share exactly the same wall segments with and without openings', () => {
    const maze = new ALGORITHMS.prim.Generator({ columns: 2, rows: 2, seed: '<script>' });
    while (!maze.done) maze.step();
    for (const openings of [false, true]) {
        const moves = [];
        const context = {
            save() {}, restore() {}, beginPath() {}, stroke() {},
            moveTo(x, y) { moves.push([x, y]); },
            lineTo(x, y) { moves.at(-1).push(x, y); }
        };
        drawMazeWalls(context, maze, { cellSize: 1, openings });
        const svg = mazeToSvg(maze, { openings });
        const wallPath = svg.match(/<path d="([^"]+)" fill="none"/)[1];
        const exported = Array.from(wallPath.matchAll(/M([\d.]+),([\d.]+)L([\d.]+),([\d.]+)/g),
            match => match.slice(1).map(Number));
        assert.deepEqual(exported, moves);
        assert.ok(!svg.includes('<script>'));
        assert.match(svg, /width="96" height="96"/);
    }
});

test('a single-cell maze has separate entrance and exit on opposite sides', () => {
    const maze = new ALGORITHMS.backtracker.Generator({ columns: 1, rows: 1 });
    assert.deepEqual(Array.from(mazeWallSegments(maze, { openings: true })), [[0, 0, 1, 0], [0, 1, 1, 1]]);
});

test('seeded random streams are independent, repeatable, and bounded', () => {
    const a = createSeededRandom('repeat'), b = createSeededRandom('repeat');
    const other = createSeededRandom('other');
    let different = false;
    for (let index = 0; index < 100; index++) {
        const value = a();
        assert.equal(value, b());
        assert.ok(value >= 0 && value < 1);
        different ||= value !== other();
    }
    assert.ok(different);
});
