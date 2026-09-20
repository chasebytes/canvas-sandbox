export class KeyboardTracker {
    #target;
    #preventDefaultCodes;
    #ignoreEditableTargets;
    #down = new Set();
    #pressed = new Set();
    #released = new Set();
    #disposed = false;
    #onKeyDown;
    #onKeyUp;
    #onBlur;

    constructor({
        target = window,
        preventDefaultCodes = [],
        ignoreEditableTargets = true
    } = {}) {
        if (!target?.addEventListener) {
            throw new TypeError('target must be an EventTarget.');
        }

        this.#target = target;
        this.#preventDefaultCodes = new Set(preventDefaultCodes);
        this.#ignoreEditableTargets = ignoreEditableTargets;
        this.#onKeyDown = (event) => {
            if (this.#shouldIgnore(event)) return;
            if (this.#preventDefaultCodes.has(event.code)) event.preventDefault();
            // Auto-repeat keydown events (and a key already tracked as down) are
            // ignored so "pressed" reflects the edge, not every OS repeat tick.
            if (event.repeat || this.#down.has(event.code)) return;
            this.#down.add(event.code);
            this.#pressed.add(event.code);
        };
        this.#onKeyUp = (event) => {
            if (this.#shouldIgnore(event)) return;
            if (this.#preventDefaultCodes.has(event.code)) event.preventDefault();
            this.#down.delete(event.code);
            this.#released.add(event.code);
        };
        // Losing window focus (alt-tab, devtools, etc.) means keyup events for
        // currently-down keys may never arrive, so treat blur as "release everything".
        this.#onBlur = () => this.reset();

        this.#target.addEventListener('keydown', this.#onKeyDown);
        this.#target.addEventListener('keyup', this.#onKeyUp);
        this.#target.addEventListener('blur', this.#onBlur);
    }

    get isDisposed() { return this.#disposed; }
    get downCodes() { return new Set(this.#down); }
    get pressedCodes() { return new Set(this.#pressed); }
    get releasedCodes() { return new Set(this.#released); }

    isDown(...codes) { return codes.some(code => this.#down.has(code)); }
    wasPressed(...codes) { return codes.some(code => this.#pressed.has(code)); }
    wasReleased(...codes) { return codes.some(code => this.#released.has(code)); }

    // pressed/released are edge sets meant to be read once per game-loop tick;
    // callers call this after consuming them so the next frame starts clean
    // instead of re-reporting the same edge forever.
    endFrame() {
        this.#pressed.clear();
        this.#released.clear();
    }

    reset() {
        this.#down.clear();
        this.endFrame();
    }

    dispose() {
        if (this.#disposed) return;
        this.#target.removeEventListener('keydown', this.#onKeyDown);
        this.#target.removeEventListener('keyup', this.#onKeyUp);
        this.#target.removeEventListener('blur', this.#onBlur);
        this.reset();
        this.#disposed = true;
    }

    // Lets a page host both gameplay and ordinary form fields without game
    // shortcuts (e.g. arrow keys, space) hijacking text input.
    #shouldIgnore(event) {
        if (!this.#ignoreEditableTargets) return false;
        const tagName = event.target?.tagName?.toLowerCase();
        return event.target?.isContentEditable || tagName === 'input' || tagName === 'textarea' || tagName === 'select';
    }
}
