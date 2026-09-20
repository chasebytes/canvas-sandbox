import { CanvasConfiguration } from './CanvasConfiguration.js';

export class Canvas2DConfiguration extends CanvasConfiguration {
    constructor({
        alpha = true,
        desynchronized = false,
        backgroundColor = null,
        strokeWidth = 1,
        strokeColor = '#000000',
        fillColor = '#ffffff',
        lineCap = 'round',
        lineJoin = 'round',
        ...configuration
    } = {}) {
        super(configuration);

        // Only strokeWidth is validated here; color/cap/join strings are handed
        // straight to the 2D context, which already ignores invalid CSS values
        // rather than throwing.
        if (!Number.isFinite(strokeWidth) || strokeWidth < 0) {
            throw new RangeError(
                'strokeWidth cannot be negative.'
            );
        }

        this.alpha = Boolean(alpha);
        this.desynchronized = Boolean(desynchronized);
        this.backgroundColor = backgroundColor;
        this.strokeWidth = strokeWidth;
        this.strokeColor = strokeColor;
        this.fillColor = fillColor;
        this.lineCap = lineCap;
        this.lineJoin = lineJoin;
    }
}
