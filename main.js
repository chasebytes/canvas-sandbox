import { Canvas2DStage } from './src/library/index.js';
import { FlowFieldBackground } from './src/demo/FlowFieldBackground.js';

const canvasElement = document.querySelector('#background-canvas');
const background = new FlowFieldBackground(canvasElement);
const stage = new Canvas2DStage(canvasElement, background, {
    clearBeforeRender: false,
    onError(error) { console.error('Canvas background failed:', error); }
});
stage.start();
window.addEventListener('pagehide', () => stage.dispose(), { once: true });
