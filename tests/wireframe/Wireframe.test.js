import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMesh, prepareWireframe, OrbitCamera, MeshGeometry } from '../../src/library/index.js';
import { createWireframeSample } from '../../src/demo/WireframeSample.js';
const parse = (text, name = 'mesh.obj') => parseMesh(new TextEncoder().encode(text).buffer, name);
const triangle = 'v 0 0 0\nv 2 0 0\nv 0 2 0\nf 1 2 3';

test('OBJ imports into the existing MeshGeometry and preserves polygon outlines', () => {
    const mesh = parse('v 0 0 0\nv 1 0 0\nv 1 1 0\nv 0 1 0\nf 1/2/3 2/3/4 3/4/5 4/5/6');
    assert.ok(mesh instanceof MeshGeometry);
    assert.equal(mesh.faces[0].vertexCount, 4);
    assert.equal(mesh.edges.length, 4);
});
test('OBJ handles relative indices, comments, CRLF, and homogeneous coordinates', () => {
    const mesh = parse('v 0 0 0\r\nv 4 0 0 2\r\nv 0 2 0\r\nf -3 -2 -1 # triangle');
    assert.equal(mesh.vertices[1].position.x, 2);
    assert.deepEqual(mesh.faces[0].vertexIndices, [0, 1, 2]);
});
test('ASCII STL welds shared vertices and edges', () => {
    const mesh = parse(`solid example
facet normal 0 0 1
outer loop
vertex 0 0 0
vertex 1 0 0
vertex 0 1 0
endloop
endfacet
facet normal 0 0 1
outer loop
vertex 1 0 0
vertex 1 1 0
vertex 0 1 0
endloop
endfacet
endsolid example`, 'mesh.STL');
    assert.equal(mesh.vertices.length, 4); assert.equal(mesh.edges.length, 5);
});
test('binary STL with a solid header is recognized by record length', () => {
    const buffer = new ArrayBuffer(134), view = new DataView(buffer);
    new Uint8Array(buffer).set(new TextEncoder().encode('solid binary'));
    view.setUint32(80, 1, true);
    [0, 0, 0, 1, 0, 0, 0, 1, 0].forEach((value, index) => view.setFloat32(96 + index * 4, value, true));
    assert.equal(parseMesh(buffer, 'mesh.stl').faces.length, 1);
    view.setFloat32(96, NaN, true);
    assert.throws(() => parseMesh(buffer, 'mesh.stl'), /coordinates/);
    assert.throws(() => parseMesh(buffer.slice(0, 130), 'mesh.stl'), /Invalid STL/);
});
test('normalizing a render copy preserves source coordinates and fits a unit sphere', () => {
    const mesh = parse(triangle), wire = prepareWireframe(mesh);
    assert.equal(mesh.vertices[1].position.x, 2);
    for (let i = 0; i < wire.positions.length; i += 3) assert.ok(Math.hypot(...wire.positions.slice(i, i + 3)) <= 1 + 1e-12);
    assert.equal(wire.edges.length, 6);
});
test('malformed, empty, unsupported and over-limit inputs fail clearly', () => {
    for (const face of ['f 0 2 3', 'f 1 2 4', 'f -4 -2 -1', 'f 1x 2 3', 'f 1 2', 'f 1 1 2']) {
        assert.throws(() => parse(triangle.replace('f 1 2 3', face)));
    }
    assert.throws(() => parse(''), /No polygon/);
    assert.throws(() => parse(triangle, 'mesh.ply'), /STL or .OBJ/);
    assert.throws(() => parse(triangle.replace('v 2', 'v Infinity')), /coordinates/);
    assert.throws(() => parse('solid\nfacet normal 0 0 1\nouter loop\nvertex 0 0 0', 'mesh.stl'), /incomplete/);
    assert.throws(() => parseMesh(new ArrayBuffer(16 * 1024 * 1024 + 1), 'mesh.stl'), /16 MiB/);
    assert.throws(() => parse(triangle + '\n' + 'f 1 2 3\n'.repeat(50000)), /50,000/);
});
test('sample is valid and camera supports orbit, pan, bounded zoom, and reset', () => {
    const wire = prepareWireframe(createWireframeSample());
    assert.equal(wire.faceCount, 1600);
    assert.equal(wire.edges.length / 2, 2400);
    const camera = new OrbitCamera(), point = new Float64Array([1, 0, 0]);
    const before = camera.project(point, 800, 600);
    camera.rotate(0.4, 0.2); assert.notDeepEqual(camera.project(point, 800, 600), before);
    camera.reset(); camera.pan(20, 30, 800, 600);
    const after = camera.project(point, 800, 600);
    assert.ok(Math.abs(after[0] - before[0] - 20) < 1e-9);
    assert.ok(Math.abs(after[1] - before[1] - 30) < 1e-9);
    camera.zoomBy(1e9); assert.equal(camera.zoom, 12);
    camera.zoomBy(1e-12); assert.equal(camera.zoom, 0.1);
    camera.reset(); assert.deepEqual(camera.project(point, 800, 600), before);
});
