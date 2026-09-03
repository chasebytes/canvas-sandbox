import { GEOMETRY_EPSILON, nearlyEqual, requireNonNegativeNumber } from './internal.js';

export class Size2 {
    constructor(width = 0, height = 0) {
        requireNonNegativeNumber(width, 'width');
        requireNonNegativeNumber(height, 'height');

        this.width = width;
        this.height = height;
    }

    get area() {
        return this.width * this.height;
    }

    equals(other, epsilon = GEOMETRY_EPSILON) {
        return (
            other instanceof Size2 &&
            nearlyEqual(
                this.width,
                other.width,
                epsilon
            ) &&
            nearlyEqual(
                this.height,
                other.height,
                epsilon
            )
        );
    }

    clone() {
        return new Size2(
            this.width,
            this.height
        );
    }

    static get zero() {
        return new Size2(0, 0);
    }
}
