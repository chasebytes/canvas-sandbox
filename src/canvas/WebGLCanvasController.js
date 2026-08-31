import { CanvasController } from './CanvasController.js';
import { WebGLCanvasConfiguration } from './WebGLCanvasConfiguration.js';

export class WebGLCanvasController extends CanvasController {
    #contextLostHandler;
    #contextRestoredHandler;

    constructor(canvas, configuration = {}) {
        const resolvedConfiguration =
            configuration instanceof WebGLCanvasConfiguration
                ? configuration
                : new WebGLCanvasConfiguration(configuration);

        super(canvas, resolvedConfiguration);

        const contextType =
            resolvedConfiguration.webglVersion === 1
                ? 'webgl'
                : 'webgl2';

        this.gl = canvas.getContext(
            contextType,
            resolvedConfiguration.contextAttributes
        );

        if (!this.gl) {
            throw new Error(
                `Unable to create a ${contextType} context.`
            );
        }

        this.isContextLost = false;

        this.#contextLostHandler = event => {
            event.preventDefault();

            this.isContextLost = true;
            this.stop();
        };

        this.#contextRestoredHandler = () => {
            this.isContextLost = false;

            this.configureContext();

            this.onResize(
                this.width,
                this.height,
                this.pixelRatio
            );
        };

        canvas.addEventListener(
            'webglcontextlost',
            this.#contextLostHandler
        );

        canvas.addEventListener(
            'webglcontextrestored',
            this.#contextRestoredHandler
        );

        this.configureContext();

        const width =
            resolvedConfiguration.width ??
            canvas.clientWidth;

        const height =
            resolvedConfiguration.height ??
            canvas.clientHeight;

        if (width > 0 && height > 0) {
            this.resize(width, height);
        }
    }

    get context() {
        return this.gl;
    }

    configureContext() {
        const gl = this.gl;
        const configuration = this.configuration;

        gl.clearColor(...configuration.clearColor);
        gl.clearDepth(configuration.clearDepth);

        if (configuration.enableDepthTest) {
            gl.enable(gl.DEPTH_TEST);
            gl.depthFunc(gl.LEQUAL);
        } else {
            gl.disable(gl.DEPTH_TEST);
        }

        return this;
    }

    onResize() {
        this.gl.viewport(
            0,
            0,
            this.canvas.width,
            this.canvas.height
        );
    }

    clear() {
        const gl = this.gl;
        let mask = gl.COLOR_BUFFER_BIT;

        if (this.configuration.enableDepthTest) {
            mask |= gl.DEPTH_BUFFER_BIT;
        }

        gl.clear(mask);

        return this;
    }

    render(frame) {
        if (this.isContextLost) {
            return;
        }

        if (this.configuration.clearBeforeRender) {
            this.clear();
        }

        this.configuration.onRender?.(
            this.gl,
            frame,
            this
        );
    }

    dispose() {
        if (this.isDisposed) {
            return;
        }

        this.canvas.removeEventListener(
            'webglcontextlost',
            this.#contextLostHandler
        );

        this.canvas.removeEventListener(
            'webglcontextrestored',
            this.#contextRestoredHandler
        );

        super.dispose();
    }
}
