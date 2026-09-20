import { createMeshGeometry, MAX_FILE_BYTES, MAX_FACES, MAX_VERTICES } from './mesh.js';

/** Reads geometry only. OBJ materials, normals, textures and external references are ignored. */
export function parseMesh(buffer, filename) {
    if (!(buffer instanceof ArrayBuffer)) throw new TypeError('Expected an ArrayBuffer.');
    if (buffer.byteLength > MAX_FILE_BYTES) throw new Error('Choose a file smaller than 16 MiB.');
    const extension = filename.split('.').pop().toLowerCase();
    if (extension === 'obj') return parseObj(new TextDecoder().decode(buffer));
    if (extension !== 'stl') throw new Error('Choose an .STL or .OBJ file.');
    // A binary STL header can start with "solid"; its record length is authoritative.
    if (buffer.byteLength >= 84) {
        const view = new DataView(buffer), count = view.getUint32(80, true);
        if (84 + count * 50 === buffer.byteLength) {
            if (count > MAX_FACES) throw new Error('Model exceeds the 50,000-face limit.');
            const vertices = [], faces = [];
            for (let face = 0; face < count; face++) {
                const indices = [];
                for (let vertex = 0; vertex < 3; vertex++) {
                    const offset = 84 + face * 50 + 12 + vertex * 12;
                    indices.push(vertices.length);
                    vertices.push([0, 4, 8].map(axis => view.getFloat32(offset + axis, true)));
                }
                faces.push(indices);
            }
            return createMeshGeometry(vertices, faces);
        }
    }
    return parseAsciiStl(new TextDecoder().decode(buffer));
}

function parseAsciiStl(text) {
    if (text.includes('\0')) throw new Error('Invalid STL data: the binary file may be incomplete.');
    const vertices = [], faces = [];
    let face = null, loop = false;
    for (const raw of text.split(/\r?\n/)) {
        const line = raw.trim();
        if (!line || /^(?:solid|endsolid)(?:\s|$)/i.test(line)) continue;
        const parts = line.split(/\s+/), command = parts[0].toLowerCase();
        if (command === 'facet' && !face) { face = []; }
        else if (/^outer\s+loop$/i.test(line) && face && !loop) { loop = true; }
        else if (command === 'vertex' && face && loop && parts.length === 4 && face.length < 3) {
            face.push(vertices.length); vertices.push(parts.slice(1).map(Number));
        } else if (command === 'endloop' && loop && face?.length === 3) { loop = false; }
        else if (command === 'endfacet' && face?.length === 3 && !loop) {
            faces.push(face); face = null;
            if (faces.length > MAX_FACES) throw new Error('Model exceeds the 50,000-face limit.');
        } else throw new Error('Invalid STL data. Use an ASCII STL or a complete binary STL.');
    }
    if (face || loop) throw new Error('The STL file is incomplete.');
    return createMeshGeometry(vertices, faces);
}

function parseObj(text) {
    const vertices = [], faces = [];
    for (const raw of text.replace(/\\\r?\n/g, ' ').split(/\r?\n/)) {
        const [command, ...values] = raw.split('#')[0].trim().split(/\s+/);
        if (command === 'v') {
            if (values.length < 3) throw new Error('OBJ vertex is missing coordinates.');
            const coordinates = values.slice(0, 3).map(Number);
            if (values.length === 4) {
                const weight = Number(values[3]);
                if (!Number.isFinite(weight) || weight === 0) throw new Error('Invalid OBJ vertex weight.');
                for (let axis = 0; axis < 3; axis++) coordinates[axis] /= weight;
            }
            vertices.push(coordinates);
            if (vertices.length > MAX_VERTICES) throw new Error('Model exceeds the 150,000-vertex limit.');
        } else if (command === 'f') {
            if (values.length > 10000) throw new Error('An OBJ face has too many vertices.');
            faces.push(values.map(value => {
                const token = value.split('/')[0];
                if (!/^-?\d+$/.test(token) || Number(token) === 0) throw new Error('Invalid OBJ face index.');
                const index = Number(token);
                return index < 0 ? vertices.length + index : index - 1;
            }));
            if (faces.length > MAX_FACES) throw new Error('Model exceeds the 50,000-face limit.');
        }
    }
    return createMeshGeometry(vertices, faces);
}

