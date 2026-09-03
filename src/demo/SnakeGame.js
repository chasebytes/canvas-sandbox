import { KeyboardTracker } from '../library/index.js';

const DIRECTIONS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
};

export class SnakeGame {
    #columns;
    #rows;
    #snake;
    #food;
    #direction;
    #queuedDirection;
    #moveAccumulator = 0;
    #moveInterval = 0.135;
    #state = 'ready';
    #score = 0;
    #onStateChange;
    #keyboard;
    #ownsKeyboard;

    constructor({ columns = 24, rows = 18, keyboard = null, onStateChange = () => {} } = {}) {
        this.#columns = columns;
        this.#rows = rows;
        this.#onStateChange = onStateChange;
        this.#ownsKeyboard = keyboard === null;
        this.#keyboard = keyboard ?? new KeyboardTracker({
            preventDefaultCodes: [
                'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
                'KeyW', 'KeyA', 'KeyS', 'KeyD', 'Enter', 'Space'
            ]
        });
        this.reset();
    }

    get state() { return this.#state; }
    get score() { return this.#score; }

    reset() {
        const centerX = Math.floor(this.#columns / 2);
        const centerY = Math.floor(this.#rows / 2);
        this.#snake = [
            { x: centerX, y: centerY },
            { x: centerX - 1, y: centerY },
            { x: centerX - 2, y: centerY }
        ];
        this.#direction = DIRECTIONS.right;
        this.#queuedDirection = DIRECTIONS.right;
        this.#moveAccumulator = 0;
        this.#moveInterval = 0.135;
        this.#score = 0;
        this.#state = 'ready';
        this.#placeFood();
        this.#notify();
    }

    toggle() {
        if (this.#state === 'game-over') {
            this.reset();
            this.#state = 'running';
        } else if (this.#state === 'ready' || this.#state === 'paused') {
            this.#state = 'running';
        } else {
            this.#state = 'paused';
        }
        this.#notify();
    }

    queueDirection(directionName) {
        const next = DIRECTIONS[directionName];
        if (!next) return;
        if (next.x + this.#direction.x === 0 && next.y + this.#direction.y === 0) return;
        this.#queuedDirection = next;
        if (this.#state === 'ready') {
            this.#state = 'running';
            this.#notify();
        }
    }

    update(frame) {
        this.#readKeyboard();
        this.#keyboard.endFrame();
        if (this.#state !== 'running') return;
        this.#moveAccumulator += frame.deltaTime;
        while (this.#moveAccumulator >= this.#moveInterval && this.#state === 'running') {
            this.#moveAccumulator -= this.#moveInterval;
            this.#step();
        }
    }

    render(ctx, frame, controller) {
        const { width, height } = controller;
        const cellSize = Math.floor(Math.min(width / this.#columns, height / this.#rows));
        const boardWidth = cellSize * this.#columns;
        const boardHeight = cellSize * this.#rows;
        const offsetX = Math.floor((width - boardWidth) / 2);
        const offsetY = Math.floor((height - boardHeight) / 2);

        ctx.fillStyle = '#050805';
        ctx.fillRect(0, 0, width, height);
        this.#drawGrid(ctx, offsetX, offsetY, boardWidth, boardHeight, cellSize);
        this.#drawFood(ctx, offsetX, offsetY, cellSize, frame.elapsedTime);
        this.#drawSnake(ctx, offsetX, offsetY, cellSize);
        this.#drawScanlines(ctx, width, height);

        if (this.#state !== 'running') this.#drawOverlay(ctx, width, height);
    }

    dispose() {
        if (this.#ownsKeyboard) this.#keyboard.dispose();
    }

    #step() {
        this.#direction = this.#queuedDirection;
        const head = this.#snake[0];
        const next = { x: head.x + this.#direction.x, y: head.y + this.#direction.y };
        const hitWall = next.x < 0 || next.x >= this.#columns || next.y < 0 || next.y >= this.#rows;
        const willEat = next.x === this.#food.x && next.y === this.#food.y;
        const bodyToCheck = willEat ? this.#snake : this.#snake.slice(0, -1);
        const hitSelf = bodyToCheck.some(segment => segment.x === next.x && segment.y === next.y);

        if (hitWall || hitSelf) {
            this.#state = 'game-over';
            this.#notify();
            return;
        }

        this.#snake.unshift(next);
        if (willEat) {
            this.#score += 100;
            this.#moveInterval = Math.max(0.065, this.#moveInterval - 0.004);
            this.#placeFood();
            this.#notify();
        } else {
            this.#snake.pop();
        }
    }

    #placeFood() {
        const openCells = [];
        for (let y = 0; y < this.#rows; y++) {
            for (let x = 0; x < this.#columns; x++) {
                if (!this.#snake.some(segment => segment.x === x && segment.y === y)) openCells.push({ x, y });
            }
        }
        this.#food = openCells[Math.floor(Math.random() * openCells.length)];
    }

    #drawGrid(ctx, x, y, width, height, cellSize) {
        ctx.fillStyle = '#07110a';
        ctx.fillRect(x, y, width, height);
        ctx.strokeStyle = 'rgba(80, 255, 110, 0.055)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let column = 0; column <= this.#columns; column++) {
            ctx.moveTo(x + column * cellSize + 0.5, y);
            ctx.lineTo(x + column * cellSize + 0.5, y + height);
        }
        for (let row = 0; row <= this.#rows; row++) {
            ctx.moveTo(x, y + row * cellSize + 0.5);
            ctx.lineTo(x + width, y + row * cellSize + 0.5);
        }
        ctx.stroke();
    }

    #drawSnake(ctx, offsetX, offsetY, cellSize) {
        this.#snake.forEach((segment, index) => {
            const inset = Math.max(2, cellSize * 0.1);
            const x = offsetX + segment.x * cellSize + inset;
            const y = offsetY + segment.y * cellSize + inset;
            const size = cellSize - inset * 2;
            ctx.shadowColor = '#60ff78';
            ctx.shadowBlur = index === 0 ? 16 : 7;
            ctx.fillStyle = index === 0 ? '#d2ff78' : `hsl(${128 - Math.min(index, 20)}, 92%, ${62 - Math.min(index, 18)}%)`;
            ctx.fillRect(x, y, size, size);
        });
        ctx.shadowBlur = 0;
    }

    #drawFood(ctx, offsetX, offsetY, cellSize, time) {
        const x = offsetX + (this.#food.x + 0.5) * cellSize;
        const y = offsetY + (this.#food.y + 0.5) * cellSize;
        const radius = cellSize * (0.24 + Math.sin(time * 6) * 0.025);
        ctx.fillStyle = '#ff2e88';
        ctx.shadowColor = '#ff2e88';
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    #drawScanlines(ctx, width, height) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.13)';
        for (let y = 0; y < height; y += 4) ctx.fillRect(0, y, width, 1);
    }

    #drawOverlay(ctx, width, height) {
        ctx.fillStyle = 'rgba(2, 7, 3, 0.68)';
        ctx.fillRect(0, 0, width, height);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = '#69ff7f';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#baff72';
        ctx.font = `700 ${Math.max(20, Math.min(width * 0.045, 42))}px "Courier New", monospace`;
        const title = this.#state === 'game-over' ? 'GAME OVER' : this.#state === 'paused' ? 'PAUSED' : 'READY?';
        ctx.fillText(title, width / 2, height / 2 - 18);
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#a1b8a4';
        ctx.font = `500 ${Math.max(11, Math.min(width * 0.018, 15))}px "Courier New", monospace`;
        ctx.fillText(this.#state === 'game-over' ? 'PRESS ENTER TO REBOOT' : 'PRESS ENTER OR AN ARROW KEY', width / 2, height / 2 + 25);
    }

    #readKeyboard() {
        if (this.#keyboard.wasPressed('Enter', 'Space')) this.toggle();

        const bindings = [
            ['up', ['ArrowUp', 'KeyW']],
            ['down', ['ArrowDown', 'KeyS']],
            ['left', ['ArrowLeft', 'KeyA']],
            ['right', ['ArrowRight', 'KeyD']]
        ];
        for (const [direction, codes] of bindings) {
            if (this.#keyboard.wasPressed(...codes)) {
                this.queueDirection(direction);
                break;
            }
        }
    }

    #notify() { this.#onStateChange({ state: this.#state, score: this.#score }); }
}
