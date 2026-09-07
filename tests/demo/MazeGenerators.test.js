import assert from 'node:assert/strict';
import test from 'node:test';
import { WALL } from '../../src/library/maze/MazeGrid.js';
import { ALGORITHMS } from '../../src/demo/maze/algorithms.js';
import { LabyrinthDemo } from '../../src/demo/LabyrinthDemo.js';

function finish(maze) {
    let steps = 0;
    while (!maze.done) {
        maze.step();
        assert.ok(++steps <= maze.walls.length * 2);
    }
    return maze;
}

test('switching algorithms replaces paused generation and rejects unknown methods', () => {
    const scene = new LabyrinthDemo();
    scene.generate({ algorithm: 'backtracker', seed: 'switch' });
    scene.update({ deltaTime: 0.5 });
    scene.toggle();
    for (const algorithm of ['prim', 'kruskal', 'backtracker']) {
        scene.generate({ algorithm, columns: 5, rows: 4, seed: 'switch' });
        assert.equal(scene.algorithm, algorithm);
        assert.equal(scene.state, 'building');
        assert.equal(scene.maze.passages, 0);
        scene.finish();
        assert.equal(scene.maze.passages, 19);
    }
    const completed = scene.maze;
    assert.throws(() => scene.generate({ algorithm: 'unknown' }), RangeError);
    assert.equal(scene.maze, completed);
});

for (const [algorithm, { Generator }] of Object.entries(ALGORITHMS)) {
    for (const [columns, rows] of [[1, 1], [1, 12], [12, 1], [8, 6], [36, 24], [100, 100]]) {
        test(`${algorithm}: ${columns} × ${rows} maze is connected, acyclic, and has consistent closed boundaries`, () => {
            const maze = finish(new Generator({ columns, rows, seed: 'ariadne' }));
            assert.equal(maze.visitedCount, columns * rows);
            assert.equal(maze.passages, columns * rows - 1);
            const reached = new Set([0]);
            const queue = [0];
            let openings = 0;
            for (let cell = 0; cell < maze.walls.length; cell++) {
                const walls = maze.walls[cell];
                const x = cell % columns, y = Math.floor(cell / columns);
                if (x === 0) assert.ok(walls & WALL.west);
                if (y === 0) assert.ok(walls & WALL.north);
                if (x === columns - 1) assert.ok(walls & WALL.east);
                else {
                    assert.equal(Boolean(walls & WALL.east), Boolean(maze.walls[cell + 1] & WALL.west));
                    if (!(walls & WALL.east)) openings++;
                }
                if (y === rows - 1) assert.ok(walls & WALL.south);
                else {
                    assert.equal(Boolean(walls & WALL.south), Boolean(maze.walls[cell + columns] & WALL.north));
                    if (!(walls & WALL.south)) openings++;
                }
            }
            while (queue.length) {
                const cell = queue.pop();
                for (const [wall, offset] of [[WALL.north, -columns], [WALL.east, 1], [WALL.south, columns], [WALL.west, -1]]) {
                    if (!(maze.walls[cell] & wall) && !reached.has(cell + offset)) {
                        reached.add(cell + offset);
                        queue.push(cell + offset);
                    }
                }
            }
            assert.equal(reached.size, columns * rows);
            assert.equal(openings, columns * rows - 1);
        });
    }

    test(`${algorithm}: seed reproduces the event stream and different seeds vary the maze`, () => {
        const a = new Generator({ seed: 'same' }), b = new Generator({ seed: 'same' });
        while (!a.done) assert.deepEqual(a.step(), b.step());
        assert.deepEqual(a.walls, b.walls);
        assert.notDeepEqual(a.walls, finish(new Generator({ seed: 'different' })).walls);
    });

    test(`${algorithm}: rejects invalid dimensions before allocating a maze`, () => {
        for (const columns of [0, -1, 101, NaN, Infinity, 1.5, '12']) {
            assert.throws(() => new Generator({ columns }), RangeError);
        }
    });

    test(`${algorithm}: pause freezes generation, finish works while paused, and regeneration resets state`, () => {
        const scene = new LabyrinthDemo();
        scene.generate({ algorithm, columns: 8, rows: 6, seed: 'playback' });
        scene.update({ deltaTime: 0.5 });
        scene.toggle();
        const walls = scene.maze.walls.slice();
        scene.update({ deltaTime: 5 });
        assert.deepEqual(scene.maze.walls, walls);
        scene.finish();
        assert.equal(scene.state, 'complete');
        assert.deepEqual(scene.maze.walls, finish(new Generator({ columns: 8, rows: 6, seed: 'playback' })).walls);
        scene.generate({ algorithm, columns: 2, rows: 2, seed: 'new' });
        assert.equal(scene.state, 'building');
        assert.equal(scene.maze.passages, 0);
        assert.equal(scene.budget, 0);
    });

    test(`${algorithm}: different playback speeds and frame sizes produce the same completed maze`, () => {
        const scenes = [new LabyrinthDemo(), new LabyrinthDemo()];
        for (const [index, scene] of scenes.entries()) {
            scene.speed = index ? 10000 : 60;
            scene.generate({ algorithm, columns: 8, rows: 6, seed: 'timing' });
            let frames = 0;
            while (scene.state !== 'complete') {
                scene.update({ deltaTime: index ? 0.1 : 1 / 60 });
                assert.ok(++frames < 1000);
            }
        }
        assert.deepEqual(scenes[0].maze.walls, scenes[1].maze.walls);
    });

}
