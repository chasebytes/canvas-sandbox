import { CanvasController } from './CanvasController.js';
import { Canvas2DConfiguration } from './Canvas2DConfiguration.js';

export class Canvas2DController extends CanvasController {
    constructor(canvas, configuration = {}) {
        const resolvedConfiguration =
            configuration instanceof Canvas2DConfiguration
                ? configuration
                : new Canvas2DConfiguration(configuration);

        super(canvas, resolvedConfiguration);

        this.ctx = canvas.getContext('2d', {
            alpha: resolvedConfiguration.alpha,
            desynchronized:
                resolvedConfiguration.desynchronized
        });

        if (!this.ctx) {
            throw new Error(
                'Unable to create a 2D rendering context.'
            );
        }

        // Reuse the base class's display-size logic instead of duplicating it here;
        // it already knows how to fall back to clientWidth/clientHeight and skip a
        // zero-sized canvas.
        this.resizeToDisplaySize();
    }

    get context() {
        return this.ctx;
    }

    onResize(width, height, pixelRatio) {
        // setTransform (not scale) so repeated resizes replace the scale rather
        // than compounding it — the backing buffer's pixel dimensions already
        // include the ratio, so drawing code can keep working in CSS pixels.
        this.ctx.setTransform(
            pixelRatio,
            0,
            0,
            pixelRatio,
            0,
            0
        );

        this.applyDefaultStyles();
    }

    applyDefaultStyles() {
        const configuration = this.configuration;

        this.ctx.lineWidth = configuration.strokeWidth;
        this.ctx.strokeStyle = configuration.strokeColor;
        this.ctx.fillStyle = configuration.fillColor;
        this.ctx.lineCap = configuration.lineCap;
        this.ctx.lineJoin = configuration.lineJoin;

        return this;
    }

    clear() {
        this.ctx.save();

        // clearRect is clipped by the current transform, so reset to identity
        // first to guarantee the whole backing buffer (in device pixels) is
        // cleared regardless of the pixel-ratio scale applied in onResize.
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);

        this.ctx.clearRect(
            0,
            0,
            this.canvas.width,
            this.canvas.height
        );

        this.ctx.restore();

        if (
            this.configuration.backgroundColor !== null
        ) {
            this.ctx.save();

            this.ctx.globalAlpha = 1;
            this.ctx.fillStyle =
                this.configuration.backgroundColor;

            this.ctx.fillRect(
                0,
                0,
                this.width,
                this.height
            );

            this.ctx.restore();
        }

        return this;
    }

    withContext(draw) {
        if (typeof draw !== 'function') {
            throw new TypeError(
                'draw must be a function.'
            );
        }

        this.ctx.save();

        try {
            draw(this.ctx, this);
        } finally {
            this.ctx.restore();
        }

        return this;
    }

    render(frame) {
        if (this.configuration.clearBeforeRender) {
            this.clear();
        }

        this.configuration.onRender?.(
            this.ctx,
            frame,
            this
        );
    }
}
