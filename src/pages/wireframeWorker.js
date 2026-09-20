import { parseMesh } from '../library/wireframe/parseMesh.js';
import { prepareWireframe } from '../library/wireframe/mesh.js';

// Running parsing in a worker keeps a large/malformed file from freezing the UI (drag state, controls)
// during the parse. This module only ever touches the ArrayBuffer it's handed and returns derived
// geometry — it makes no network calls and has no DOM to persist anything to, so "parsed locally,
// never uploaded or saved" holds by what this code does, not by a permission it was denied.
self.onmessage = ({ data: { buffer, name } }) => {
    try {
        const wireframe = prepareWireframe(parseMesh(buffer, name));
        // Transfer the typed arrays' backing buffers back to the main thread instead of copying them —
        // for a large mesh this avoids doubling memory and a potentially costly structured-clone copy.
        self.postMessage({ wireframe }, [wireframe.positions.buffer, wireframe.edges.buffer]);
    } catch (error) {
        // Send only the message, not the Error object itself: subclassed/custom error shapes don't
        // reliably survive structured clone, and the main thread only ever needs the text to show the user.
        self.postMessage({ error: error.message });
    }
};
