import { GEOMETRY_EPSILON, nearlyEqual, requireFiniteNumber, requireInstance } from './internal.js';

export class Vector3 {
    constructor(x = 0, y = 0, z = 0) {
        requireFiniteNumber(x, 'x');
        requireFiniteNumber(y, 'y');
        requireFiniteNumber(z, 'z');

        this.x = x;
        this.y = y;
        this.z = z;
    }

    get magnitudeSquared() {
        return (
            this.x * this.x +
            this.y * this.y +
            this.z * this.z
        );
    }

    get magnitude() {
        return Math.sqrt(this.magnitudeSquared);
    }

    add(other) {
        requireInstance(other, Vector3, 'other');

        return new Vector3(
            this.x + other.x,
            this.y + other.y,
            this.z + other.z
        );
    }

    subtract(other) {
        requireInstance(other, Vector3, 'other');

        return new Vector3(
            this.x - other.x,
            this.y - other.y,
            this.z - other.z
        );
    }

    multiply(scalar) {
        requireFiniteNumber(scalar, 'scalar');

        return new Vector3(
            this.x * scalar,
            this.y * scalar,
            this.z * scalar
        );
    }

    divide(scalar) {
        requireFiniteNumber(scalar, 'scalar');

        if (scalar === 0) {
            throw new RangeError(
                'Cannot divide a vector by zero.'
            );
        }

        return new Vector3(
            this.x / scalar,
            this.y / scalar,
            this.z / scalar
        );
    }

    dot(other) {
        requireInstance(other, Vector3, 'other');

        return (
            this.x * other.x +
            this.y * other.y +
            this.z * other.z
        );
    }

    cross(other) {
        requireInstance(other, Vector3, 'other');

        return new Vector3(
            this.y * other.z - this.z * other.y,
            this.z * other.x - this.x * other.z,
            this.x * other.y - this.y * other.x
        );
    }

    distanceTo(other) {
        return this.subtract(other).magnitude;
    }

    // Same zero-length guard as Vector2.normalize(); keeps normal/direction math from
    // producing NaN when a mesh contains degenerate (zero-area) geometry.
    normalize() {
        const magnitude = this.magnitude;

        return magnitude <= GEOMETRY_EPSILON
            ? Vector3.zero
            : this.divide(magnitude);
    }

    equals(other, epsilon = GEOMETRY_EPSILON) {
        return (
            other instanceof Vector3 &&
            nearlyEqual(this.x, other.x, epsilon) &&
            nearlyEqual(this.y, other.y, epsilon) &&
            nearlyEqual(this.z, other.z, epsilon)
        );
    }

    clone() {
        return new Vector3(
            this.x,
            this.y,
            this.z
        );
    }

    static get zero() {
        return new Vector3(0, 0, 0);
    }

    static get one() {
        return new Vector3(1, 1, 1);
    }
}
