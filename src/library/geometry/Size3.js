import { GEOMETRY_EPSILON, nearlyEqual, requireNonNegativeNumber } from './internal.js';

export class Size3 {
    constructor(
        width = 0,
        height = 0,
        depth = 0
    ) {
        requireNonNegativeNumber(width, 'width');
        requireNonNegativeNumber(height, 'height');
        requireNonNegativeNumber(depth, 'depth');

        this.width = width;
        this.height = height;
        this.depth = depth;
    }

    get volume() {
        return (
            this.width *
            this.height *
            this.depth
        );
    }

    equals(other, epsilon = GEOMETRY_EPSILON) {
        return (
            other instanceof Size3 &&
            nearlyEqual(
                this.width,
                other.width,
                epsilon
            ) &&
            nearlyEqual(
                this.height,
                other.height,
                epsilon
            ) &&
            nearlyEqual(
                this.depth,
                other.depth,
                epsilon
            )
        );
    }

    clone() {
        return new Size3(
            this.width,
            this.height,
            this.depth
        );
    }

    static get zero() {
        return new Size3(0, 0, 0);
    }
}
