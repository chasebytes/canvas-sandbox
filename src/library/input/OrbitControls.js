/** Captured pointer gestures and focused keyboard controls for an orbit camera. */
export class OrbitControls {
    // A single AbortController lets dispose() remove every listener registered
    // through `listen` in one call instead of tracking each handler reference.
    #events = new AbortController();
    #pointers = new Map();
    constructor(element, camera, onChange = () => {}) {
        this.mode = 'rotate';
        const listen = (name, callback, options = {}) => element.addEventListener(name, callback, { ...options, signal: this.#events.signal });
        listen('contextmenu', event => event.preventDefault());
        listen('pointerdown', event => {
            if (event.button > 2) return;
            event.preventDefault(); element.focus(); element.setPointerCapture(event.pointerId);
            this.#pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        });
        listen('pointermove', event => {
            const previous = this.#pointers.get(event.pointerId);
            if (!previous) return;
            const next = { x: event.clientX, y: event.clientY };
            const other = [...this.#pointers.entries()].find(([id]) => id !== event.pointerId)?.[1];
            const bounds = element.getBoundingClientRect();
            if (other) {
                // Two-finger touch: pinch distance drives zoom, midpoint drives pan.
                const before = Math.hypot(previous.x - other.x, previous.y - other.y);
                const after = Math.hypot(next.x - other.x, next.y - other.y);
                // Guard against near-zero distances so a momentary finger overlap
                // doesn't produce a huge or divide-by-near-zero zoom ratio.
                if (before > 1 && after > 1) camera.zoomBy(after / before);
                camera.pan((next.x - previous.x) / 2, (next.y - previous.y) / 2, bounds.width, bounds.height);
            // Right (2) or middle (4) button held, Shift, or explicit pan mode all
            // pan instead of rotate, matching common CAD/3D-viewer conventions.
            } else if (this.mode === 'pan' || event.shiftKey || (event.buttons & 6)) {
                camera.pan(next.x - previous.x, next.y - previous.y, bounds.width, bounds.height);
            } else camera.rotate((next.x - previous.x) * 0.008, (next.y - previous.y) * 0.008);
            this.#pointers.set(event.pointerId, next); onChange();
        });
        for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(name, event => this.#pointers.delete(event.pointerId));
        listen('blur', () => this.#pointers.clear());
        listen('wheel', event => {
            event.preventDefault();
            // deltaY's unit depends on deltaMode (pixels/lines/pages), so normalize
            // to an approximate pixel delta before feeding it to the zoom curve.
            const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientHeight : 1);
            // exp() gives a multiplicative (not linear) zoom step, so each wheel
            // tick feels consistent whether already zoomed in or out; the clamp
            // keeps one large trackpad delta from jumping too far.
            camera.zoomBy(Math.exp(-Math.max(-200, Math.min(200, delta)) * 0.002)); onChange();
        }, { passive: false });
        listen('keydown', event => {
            const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
            const direction = directions[event.key];
            if (direction) {
                if (event.shiftKey) camera.pan(direction[0] * 20, direction[1] * 20, element.clientWidth, element.clientHeight);
                else camera.rotate(direction[0] * 0.1, direction[1] * 0.1);
            } else if (['+', '='].includes(event.key)) camera.zoomBy(1.15);
            else if (event.key === '-') camera.zoomBy(1 / 1.15);
            else if (event.key.toLowerCase() === 'r') camera.reset();
            else return;
            event.preventDefault(); onChange();
        });
    }
    dispose() { this.#events.abort(); this.#pointers.clear(); }
}
