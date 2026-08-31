import { Vector2 } from './Vector2.js';
import { requireFiniteNumber, requireInstance } from './internal.js';

export class Line2 {
    constructor(start, end) {
        requireInstance(start, Vector2, 'start');
        requireInstance(end, Vector2, 'end');

        this.start = start;
        this.end = end;
    }

    get length() {
        return this.start.distanceTo(this.end);
    }

    get direction() {
        return this.end
            .subtract(this.start)
            .normalize();
    }

    pointAt(t) {
        requireFiniteNumber(t, 't');

        return this.start.add(
            this.end
                .subtract(this.start)
                .multiply(t)
        );
    }
}
