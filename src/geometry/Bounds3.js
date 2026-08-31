import { Vector3 } from './Vector3.js';
import { Size3 } from './Size3.js';
import { requireInstance, requireNonEmptyArray } from './internal.js';

export class Bounds3 {
    constructor(
        min = Vector3.zero,
        max = Vector3.zero
    ) {
        requireInstance(min, Vector3, 'min');
        requireInstance(max, Vector3, 'max');

        if (
            min.x > max.x ||
            min.y > max.y ||
            min.z > max.z
        ) {
            throw new RangeError(
                'Bounds minimum cannot exceed its maximum.'
            );
        }

        this.min = min;
        this.max = max;
    }

    get width() {
        return this.max.x - this.min.x;
    }

    get height() {
        return this.max.y - this.min.y;
    }

    get depth() {
        return this.max.z - this.min.z;
    }

    get size() {
        return new Size3(
            this.width,
            this.height,
            this.depth
        );
    }

    get center() {
        return this.min
            .add(this.max)
            .multiply(0.5);
    }

    get volume() {
        return this.size.volume;
    }

    contains(point) {
        requireInstance(point, Vector3, 'point');

        return (
            point.x >= this.min.x &&
            point.x <= this.max.x &&
            point.y >= this.min.y &&
            point.y <= this.max.y &&
            point.z >= this.min.z &&
            point.z <= this.max.z
        );
    }

    intersects(other) {
        requireInstance(other, Bounds3, 'other');

        return !(
            this.max.x < other.min.x ||
            this.min.x > other.max.x ||
            this.max.y < other.min.y ||
            this.min.y > other.max.y ||
            this.max.z < other.min.z ||
            this.min.z > other.max.z
        );
    }

    expandToInclude(point) {
        requireInstance(point, Vector3, 'point');

        return new Bounds3(
            new Vector3(
                Math.min(this.min.x, point.x),
                Math.min(this.min.y, point.y),
                Math.min(this.min.z, point.z)
            ),
            new Vector3(
                Math.max(this.max.x, point.x),
                Math.max(this.max.y, point.y),
                Math.max(this.max.z, point.z)
            )
        );
    }

    static fromPoints(points) {
        requireNonEmptyArray(points, 'points');

        points.forEach((point, index) =>
            requireInstance(
                point,
                Vector3,
                `points[${index}]`
            )
        );

        let minX = points[0].x;
        let minY = points[0].y;
        let minZ = points[0].z;
        let maxX = points[0].x;
        let maxY = points[0].y;
        let maxZ = points[0].z;

        for (let i = 1; i < points.length; i++) {
            const point = points[i];

            minX = Math.min(minX, point.x);
            minY = Math.min(minY, point.y);
            minZ = Math.min(minZ, point.z);

            maxX = Math.max(maxX, point.x);
            maxY = Math.max(maxY, point.y);
            maxZ = Math.max(maxZ, point.z);
        }

        return new Bounds3(
            new Vector3(minX, minY, minZ),
            new Vector3(maxX, maxY, maxZ)
        );
    }
}
