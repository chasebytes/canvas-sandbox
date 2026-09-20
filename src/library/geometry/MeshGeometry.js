import { Bounds3 } from './Bounds3.js';
import { Vertex3 } from './Vertex3.js';
import { Face } from './Face.js';
import { requireInstance } from './internal.js';

export class MeshGeometry {
    constructor({
        vertices = [],
        faces = []
    } = {}) {
        if (
            !Array.isArray(vertices) ||
            !Array.isArray(faces)
        ) {
            throw new TypeError(
                'vertices and faces must be arrays.'
            );
        }

        this.vertices = [...vertices];
        this.faces = [...faces];

        this.validate();
    }

    get bounds() {
        if (this.vertices.length === 0) {
            return null;
        }

        return Bounds3.fromPoints(
            this.vertices.map(
                vertex => vertex.position
            )
        );
    }

    get edges() {
        // Adjacent faces each emit the edge they share; keying by Edge.key (vertex-order
        // independent) collapses those duplicates down to one edge per shared boundary.
        const uniqueEdges = new Map();

        for (const face of this.faces) {
            for (const edge of face.getEdges()) {
                uniqueEdges.set(
                    edge.key,
                    edge
                );
            }
        }

        return [
            ...uniqueEdges.values()
        ];
    }

    addVertex(vertex) {
        requireInstance(
            vertex,
            Vertex3,
            'vertex'
        );

        this.vertices.push(vertex);

        return this.vertices.length - 1;
    }

    addFace(face) {
        this.validateFace(face);
        this.faces.push(face);

        return this;
    }

    validate() {
        this.vertices.forEach(
            (vertex, index) =>
                requireInstance(
                    vertex,
                    Vertex3,
                    `vertices[${index}]`
                )
        );

        this.faces.forEach(face =>
            this.validateFace(face)
        );

        return true;
    }

    validateFace(face) {
        requireInstance(
            face,
            Face,
            'face'
        );

        for (
            const index of
            face.vertexIndices
        ) {
            if (
                index >=
                this.vertices.length
            ) {
                throw new RangeError(
                    `Face references missing vertex ${index}.`
                );
            }
        }

        return true;
    }
}
