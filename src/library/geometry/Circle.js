import { Vector2 } from './Vector2.js';
import { Bounds2 } from './Bounds2.js';
import { requireNonNegativeNumber, requireInstance } from './internal.js';

export class Circle {
    constructor(center, radius) {
        requireInstance(
            center,
            Vector2,
            'center'
        );

        requireNonNegativeNumber(
            radius,
            'radius'
        );

        this.center = center;
        this.radius = radius;
    }

    get diameter() {
        return this.radius * 2;
    }

    get area() {
        return Math.PI * this.radius ** 2;
    }

    get circumference() {
        return Math.PI * this.diameter;
    }

    get bounds() {
        return new Bounds2(
            new Vector2(
                this.center.x - this.radius,
                this.center.y - this.radius
            ),
            new Vector2(
                this.center.x + this.radius,
                this.center.y + this.radius
            )
        );
    }

    contains(point) {
        requireInstance(
            point,
            Vector2,
            'point'
        );

        return (
            this.center.distanceTo(point) <=
            this.radius
        );
    }

    intersects(other) {
        requireInstance(
            other,
            Circle,
            'other'
        );

        return (
            this.center.distanceTo(other.center) <=
            this.radius + other.radius
        );
    }
}
