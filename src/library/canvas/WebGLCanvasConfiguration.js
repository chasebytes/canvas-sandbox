import { CanvasConfiguration } from './CanvasConfiguration.js';

export class WebGLCanvasConfiguration extends CanvasConfiguration {
    constructor({
        webglVersion = 2,
        contextAttributes = {},
        clearColor = [0, 0, 0, 0], // transparent by default so the canvas composites over the page background
        clearDepth = 1,
        enableDepthTest = true,
        ...configuration
    } = {}) {
        super(configuration);

        if (webglVersion !== 1 && webglVersion !== 2) {
            throw new RangeError(
                'webglVersion must be either 1 or 2.'
            );
        }

        if (
            !Array.isArray(clearColor) ||
            clearColor.length !== 4 ||
            clearColor.some(value => !Number.isFinite(value))
        ) {
            throw new TypeError(
                'clearColor must contain four finite numbers.'
            );
        }

        if (!Number.isFinite(clearDepth)) {
            throw new TypeError(
                'clearDepth must be a finite number.'
            );
        }

        this.webglVersion = webglVersion;
        this.contextAttributes = { ...contextAttributes };
        this.clearColor = [...clearColor];
        this.clearDepth = clearDepth;
        this.enableDepthTest = Boolean(enableDepthTest);
    }
}
