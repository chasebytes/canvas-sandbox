export class PointerTracker {
    #element;
    #eventTarget;
    #documentElement;
    #clientX = 0;
    #clientY = 0;
    #active = false;
    #downButtons = new Set();
    #pressedButtons = new Set();
    #releasedButtons = new Set();
    #disposed = false;
    #onPointerMove;
    #onPointerLeave;
    #onPointerDown;
    #onPointerUp;
    #onBlur;

    constructor(element, { eventTarget = element?.ownerDocument?.defaultView } = {}) {
        if (!(element instanceof Element)) {
            throw new TypeError('element must be a DOM Element.');
        }
        if (!eventTarget?.addEventListener) {
            throw new TypeError('eventTarget must be an EventTarget.');
        }

        this.#element = element;
        this.#eventTarget = eventTarget;
        this.#documentElement = element.ownerDocument.documentElement;
        this.#onPointerMove = (event) => {
            this.#clientX = event.clientX;
            this.#clientY = event.clientY;
            this.#active = true;
        };
        this.#onPointerLeave = () => { this.#active = false; };
        this.#onPointerDown = (event) => {
            this.#downButtons.add(event.button);
            this.#pressedButtons.add(event.button);
        };
        this.#onPointerUp = (event) => {
            this.#downButtons.delete(event.button);
            this.#releasedButtons.add(event.button);
        };
        this.#onBlur = () => this.reset();

        this.#eventTarget.addEventListener('pointermove', this.#onPointerMove, { passive: true });
        this.#eventTarget.addEventListener('pointerdown', this.#onPointerDown, { passive: true });
        this.#eventTarget.addEventListener('pointerup', this.#onPointerUp, { passive: true });
        this.#eventTarget.addEventListener('pointercancel', this.#onPointerUp, { passive: true });
        // Bound to the document rather than the target element so "active"
        // turns off only when the pointer truly leaves the viewport, not when
        // it merely passes over a child/sibling element.
        this.#documentElement.addEventListener('pointerleave', this.#onPointerLeave);
        element.ownerDocument.defaultView.addEventListener('blur', this.#onBlur);
    }

    get active() { return this.#active; }
    get downButtons() { return new Set(this.#downButtons); }
    get pressedButtons() { return new Set(this.#pressedButtons); }
    get releasedButtons() { return new Set(this.#releasedButtons); }

    // Recomputed from the raw client coordinates on every read (rather than
    // cached at move time) so it stays correct across scrolling/layout shifts
    // that happen between pointer events without needing their own listener.
    get position() {
        const bounds = this.#element.getBoundingClientRect();
        return { x: this.#clientX - bounds.left, y: this.#clientY - bounds.top };
    }

    isButtonDown(button = 0) { return this.#downButtons.has(button); }
    wasButtonPressed(button = 0) { return this.#pressedButtons.has(button); }
    wasButtonReleased(button = 0) { return this.#releasedButtons.has(button); }

    endFrame() {
        this.#pressedButtons.clear();
        this.#releasedButtons.clear();
    }

    reset() {
        this.#active = false;
        this.#downButtons.clear();
        this.endFrame();
    }

    dispose() {
        if (this.#disposed) return;
        this.#eventTarget.removeEventListener('pointermove', this.#onPointerMove);
        this.#eventTarget.removeEventListener('pointerdown', this.#onPointerDown);
        this.#eventTarget.removeEventListener('pointerup', this.#onPointerUp);
        this.#eventTarget.removeEventListener('pointercancel', this.#onPointerUp);
        this.#documentElement.removeEventListener('pointerleave', this.#onPointerLeave);
        this.#element.ownerDocument.defaultView.removeEventListener('blur', this.#onBlur);
        this.reset();
        this.#disposed = true;
    }
}
