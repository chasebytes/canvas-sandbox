import { MeshGeometry } from '../geometry/MeshGeometry.js';
import { Vertex3 } from '../geometry/Vertex3.js';
import { Vector3 } from '../geometry/Vector3.js';
import { Face } from '../geometry/Face.js';

export const MAX_FILE_BYTES = 16 * 1024 * 1024;
export const MAX_FACES = 50000;
export const MAX_VERTICES = 150000;
export const MAX_EDGES = 150000;

/** Imports indexed polygons into the library geometry model, welding exact duplicates. */
export function createMeshGeometry(vertices, faces) {
    if (!vertices.length || !faces.length) throw new Error('No polygon faces found in this file.');
    if (vertices.length > MAX_VERTICES || faces.length > MAX_FACES) throw new Error('Model exceeds the 50,000-face / 150,000-vertex limit.');
    const points = [], remap = [], unique = new Map();
    for (const vertex of vertices) {
        if (vertex.length !== 3 || vertex.some(value => !Number.isFinite(value) || Math.abs(value) > 1e100)) {
            throw new Error('Model contains invalid or out-of-range coordinates.');
        }
        const key = vertex.join(',');
        if (!unique.has(key)) {
            unique.set(key, points.length);
            points.push(new Vertex3(new Vector3(...vertex)));
        }
        remap.push(unique.get(key));
    }
    let edgeCount = 0;
    const polygons = faces.map(face => {
        edgeCount += face.length;
        // Bound work before MeshGeometry allocates its unique edge collection.
        if (edgeCount > MAX_EDGES * 2) throw new Error('Model has too many polygon edges.');
        const indices = face.map(index => {
            if (!Number.isInteger(index) || index < 0 || index >= vertices.length) throw new Error('A face references a missing vertex.');
            return remap[index];
        });
        return new Face(indices);
    });
    return new MeshGeometry({ vertices: points, faces: polygons });
}

/** Cache derived geometry once, leaving the source mesh and its units unchanged. */
export function prepareWireframe(mesh) {
    if (!(mesh instanceof MeshGeometry)) throw new TypeError('Expected a MeshGeometry.');
    mesh.validate();
    const center = mesh.bounds?.center;
    if (!center) throw new Error('Model has no drawable geometry.');
    const points = mesh.vertices.map(vertex => vertex.position.subtract(center));
    let radius = 0;
    for (const point of points) radius = Math.max(radius, point.magnitude);
    const edges = mesh.edges;
    if (!radius || !edges.length) throw new Error('Model has no drawable geometry.');
    if (edges.length > MAX_EDGES) throw new Error('Model exceeds the 150,000-edge limit.');
    return {
        positions: Float64Array.from(points.flatMap(point => [point.x / radius, point.y / radius, point.z / radius])),
        edges: Uint32Array.from(edges.flatMap(edge => [edge.vertexA, edge.vertexB])),
        faceCount: mesh.faces.length
    };
}
