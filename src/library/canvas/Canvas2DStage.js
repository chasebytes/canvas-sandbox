import { Canvas2DController } from './Canvas2DController.js';

// Split from Canvas2DController so the controller can stay a general-purpose,
// scene-agnostic animation/sizing primitive while this class owns the
// scene-specific wiring (DOM observation, lifecycle callbacks, disposal order).
export class Canvas2DStage {
    #scene;
    #resizeObserver;
    #disposed = false;
    #sceneWidth = null;
    #sceneHeight = null;
    #scenePixelRatio = null;

    constructor(canvas, scene, configuration = {}) {
        if (!scene || typeof scene.render !== 'function') {
            throw new TypeError('scene must provide a render(ctx, frame, controller) function.');
        }

        this.#scene = scene;
        this.controller = new Canvas2DController(canvas, {
            ...configuration,
            onUpdate: (frame, controller) => scene.update?.(frame, controller),
            onRender: (ctx, frame, controller) => scene.render(ctx, frame, controller)
        });

        // ResizeObserver reacts to the canvas's actual box (CSS layout, container
        // queries, etc.), unlike a window 'resize' listener which only fires for
        // viewport changes and would miss e.g. a flex/grid item being resized.
        this.#resizeObserver = new ResizeObserver(() => this.resize());
        this.#resizeObserver.observe(canvas);
        this.resize();
    }

    get isDisposed() { return this.#disposed; }

    start() {
        this.#assertNotDisposed();
        this.controller.start();
        return this;
    }

    stop() {
        this.#assertNotDisposed();
        this.controller.stop();
        return this;
    }

    resize() {
        this.#assertNotDisposed();
        const changed = this.controller.resizeToDisplaySize();
        // Compared against the stage's own last-notified size, not `changed`,
        // so the scene still hears about the initial layout (and stays correct
        // if something ever resizes the controller outside this stage).
        const sceneSizeChanged =
            this.controller.width !== this.#sceneWidth ||
            this.controller.height !== this.#sceneHeight ||
            this.controller.pixelRatio !== this.#scenePixelRatio;

        if (sceneSizeChanged) {
            this.#sceneWidth = this.controller.width;
            this.#sceneHeight = this.controller.height;
            this.#scenePixelRatio = this.controller.pixelRatio;
            this.#scene.resize?.(
                this.controller.width,
                this.controller.height,
                this.controller.pixelRatio,
                this.controller
            );
        }
        return changed;
    }

    dispose() {
        if (this.#disposed) return;
        this.#resizeObserver.disconnect();
        this.#scene.dispose?.();
        this.controller.dispose();
        this.#disposed = true;
    }

    #assertNotDisposed() {
        if (this.#disposed) throw new Error('This canvas stage has been disposed.');
    }
}
