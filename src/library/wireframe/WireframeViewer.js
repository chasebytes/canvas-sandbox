import { OrbitCamera } from './OrbitCamera.js';
import { prepareWireframe } from './mesh.js';

const vertexSource = `#version 300 es
in vec3 position;
uniform vec2 angles;
uniform vec2 scale;
uniform vec2 pan;
void main() {
    float cy = cos(angles.x), sy = sin(angles.x);
    float cp = cos(angles.y), sp = sin(angles.y);
    float x = cy * position.x + sy * position.z;
    float z = -sy * position.x + cy * position.z;
    float y = cp * position.y - sp * z;
    gl_Position = vec4(vec2(x, y) * scale + pan, 0.0, 1.0);
}`;
const fragmentSource = `#version 300 es
precision mediump float;
uniform vec4 color;
out vec4 pixel;
void main() { pixel = color; }`;

function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const message = gl.getShaderInfoLog(shader); gl.deleteShader(shader);
        throw new Error(`Wireframe shader failed: ${message}`);
    }
    return shader;
}

/** GPU line scene for WebGLCanvasStage, backed by the library's MeshGeometry. */
export class WireframeViewer {
    camera = new OrbitCamera();
    color = '#69ff75';
    opacity = 0.65;
    wireframe = null;
    setMesh(mesh) { this.setWireframe(prepareWireframe(mesh)); }
    setWireframe(wireframe) {
        this.wireframe = wireframe;
        // Expand once to support large meshes without index-size assumptions.
        this.lines = new Float32Array(wireframe.edges.length * 3);
        wireframe.edges.forEach((vertex, index) => {
            this.lines.set(wireframe.positions.subarray(vertex * 3, vertex * 3 + 3), index * 3);
        });
        this.needsUpload = true; this.camera.reset();
    }
    initialize(gl) {
        this.gl = gl;
        const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
        let fragment;
        try { fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource); }
        catch (error) { gl.deleteShader(vertex); throw error; }
        this.program = gl.createProgram();
        gl.attachShader(this.program, vertex); gl.attachShader(this.program, fragment); gl.linkProgram(this.program);
        gl.deleteShader(vertex); gl.deleteShader(fragment);
        if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) {
            const message = gl.getProgramInfoLog(this.program); gl.deleteProgram(this.program);
            throw new Error(`Wireframe program failed: ${message}`);
        }
        this.buffer = gl.createBuffer(); this.vao = gl.createVertexArray();
        gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        const position = gl.getAttribLocation(this.program, 'position');
        gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0);
        this.uniforms = Object.fromEntries(['angles', 'scale', 'pan', 'color'].map(name => [name, gl.getUniformLocation(this.program, name)]));
        gl.bindVertexArray(null);
        this.needsUpload = true;
    }
    render(gl, frame, { width, height }) {
        if (!this.wireframe || !width || !height) return;
        gl.useProgram(this.program); gl.bindVertexArray(this.vao);
        if (this.needsUpload) {
            gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer); gl.bufferData(gl.ARRAY_BUFFER, this.lines, gl.STATIC_DRAW);
            this.needsUpload = false;
        }
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.disable(gl.DEPTH_TEST);
        const scale = Math.min(width, height) * 0.8 * this.camera.zoom;
        gl.uniform2f(this.uniforms.angles, this.camera.yaw, this.camera.pitch);
        gl.uniform2f(this.uniforms.scale, scale / width, scale / height);
        gl.uniform2f(this.uniforms.pan, this.camera.panX * 2, -this.camera.panY * 2);
        const rgb = this.color.match(/[a-f\d]{2}/gi).map(value => parseInt(value, 16) / 255);
        gl.uniform4f(this.uniforms.color, ...rgb, this.opacity);
        gl.drawArrays(gl.LINES, 0, this.lines.length / 3);
        gl.bindVertexArray(null);
    }
    dispose() {
        this.gl?.deleteBuffer(this.buffer); this.gl?.deleteVertexArray(this.vao); this.gl?.deleteProgram(this.program);
    }
}
