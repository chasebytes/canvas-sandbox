import { Vertex3 } from './Vertex3.js';
import { Face } from './Face.js';
import { requireInstance, requireNonEmptyArray } from './internal.js';

export class Triangle extends Face {
    constructor(vertexA, vertexB, vertexC) {
        super([
            vertexA,
            vertexB,
            vertexC
        ]);
    }

    get vertexA() {
        return this.vertexIndices[0];
    }

    get vertexB() {
        return this.vertexIndices[1];
    }

    get vertexC() {
        return this.vertexIndices[2];
    }

    calculateNormal(vertices) {
        const { a, b, c } =
            this.#getPositions(vertices);

        return b
            .subtract(a)
            .cross(c.subtract(a))
            .normalize();
    }

    calculateArea(vertices) {
        const { a, b, c } =
            this.#getPositions(vertices);

        return (
            b
                .subtract(a)
                .cross(c.subtract(a))
                .magnitude * 0.5
        );
    }

    #getPositions(vertices) {
        requireNonEmptyArray(
            vertices,
            'vertices'
        );

        const selected = [
            this.vertexA,
            this.vertexB,
            this.vertexC
        ].map(index => {
            const vertex = vertices[index];

            requireInstance(
                vertex,
                Vertex3,
                `vertices[${index}]`
            );

            return vertex.position;
        });

        return {
            a: selected[0],
            b: selected[1],
            c: selected[2]
        };
    }
}
