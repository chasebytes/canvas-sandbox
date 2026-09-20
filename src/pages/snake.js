import { Canvas2DStage } from '../library/index.js';
import { SnakeGame } from '../demo/SnakeGame.js';

const canvasElement = document.querySelector('#snake-canvas');
const scoreElement = document.querySelector('#score');
const statusElement = document.querySelector('#game-status');
const startButton = document.querySelector('#start-button');

const labels = { ready: 'Ready', running: 'Playing', paused: 'Paused', 'game-over': 'Game over' };
const game = new SnakeGame({
    onStateChange({ state, score }) {
        scoreElement.value = String(score).padStart(6, '0');
        statusElement.textContent = labels[state];
        startButton.textContent = state === 'game-over' ? 'Restart' : state === 'running' ? 'Pause' : 'Start';
    }
});

const stage = new Canvas2DStage(canvasElement, game, {
    onError(error) { console.error('Snake failed:', error); }
});

for (const button of document.querySelectorAll('[data-direction]')) {
    // pointerdown (not click) so touch/mouse/pen all register a turn immediately, without waiting for release.
    button.addEventListener('pointerdown', () => game.queueDirection(button.dataset.direction));
}
startButton.addEventListener('click', () => game.toggle());

stage.start();
window.addEventListener('pagehide', () => stage.dispose(), { once: true });
