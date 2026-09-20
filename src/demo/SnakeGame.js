import { KeyboardTracker } from '../library/index.js';
import { renderSnake } from './SnakeRenderer.js';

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
    get columns() { return this.#columns; }
    get rows() { return this.#rows; }
    get snake() { return this.#snake; }
    get food() { return this.#food; }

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
        // Opposite unit vectors sum to zero: this blocks an instant 180° reversal into the snake's own neck.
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
        // Fixed-step movement: accumulate real time and advance the grid in discrete ticks, so speed is
        // independent of frame rate and consistent whether moveInterval later shrinks (acceleration) or a frame is dropped.
        this.#moveAccumulator += frame.deltaTime;
        while (this.#moveAccumulator >= this.#moveInterval && this.#state === 'running') {
            this.#moveAccumulator -= this.#moveInterval;
            this.#step();
        }
    }

    render(ctx, frame, controller) {
        renderSnake(ctx, this, frame, controller);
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
        // The tail cell is about to vacate (it only stays put when eating), so exclude it from the self-collision
        // check — otherwise the snake would falsely die moving into the square its own tail is leaving.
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
            // Acceleration: each bite shortens the tick interval, floored so the game never outruns visible/playable speed.
            this.#moveInterval = Math.max(0.065, this.#moveInterval - 0.004);
            this.#placeFood();
            this.#notify();
        } else {
            this.#snake.pop();
        }
    }

    // Collect every open cell rather than randomly retrying until an empty one is hit,
    // so placement stays correct (and terminates) even as the board fills up late-game.
    #placeFood() {
        const openCells = [];
        for (let y = 0; y < this.#rows; y++) {
            for (let x = 0; x < this.#columns; x++) {
                if (!this.#snake.some(segment => segment.x === x && segment.y === y)) openCells.push({ x, y });
            }
        }
        this.#food = openCells[Math.floor(Math.random() * openCells.length)];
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
