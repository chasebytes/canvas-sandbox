import test from 'node:test';
import assert from 'node:assert/strict';
import { WebGLCanvasStage } from '../../src/library/canvas/WebGLCanvasStage.js';

test('WebGL stage sizes, restores GPU resources, renders on demand, and disposes once', () => {
    const saved = Object.fromEntries(['HTMLCanvasElement', 'ResizeObserver', 'window'].map(key => [key, globalThis[key]]));
    const gl = { viewport() {}, clearColor() {}, clearDepth() {}, enable() {}, disable() {}, depthFunc() {}, clear() {} };
    let observerDisconnected = false;
    class Canvas extends EventTarget {
        style = {}; clientWidth = 640; clientHeight = 480;
        getContext(type) { assert.equal(type, 'webgl2'); return gl; }
    }
    globalThis.HTMLCanvasElement = Canvas;
    globalThis.ResizeObserver = class { observe() {} disconnect() { observerDisconnected = true; } };
    globalThis.window = { devicePixelRatio: 2 };
    try {
        const canvas = new Canvas();
        let initialized = 0, rendered = 0, disposed = 0, restored = 0;
        const scene = {
            initialize(context) { assert.equal(context, gl); initialized++; },
            render() { rendered++; },
            dispose() { disposed++; }
        };
        const stage = new WebGLCanvasStage(canvas, scene, { onContextRestored: () => restored++ });
        assert.equal(canvas.width, 1280); assert.equal(canvas.height, 960);
        assert.equal(initialized, 1); assert.equal(rendered, 1);
        canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
        stage.render(); assert.equal(rendered, 1);
        canvas.dispatchEvent(new Event('webglcontextrestored'));
        assert.equal(initialized, 2); assert.equal(rendered, 2); assert.equal(restored, 1);
        canvas.clientWidth = 320; stage.resize(); assert.equal(canvas.width, 640);
        stage.dispose(); stage.dispose();
        assert.equal(disposed, 1); assert.ok(observerDisconnected); assert.ok(stage.controller.isDisposed);
        canvas.dispatchEvent(new Event('webglcontextrestored'));
        assert.equal(initialized, 2);
    } finally {
        for (const [key, value] of Object.entries(saved)) {
            if (value === undefined) delete globalThis[key]; else globalThis[key] = value;
        }
    }
});
