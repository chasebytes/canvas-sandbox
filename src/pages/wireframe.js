import { WebGLCanvasStage, WireframeViewer, OrbitControls, MAX_FILE_BYTES } from '../library/index.js';
import { createWireframeSample } from '../demo/WireframeSample.js';

const $ = id => document.getElementById(id);
const canvas = $('wire-canvas'), viewer = new WireframeViewer();
let stage, controls, worker, loadVersion = 0;
const events = new AbortController();
const listen = (element, name, callback) => element.addEventListener(name, callback, { signal: events.signal });
const status = (message, error = false) => { $('status').textContent = message; $('status').classList.toggle('error', error); };
const draw = () => stage?.render();
const describe = name => {
    $('model-name').textContent = name;
    const mesh = viewer.wireframe;
    $('model-count').textContent = `${mesh.positions.length / 3} vertices · ${mesh.faceCount} faces · ${mesh.edges.length / 2} edges`;
    canvas.setAttribute('aria-label', `Interactive wireframe: ${name}`);
};
// Bumping loadVersion invalidates any in-flight load: if the user picks a new file (or the sample)
// before a previous parse finishes, the stale worker's eventual response is silently ignored below.
const cancelLoad = () => { loadVersion++; worker?.terminate(); worker = null; };
const sample = () => {
    cancelLoad(); viewer.setMesh(createWireframeSample()); describe('Torus knot · sample'); draw();
    status('Ready. Open a model or explore the sample.');
};

async function openFile(file) {
    cancelLoad();
    if (!file) return;
    const version = loadVersion;
    // Reject obviously invalid files up front on the main thread, before paying for a worker spin-up.
    if (!/\.(stl|obj)$/i.test(file.name)) { status('Choose an .STL or .OBJ file.', true); return; }
    if (file.size > MAX_FILE_BYTES) { status('Choose a file smaller than 16 MiB.', true); return; }
    status(`Reading ${file.name}…`);
    try {
        const buffer = await file.arrayBuffer();
        if (version !== loadVersion) return;
        // A fresh worker per load (rather than one long-lived worker) keeps a slow parse of an old file
        // from ever racing with, or blocking, a newer one — cancelLoad() above already terminated any prior worker.
        worker = new Worker(new URL('./wireframeWorker.js', import.meta.url), { type: 'module' });
        const current = worker;
        current.onmessage = ({ data }) => {
            current.terminate();
            if (version !== loadVersion) return;
            worker = null;
            if (data.error) { status(data.error, true); return; }
            viewer.setWireframe(data.wireframe); describe(file.name); draw(); status('Model loaded. Drag to explore.');
        };
        current.onerror = () => {
            current.terminate();
            if (version !== loadVersion) return;
            worker = null; status('Could not read this model. Try another STL or OBJ.', true);
        };
        // Transfer (not copy) the ArrayBuffer to the worker — for a near-16 MiB file, copying would
        // double memory use and cost real time for no benefit, since the main thread is done with it.
        current.postMessage({ buffer, name: file.name }, [buffer]);
    } catch (error) { if (version === loadVersion) status(error.message, true); }
}

try {
    // WebGL 2 isn't universal (older browsers/devices, some headless environments); constructing the
    // stage is what surfaces that failure, so the whole setup is wrapped and the UI degrades to disabled controls below.
    stage = new WebGLCanvasStage(canvas, viewer, {
        // Depth testing is unnecessary for an X-ray wireframe (every edge should be visible, not just the nearest).
        enableDepthTest: false, clearColor: [0, 0, 0, 0], contextAttributes: { alpha: true, antialias: true },
        onContextRestored: () => status('Graphics restored. Your model is ready.'),
        onError: error => status(error.message, true)
    });
    controls = new OrbitControls(canvas, viewer.camera, draw);
    sample();
    listen($('model-file'), 'change', event => { openFile(event.target.files[0]); event.target.value = ''; });
    listen($('sample'), 'click', sample);
    listen($('wire-color'), 'input', event => { viewer.color = event.target.value; draw(); });
    listen($('opacity'), 'input', event => {
        viewer.opacity = Number(event.target.value) / 100; $('opacity-value').textContent = `${event.target.value}%`; draw();
    });
    listen($('grid'), 'change', event => $('viewport').classList.toggle('no-grid', !event.target.checked));
    for (const mode of ['rotate', 'pan']) listen($(mode), 'click', () => {
        controls.mode = mode;
        for (const value of ['rotate', 'pan']) $(value).setAttribute('aria-pressed', String(value === mode));
    });
    listen($('reset'), 'click', () => { viewer.camera.reset(); draw(); });
    listen($('zoom-in'), 'click', () => { viewer.camera.zoomBy(1.2); draw(); });
    listen($('zoom-out'), 'click', () => { viewer.camera.zoomBy(1 / 1.2); draw(); });
    const dropZone = $('drop-zone');
    // Browsers reject drops by default; preventDefault on dragover is what opts this element into being a drop target.
    listen(dropZone, 'dragover', event => { event.preventDefault(); dropZone.classList.add('dragging'); });
    // relatedTarget check avoids flicker: dragleave also fires when the pointer moves over a child element inside the drop zone.
    listen(dropZone, 'dragleave', event => { if (!dropZone.contains(event.relatedTarget)) dropZone.classList.remove('dragging'); });
    listen(dropZone, 'drop', event => {
        event.preventDefault(); dropZone.classList.remove('dragging');
        if (event.dataTransfer.files.length !== 1) status('Drop one model at a time.', true);
        else openFile(event.dataTransfer.files[0]);
    });
    // A GPU context can be lost outside this page's control (driver reset, tab backgrounding on low memory, etc.);
    // WebGLCanvasStage recreates its GPU resources on restore, so surfacing status here is enough — no reload needed.
    listen(canvas, 'webglcontextlost', () => status('Graphics context lost. Waiting for the browser to restore it.', true));
} catch (error) {
    status(`The viewer could not start. WebGL 2 is required. ${error.message}`, true);
    document.querySelectorAll('.wire-panel input, .wire-panel button').forEach(control => { control.disabled = true; });
}
window.addEventListener('pagehide', event => {
    // event.persisted means the page is going into the back/forward cache, not closing — skip teardown
    // so the viewer is still alive and usable if the user navigates back.
    if (event.persisted) return;
    cancelLoad(); controls?.dispose(); stage?.dispose(); events.abort();
});
