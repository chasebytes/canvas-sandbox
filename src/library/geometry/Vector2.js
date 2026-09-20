import { GEOMETRY_EPSILON, nearlyEqual, requireFiniteNumber, requireInstance } from './internal.js';

export class Vector2 {
    constructor(x = 0, y = 0) {
        requireFiniteNumber(x, 'x');
        requireFiniteNumber(y, 'y');

        this.x = x;
        this.y = y;
    }

    get magnitudeSquared() {
        return this.x * this.x + this.y * this.y;
    }

    get magnitude() {
        return Math.sqrt(this.magnitudeSquared);
    }

    add(other) {
        requireInstance(other, Vector2, 'other');

        return new Vector2(
            this.x + other.x,
            this.y + other.y
        );
    }

    subtract(other) {
        requireInstance(other, Vector2, 'other');

        return new Vector2(
            this.x - other.x,
            this.y - other.y
        );
    }

    multiply(scalar) {
        requireFiniteNumber(scalar, 'scalar');

        return new Vector2(
            this.x * scalar,
            this.y * scalar
        );
    }

    divide(scalar) {
        requireFiniteNumber(scalar, 'scalar');

        if (scalar === 0) {
            throw new RangeError(
                'Cannot divide a vector by zero.'
            );
        }

        return new Vector2(
            this.x / scalar,
            this.y / scalar
        );
    }

    dot(other) {
        requireInstance(other, Vector2, 'other');

        return (
            this.x * other.x +
            this.y * other.y
        );
    }

    distanceTo(other) {
        return this.subtract(other).magnitude;
    }

    // Returns zero instead of throwing/NaN for a near-zero vector, so callers doing
    // direction math (e.g. Line2.direction) don't need their own zero-length guard.
    normalize() {
        const magnitude = this.magnitude;

        return magnitude <= GEOMETRY_EPSILON
            ? Vector2.zero
            : this.divide(magnitude);
    }

    equals(other, epsilon = GEOMETRY_EPSILON) {
        return (
            other instanceof Vector2 &&
            nearlyEqual(this.x, other.x, epsilon) &&
            nearlyEqual(this.y, other.y, epsilon)
        );
    }

    clone() {
        return new Vector2(this.x, this.y);
    }

    static get zero() {
        return new Vector2(0, 0);
    }

    static get one() {
        return new Vector2(1, 1);
    }
}
