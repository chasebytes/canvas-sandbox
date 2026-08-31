import {
    Canvas2DController
} from './src/canvas/index.js';

import { OrbitalDemo } from './src/demo/OrbitalDemo.js';

const canvasElement =
    document.querySelector('#main-canvas');

const demo = new OrbitalDemo();

const canvas = new Canvas2DController(
    canvasElement,
    {
        clearBeforeRender: false,

        onUpdate(frame, controller) {
            demo.update(frame, controller);
        },

        onRender(ctx, frame, controller) {
            demo.render(ctx, frame, controller);
        },

        onError(error) {
            console.error(
                'Canvas animation failed:',
                error
            );
        }
    }
);

const resizeObserver = new ResizeObserver(() => {
    canvas.resizeToDisplaySize();
});

resizeObserver.observe(canvasElement);
canvas.resizeToDisplaySize();
canvas.start();
