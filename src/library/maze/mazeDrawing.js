import { WALL } from './MazeGrid.js';

/** Unique wall segments in cell coordinates. Openings affect presentation only. */
export function* mazeWallSegments(maze, { openings = false } = {}) {
    const { columns, rows, walls } = maze;
    for (let cell = 0; cell < walls.length; cell++) {
        const x = cell % columns;
        const y = Math.floor(cell / columns);
        const entrance = openings && cell === 0;
        const exit = openings && cell === walls.length - 1;
        if (walls[cell] & WALL.north) yield [x, y, x + 1, y];
        if ((walls[cell] & WALL.west) && !entrance) yield [x, y, x, y + 1];
        if (x === columns - 1 && (walls[cell] & WALL.east) && !exit) yield [x + 1, y, x + 1, y + 1];
        if (y === rows - 1 && (walls[cell] & WALL.south)) yield [x, y + 1, x + 1, y + 1];
    }
}

/** Right-facing arrows outside the entrance (west) and exit (east). */
export function mazeOpeningMarkers(maze) {
    return [[-0.5, 0.5], [maze.columns + 0.5, maze.rows - 0.5]];
}

export function drawMazeWalls(ctx, maze, {
    left = 0, top = 0, cellSize = 20, openings = false, color = '#172330', lineWidth = 1
} = {}) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'square';
    ctx.beginPath();
    for (const [x1, y1, x2, y2] of mazeWallSegments(maze, { openings })) {
        ctx.moveTo(left + x1 * cellSize, top + y1 * cellSize);
        ctx.lineTo(left + x2 * cellSize, top + y2 * cellSize);
    }
    ctx.stroke();
    ctx.restore();
}

export function drawMazeOpenings(ctx, maze, {
    left = 0, top = 0, cellSize = 20, color = '#172330'
} = {}) {
    ctx.save();
    ctx.fillStyle = color;
    for (const [x, y] of mazeOpeningMarkers(maze)) {
        ctx.beginPath();
        ctx.moveTo(left + (x + 0.2) * cellSize, top + y * cellSize);
        ctx.lineTo(left + (x - 0.15) * cellSize, top + (y - 0.18) * cellSize);
        ctx.lineTo(left + (x - 0.15) * cellSize, top + (y + 0.18) * cellSize);
        ctx.closePath();
        ctx.fill();
    }
    ctx.restore();
}
