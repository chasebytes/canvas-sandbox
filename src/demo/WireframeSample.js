import { createMeshGeometry } from '../library/wireframe/mesh.js';

/** A triangulated torus knot, generated locally so the experiment opens with a model. */
export function createWireframeSample() {
    const vertices = [], faces = [], rings = 100, sides = 8;
    // (3,2) torus knot centerline: a closed curve that winds through a torus without self-intersecting,
    // chosen because it produces an interesting wireframe silhouette from every angle.
    const center = t => [(2 + 0.65 * Math.cos(3 * t)) * Math.cos(2 * t), (2 + 0.65 * Math.cos(3 * t)) * Math.sin(2 * t), 0.9 * Math.sin(3 * t)];
    for (let ring = 0; ring < rings; ring++) {
        const t = ring / rings * Math.PI * 2, point = center(t), next = center(t + 0.001);
        // Build a Frenet-like frame (tangent/normal/binormal) at each point along the curve so a
        // circular cross-section can be swept perpendicular to the curve's direction of travel.
        const tangent = next.map((value, axis) => value - point[axis]);
        const length = Math.hypot(...tangent); for (let i = 0; i < 3; i++) tangent[i] /= length;
        const normal = [-tangent[1], tangent[0], 0], normalLength = Math.hypot(...normal);
        for (let i = 0; i < 3; i++) normal[i] /= normalLength;
        const binormal = [tangent[1] * normal[2] - tangent[2] * normal[1], tangent[2] * normal[0] - tangent[0] * normal[2], tangent[0] * normal[1] - tangent[1] * normal[0]];
        for (let side = 0; side < sides; side++) {
            const angle = side / sides * Math.PI * 2;
            vertices.push(point.map((value, axis) => value + 0.28 * (Math.cos(angle) * normal[axis] + Math.sin(angle) * binormal[axis])));
            // Modulo wraps the ring and side indices so the tube's last ring stitches back to the first
            // and the last side back to the first, closing the surface into a seamless loop.
            const a = ring * sides + side, b = ring * sides + (side + 1) % sides;
            const c = (ring + 1) % rings * sides + side, d = (ring + 1) % rings * sides + (side + 1) % sides;
            faces.push([a, b, c], [b, d, c]);
        }
    }
    return createMeshGeometry(vertices, faces);
}
