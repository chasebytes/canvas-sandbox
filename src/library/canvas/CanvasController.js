import { CanvasFrame } from './CanvasFrame.js';
import { CanvasConfiguration } from './CanvasConfiguration.js';

export class CanvasController {
    #animationFrameId = null;
    #startedAt = null;
    #previousFrameAt = null;
    #pixelRatio = 1;
    #width = 0;
    #height = 0;
    #disposed = false;

    constructor(
        canvas,
        configuration = new CanvasConfiguration()
    ) {
        if (!(canvas instanceof HTMLCanvasElement)) {
            throw new TypeError(
                'canvas must be an HTMLCanvasElement.'
            );
        }

        if (!(configuration instanceof CanvasConfiguration)) {
            throw new TypeError(
                'configuration must be a CanvasConfiguration instance.'
            );
        }

        this.canvas = canvas;
        this.configuration = configuration;

        this.isRunning = false;
        this.frame = 0;
        this.elapsedTime = 0;
        this.deltaTime = 0;
    }

    get pixelRatio() {
        return this.#pixelRatio;
    }

    get width() {
        return this.#width;
    }

    get height() {
        return this.#height;
    }

    get isDisposed() {
        return this.#disposed;
    }

    resize(width, height) {
        this.#assertNotDisposed();

        if (
            !Number.isFinite(width) ||
            !Number.isFinite(height)
        ) {
            throw new TypeError(
                'Canvas dimensions must be finite numbers.'
            );
        }

        if (width <= 0 || height <= 0) {
            throw new RangeError(
                'Canvas dimensions must be greater than zero.'
            );
        }

        const ratio = this.configuration.useDevicePixelRatio
            ? window.devicePixelRatio || 1
            : 1;

        this.#width = width;
        this.#height = height;
        this.#pixelRatio = ratio;

        // CSS size stays in layout pixels so the element occupies the space the
        // page expects; the backing buffer is scaled up by the device pixel
        // ratio so drawing stays sharp on high-DPI screens.
        this.canvas.style.width = `${width}px`;
        this.canvas.style.height = `${height}px`;

        this.canvas.width = Math.round(width * ratio);
        this.canvas.height = Math.round(height * ratio);

        this.onResize(width, height, ratio);

        return this;
    }

    resizeToDisplaySize() {
        const width =
            this.configuration.width ??
            this.canvas.clientWidth;

        const height =
            this.configuration.height ??
            this.canvas.clientHeight;

        if (width <= 0 || height <= 0) {
            return false;
        }

        const desiredRatio =
            this.configuration.useDevicePixelRatio
                ? window.devicePixelRatio || 1
                : 1;

        // Skip the reallocation when nothing actually changed; resize() replaces
        // the backing buffer, which would otherwise clear the canvas every time
        // this is polled (e.g. from a ResizeObserver callback).
        if (
            width === this.width &&
            height === this.height &&
            desiredRatio === this.pixelRatio
        ) {
            return false;
        }

        this.resize(width, height);
        return true;
    }

    start() {
        this.#assertNotDisposed();

        if (this.isRunning) {
            return this;
        }

        this.isRunning = true;
        this.frame = 0;
        this.elapsedTime = 0;
        this.deltaTime = 0;

        this.#startedAt = null;
        this.#previousFrameAt = null;

        this.#animationFrameId =
            requestAnimationFrame(this.#animate);

        return this;
    }

    stop() {
        this.isRunning = false;

        if (this.#animationFrameId !== null) {
            cancelAnimationFrame(this.#animationFrameId);
            this.#animationFrameId = null;
        }

        return this;
    }

    renderOnce(deltaTime = 0) {
        this.#assertNotDisposed();

        if (
            !Number.isFinite(deltaTime) ||
            deltaTime < 0
        ) {
            throw new RangeError(
                'deltaTime cannot be negative.'
            );
        }

        const frame = new CanvasFrame({
            number: this.frame,
            timestamp: performance.now(),
            deltaTime,
            rawDeltaTime: deltaTime,
            elapsedTime: this.elapsedTime,
            width: this.width,
            height: this.height
        });

        this.update(frame);
        this.render(frame);
        this.frame++;

        return this;
    }

    #animate = timestamp => {
        if (!this.isRunning) {
            return;
        }

        this.#startedAt ??= timestamp;
        this.#previousFrameAt ??= timestamp;

        const rawDeltaTime =
            (timestamp - this.#previousFrameAt) / 1000;

        // Clamp so a stalled tab (backgrounded, breakpoint hit, etc.) doesn't
        // hand the scene a huge deltaTime on the next frame and cause a jump;
        // rawDeltaTime is still passed through for callers that want the truth.
        this.deltaTime = Math.min(
            rawDeltaTime,
            this.configuration.maxDeltaTime
        );

        this.elapsedTime =
            (timestamp - this.#startedAt) / 1000;

        this.#previousFrameAt = timestamp;

        const frame = new CanvasFrame({
            number: this.frame,
            timestamp,
            deltaTime: this.deltaTime,
            rawDeltaTime,
            elapsedTime: this.elapsedTime,
            width: this.width,
            height: this.height
        });

        try {
            this.update(frame);
            this.render(frame);
            this.frame++;
        } catch (error) {
            this.stop();

            if (this.configuration.onError) {
                this.configuration.onError(
                    error,
                    frame,
                    this
                );

                return;
            }

            // Re-throw asynchronously so it still surfaces as an unhandled error
            // (visible in the console/onerror) without unwinding through
            // requestAnimationFrame's own caller.
            setTimeout(() => {
                throw error;
            });

            return;
        }

        this.#animationFrameId =
            requestAnimationFrame(this.#animate);
    };

    update(frame) {
        this.configuration.onUpdate?.(frame, this);
    }

    render(frame) {
        throw new Error(
            'render(frame) must be implemented by a subclass.'
        );
    }

    clear() {
        throw new Error(
            'clear() must be implemented by a subclass.'
        );
    }

    onResize(width, height, pixelRatio) {
        // Override for context-specific resize behavior.
    }

    dispose() {
        if (this.#disposed) {
            return;
        }

        this.stop();
        this.#disposed = true;
    }

    #assertNotDisposed() {
        if (this.#disposed) {
            throw new Error(
                'This canvas controller has been disposed.'
            );
        }
    }
}
