import { Vector2 } from './Vector2.js';
import { Size2 } from './Size2.js';
import { requireInstance, requireNonEmptyArray } from './internal.js';

export class Bounds2 {
    constructor(
        min = Vector2.zero,
        max = Vector2.zero
    ) {
        requireInstance(min, Vector2, 'min');
        requireInstance(max, Vector2, 'max');

        if (
            min.x > max.x ||
            min.y > max.y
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

    get size() {
        return new Size2(
            this.width,
            this.height
        );
    }

    get center() {
        return this.min
            .add(this.max)
            .multiply(0.5);
    }

    contains(point) {
        requireInstance(point, Vector2, 'point');

        return (
            point.x >= this.min.x &&
            point.x <= this.max.x &&
            point.y >= this.min.y &&
            point.y <= this.max.y
        );
    }

    intersects(other) {
        requireInstance(other, Bounds2, 'other');

        return !(
            this.max.x < other.min.x ||
            this.min.x > other.max.x ||
            this.max.y < other.min.y ||
            this.min.y > other.max.y
        );
    }

    expandToInclude(point) {
        requireInstance(point, Vector2, 'point');

        return new Bounds2(
            new Vector2(
                Math.min(this.min.x, point.x),
                Math.min(this.min.y, point.y)
            ),
            new Vector2(
                Math.max(this.max.x, point.x),
                Math.max(this.max.y, point.y)
            )
        );
    }

    static fromPoints(points) {
        requireNonEmptyArray(points, 'points');

        points.forEach((point, index) =>
            requireInstance(
                point,
                Vector2,
                `points[${index}]`
            )
        );

        let minX = points[0].x;
        let minY = points[0].y;
        let maxX = points[0].x;
        let maxY = points[0].y;

        for (let i = 1; i < points.length; i++) {
            const point = points[i];

            minX = Math.min(minX, point.x);
            minY = Math.min(minY, point.y);
            maxX = Math.max(maxX, point.x);
            maxY = Math.max(maxY, point.y);
        }

        return new Bounds2(
            new Vector2(minX, minY),
            new Vector2(maxX, maxY)
        );
    }
}
