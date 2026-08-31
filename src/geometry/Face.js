import { Edge } from './Edge.js';
import { requireVertexIndex, requireNonEmptyArray } from './internal.js';

export class Face {
    constructor(vertexIndices) {
        requireNonEmptyArray(
            vertexIndices,
            'vertexIndices'
        );

        if (vertexIndices.length < 3) {
            throw new RangeError(
                'A face requires at least three vertices.'
            );
        }

        vertexIndices.forEach(
            (index, position) =>
                requireVertexIndex(
                    index,
                    `vertexIndices[${position}]`
                )
        );

        if (
            new Set(vertexIndices).size !==
            vertexIndices.length
        ) {
            throw new RangeError(
                'A face cannot reference the same vertex more than once.'
            );
        }

        this.vertexIndices = [
            ...vertexIndices
        ];
    }

    get vertexCount() {
        return this.vertexIndices.length;
    }

    get isTriangle() {
        return this.vertexCount === 3;
    }

    getEdges() {
        return this.vertexIndices.map(
            (index, position) =>
                new Edge(
                    index,
                    this.vertexIndices[
                        (position + 1) %
                        this.vertexCount
                    ]
                )
        );
    }
}
