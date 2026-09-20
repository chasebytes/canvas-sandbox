import { requireVertexIndex } from './internal.js';

export class Edge {
    constructor(vertexA, vertexB) {
        requireVertexIndex(
            vertexA,
            'vertexA'
        );

        requireVertexIndex(
            vertexB,
            'vertexB'
        );

        if (vertexA === vertexB) {
            throw new RangeError(
                'An edge must connect two different vertices.'
            );
        }

        // Storing indices in sorted order makes `key` order-independent, so two faces that
        // share an edge in opposite winding directions still collapse to the same edge.
        this.vertexA = Math.min(
            vertexA,
            vertexB
        );

        this.vertexB = Math.max(
            vertexA,
            vertexB
        );
    }

    get key() {
        return `${this.vertexA}:${this.vertexB}`;
    }

    containsVertex(index) {
        requireVertexIndex(index, 'index');

        return (
            this.vertexA === index ||
            this.vertexB === index
        );
    }

    equals(other) {
        return (
            other instanceof Edge &&
            this.vertexA === other.vertexA &&
            this.vertexB === other.vertexB
        );
    }
}
