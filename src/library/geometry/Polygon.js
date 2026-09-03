import { Vector2 } from './Vector2.js';
import { Bounds2 } from './Bounds2.js';
import { requireInstance } from './internal.js';

export class Polygon {
    constructor(vertices = []) {
        if (!Array.isArray(vertices)) {
            throw new TypeError(
                'vertices must be an array.'
            );
        }

        vertices.forEach((vertex, index) =>
            requireInstance(
                vertex,
                Vector2,
                `vertices[${index}]`
            )
        );

        this.vertices = [...vertices];
    }

    get vertexCount() {
        return this.vertices.length;
    }

    get bounds() {
        return this.vertices.length === 0
            ? null
            : Bounds2.fromPoints(this.vertices);
    }

    addVertex(vertex) {
        requireInstance(
            vertex,
            Vector2,
            'vertex'
        );

        this.vertices.push(vertex);

        return this;
    }
}
