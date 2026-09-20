import { WebGLCanvasController } from './WebGLCanvasController.js';

/** Owns a WebGL scene, responsive sizing, GPU restoration, and disposal. */
export class WebGLCanvasStage {
    #scene;
    #observer;
    #events = new AbortController();
    #disposed = false;
    constructor(canvas, scene, { onContextRestored = null, ...configuration } = {}) {
        if (!scene || typeof scene.render !== 'function') throw new TypeError('scene must provide render(gl, frame, controller).');
        // Private, matching Canvas2DStage: the scene is wired through the
        // constructor's onUpdate/onRender callbacks, so nothing outside this
        // class needs direct access to it.
        this.#scene = scene;
        this.controller = new WebGLCanvasController(canvas, {
            ...configuration,
            onUpdate: (frame, controller) => scene.update?.(frame, controller),
            onRender: (gl, frame, controller) => scene.render(gl, frame, controller)
        });
        // If GPU resource setup fails partway through, unwind what was already
        // created instead of leaving a half-initialized controller/scene alive.
        try { scene.initialize?.(this.controller.gl); }
        catch (error) { scene.dispose?.(); this.controller.dispose(); throw error; }
        canvas.addEventListener('webglcontextrestored', () => {
            if (this.#disposed) return;
            try {
                scene.initialize?.(this.controller.gl); this.render(); onContextRestored?.();
            } catch (error) {
                if (configuration.onError) configuration.onError(error);
                else throw error;
            }
        }, { signal: this.#events.signal });
        this.#observer = new ResizeObserver(() => this.resize());
        this.#observer.observe(canvas);
        this.resize();
    }
    resize() {
        if (this.#disposed) return;
        this.controller.resizeToDisplaySize();
        this.#scene.resize?.(this.controller.width, this.controller.height, this.controller.pixelRatio, this.controller);
        this.render();
    }
    // Renders on demand (not via controller.start()'s animation loop) because a
    // static mesh viewer only needs a new frame after a resize or camera
    // change, not continuously.
    render() { if (!this.#disposed) this.controller.renderOnce(); }
    dispose() {
        if (this.#disposed) return;
        this.#disposed = true; this.#events.abort(); this.#observer.disconnect();
        this.#scene.dispose?.(); this.controller.dispose();
    }
}
