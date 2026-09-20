import { drawMazeWalls, drawMazeOpenings } from '../library/maze/index.js';

export function renderLabyrinth(ctx, view, controller) {
    const { width, height } = controller;
    ctx.fillStyle = '#090e16';
    ctx.fillRect(0, 0, width, height);
    const maze = view.maze;
    if (!maze) {
        ctx.strokeStyle = '#172330';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 24; x < width; x += 24) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
        for (let y = 24; y < height; y += 24) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
        ctx.stroke();
        return;
    }
    const cellSize = Math.min((width - 24) / (maze.columns + 2), (height - 24) / (maze.rows + 2));
    const left = (width - maze.columns * cellSize) / 2;
    const top = (height - maze.rows * cellSize) / 2;
    const center = cell => [left + (cell % maze.columns + 0.5) * cellSize, top + (Math.floor(cell / maze.columns) + 0.5) * cellSize];
    ctx.save();
    ctx.globalAlpha = view.reveal;
    for (let cell = 0; cell < maze.walls.length; cell++) {
        if (!maze.visited[cell]) continue;
        // regionOf only exists on union-find generators (Kruskal); the golden-angle multiplier spreads
        // region ids across the hue wheel so adjacent regions rarely land on similar colors.
        ctx.fillStyle = maze.regionOf && view.state !== 'complete'
            ? `hsl(${maze.regionOf(cell) * 137.508 % 360} 32% 23%)` : '#152c35';
        ctx.fillRect(left + cell % maze.columns * cellSize, top + Math.floor(cell / maze.columns) * cellSize, cellSize, cellSize);
    }
    // These instrumentation fields (frontier, stack, regionOf) are algorithm-specific and optional on the maze
    // model; the renderer just draws whichever ones are present rather than knowing which algorithm is active.
    if (maze.frontier && view.state !== 'complete') {
        ctx.fillStyle = '#50756a';
        for (let cell = 0; cell < maze.frontier.length; cell++) {
            if (!maze.frontier[cell] || maze.visited[cell]) continue;
            const [x, y] = center(cell);
            ctx.fillRect(x - cellSize * 0.35, y - cellSize * 0.35, cellSize * 0.7, cellSize * 0.7);
        }
    }
    if (maze.stack?.length > 1 && view.state !== 'complete') {
        ctx.strokeStyle = '#50756a';
        ctx.lineWidth = Math.max(1, cellSize * 0.28);
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        maze.stack.forEach((cell, index) => {
            const [x, y] = center(cell);
            if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
    }
    drawMazeWalls(ctx, maze, { left, top, cellSize, openings: view.openings,
        color: view.state === 'complete' ? '#b8c6ad' : '#708781' });
    if (view.openings) drawMazeOpenings(ctx, maze, { left, top, cellSize, color: '#ffcd83' });
    if (view.state !== 'complete') {
        const [x, y] = center(view.lastEvent.cell);
        ctx.fillStyle = ['backtrack', 'skip'].includes(view.lastEvent.type) ? '#9abbff' : '#ffcd83';
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 16;
        if (view.lastEvent.from !== undefined && !maze.stack) {
            const [fromX, fromY] = center(view.lastEvent.from);
            ctx.strokeStyle = ctx.fillStyle;
            ctx.lineWidth = Math.max(2, cellSize * 0.25);
            ctx.beginPath();
            ctx.moveTo(fromX, fromY);
            ctx.lineTo(x, y);
            ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(x, y, Math.max(2, cellSize * 0.24), 0, Math.PI * 2);
        ctx.fill();
    } else if (view.finishGlow > 0) {
        ctx.strokeStyle = `rgba(255, 205, 131, ${view.finishGlow})`;
        ctx.shadowColor = '#ffcd83';
        ctx.shadowBlur = 18 * view.finishGlow;
        // Trace the actual walls so the completion glow never closes the openings.
        drawMazeWalls(ctx, maze, { left, top, cellSize, openings: view.openings,
            color: `rgba(255, 205, 131, ${view.finishGlow})` });
    }
    ctx.restore();
}
