import { Canvas2DController } from './Canvas2DController.js';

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
