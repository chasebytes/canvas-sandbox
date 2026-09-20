export function renderSnake(ctx, game, frame, controller) {
    const { width, height } = controller;
    const cellSize = Math.floor(Math.min(width / game.columns, height / game.rows));
    const boardWidth = cellSize * game.columns;
    const boardHeight = cellSize * game.rows;
    const offsetX = Math.floor((width - boardWidth) / 2);
    const offsetY = Math.floor((height - boardHeight) / 2);

    ctx.fillStyle = '#050805';
    ctx.fillRect(0, 0, width, height);
    drawGrid(ctx, game, offsetX, offsetY, boardWidth, boardHeight, cellSize);
    drawFood(ctx, game, offsetX, offsetY, cellSize, frame.elapsedTime);
    drawSnake(ctx, game, offsetX, offsetY, cellSize);
    drawScanlines(ctx, width, height);

    if (game.state !== 'running') drawOverlay(ctx, game, width, height);
}

function drawGrid(ctx, game, x, y, width, height, cellSize) {
    ctx.fillStyle = '#07110a';
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = 'rgba(80, 255, 110, 0.055)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let column = 0; column <= game.columns; column++) {
        ctx.moveTo(x + column * cellSize + 0.5, y);
        ctx.lineTo(x + column * cellSize + 0.5, y + height);
    }
    for (let row = 0; row <= game.rows; row++) {
        ctx.moveTo(x, y + row * cellSize + 0.5);
        ctx.lineTo(x + width, y + row * cellSize + 0.5);
    }
    ctx.stroke();
}

function drawSnake(ctx, game, offsetX, offsetY, cellSize) {
    game.snake.forEach((segment, index) => {
        const inset = Math.max(2, cellSize * 0.1);
        const x = offsetX + segment.x * cellSize + inset;
        const y = offsetY + segment.y * cellSize + inset;
        const size = cellSize - inset * 2;
        ctx.shadowColor = '#60ff78';
        ctx.shadowBlur = index === 0 ? 16 : 7;
        // Hue/lightness shift with body-segment index (capped) so the tail fades darker without a per-segment color list.
        ctx.fillStyle = index === 0 ? '#d2ff78' : `hsl(${128 - Math.min(index, 20)}, 92%, ${62 - Math.min(index, 18)}%)`;
        ctx.fillRect(x, y, size, size);
    });
    ctx.shadowBlur = 0;
}

function drawFood(ctx, game, offsetX, offsetY, cellSize, time) {
    const { x: foodX, y: foodY } = game.food;
    const x = offsetX + (foodX + 0.5) * cellSize;
    const y = offsetY + (foodY + 0.5) * cellSize;
    const radius = cellSize * (0.24 + Math.sin(time * 6) * 0.025);
    ctx.fillStyle = '#ff2e88';
    ctx.shadowColor = '#ff2e88';
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
}

// Faint horizontal bands evoke a CRT scanline pattern to reinforce the retro-arcade framing.
function drawScanlines(ctx, width, height) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.13)';
    for (let y = 0; y < height; y += 4) ctx.fillRect(0, y, width, 1);
}

function drawOverlay(ctx, game, width, height) {
    ctx.fillStyle = 'rgba(2, 7, 3, 0.68)';
    ctx.fillRect(0, 0, width, height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#69ff7f';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#baff72';
    ctx.font = `700 ${Math.max(20, Math.min(width * 0.045, 42))}px "Courier New", monospace`;
    const title = game.state === 'game-over' ? 'GAME OVER' : game.state === 'paused' ? 'PAUSED' : 'READY?';
    ctx.fillText(title, width / 2, height / 2 - 18);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#a1b8a4';
    ctx.font = `500 ${Math.max(11, Math.min(width * 0.018, 15))}px "Courier New", monospace`;
    ctx.fillText(game.state === 'game-over' ? 'PRESS ENTER TO REBOOT' : 'PRESS ENTER OR AN ARROW KEY', width / 2, height / 2 + 25);
}
