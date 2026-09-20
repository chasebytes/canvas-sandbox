import { requireOptionalFunction } from './internal.js';

export class CanvasConfiguration {
    constructor({
        width = null,
        height = null,
        useDevicePixelRatio = true,
        clearBeforeRender = true,
        maxDeltaTime = 0.1,
        onUpdate = null,
        onRender = null,
        onError = null
    } = {}) {
        if (width !== null && (!Number.isFinite(width) || width <= 0)) {
            throw new RangeError(
                'width must be null or greater than zero.'
            );
        }

        if (
            height !== null &&
            (!Number.isFinite(height) || height <= 0)
        ) {
            throw new RangeError(
                'height must be null or greater than zero.'
            );
        }

        // Validated eagerly (rather than left to fail later inside the render
        // loop) so a bad configuration surfaces immediately at construction.
        if (!Number.isFinite(maxDeltaTime) || maxDeltaTime <= 0) {
            throw new RangeError(
                'maxDeltaTime must be greater than zero.'
            );
        }

        this.width = width;
        this.height = height;
        this.useDevicePixelRatio = Boolean(useDevicePixelRatio);
        this.clearBeforeRender = Boolean(clearBeforeRender);
        this.maxDeltaTime = maxDeltaTime;
        this.onUpdate = requireOptionalFunction(
            onUpdate,
            'onUpdate'
        );
        this.onRender = requireOptionalFunction(
            onRender,
            'onRender'
        );
        this.onError = requireOptionalFunction(
            onError,
            'onError'
        );
    }
}
