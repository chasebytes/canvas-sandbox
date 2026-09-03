import { Vector2 } from './Vector2.js';
import { Size2 } from './Size2.js';
import { Bounds2 } from './Bounds2.js';
import { requireInstance } from './internal.js';

export class Rectangle {
    constructor(position, size) {
        requireInstance(
            position,
            Vector2,
            'position'
        );

        requireInstance(
            size,
            Size2,
            'size'
        );

        this.position = position;
        this.size = size;
    }

    get left() {
        return this.position.x;
    }

    get top() {
        return this.position.y;
    }

    get right() {
        return (
            this.position.x +
            this.size.width
        );
    }

    get bottom() {
        return (
            this.position.y +
            this.size.height
        );
    }

    get center() {
        return new Vector2(
            this.left + this.size.width / 2,
            this.top + this.size.height / 2
        );
    }

    get bounds() {
        return new Bounds2(
            this.position,
            new Vector2(
                this.right,
                this.bottom
            )
        );
    }

    contains(point) {
        return this.bounds.contains(point);
    }

    intersects(other) {
        requireInstance(
            other,
            Rectangle,
            'other'
        );

        return this.bounds.intersects(
            other.bounds
        );
    }
}
