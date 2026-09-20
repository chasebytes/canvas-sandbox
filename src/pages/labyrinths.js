import { Canvas2DStage } from '../library/index.js';
import { LabyrinthDemo } from '../demo/LabyrinthDemo.js';
import { exportMaze } from './mazeExport.js';
import { getAlgorithm } from '../demo/maze/algorithms.js';

const find = selector => document.querySelector(selector);
const pause = find('#pause-maze');
const finish = find('#finish-maze');
const status = find('#maze-status');
const count = find('#maze-count');
const progress = find('#maze-progress');
const exportButton = find('#export-maze');
const exportStatus = find('#export-status');
let exporting = false;
const scene = new LabyrinthDemo({ onChange(scene) {
    exportButton.disabled = scene.state !== 'complete' || exporting;
    const active = scene.state === 'building' || scene.state === 'paused';
    pause.disabled = !active;
    finish.disabled = !active;
    pause.textContent = scene.state === 'paused' ? 'Resume' : 'Pause';
    const labels = { building: `Building · ${getAlgorithm(scene.algorithm).activity}`, paused: 'Construction paused', complete: 'Maze complete' };
    // Keep the live region quiet unless the playback state changes.
    if (status.textContent !== labels[scene.state]) status.textContent = labels[scene.state];
    const total = scene.maze.walls.length - 1;
    const regions = scene.maze.regions === undefined ? '' : ` · ${scene.maze.regions.toLocaleString()} ${scene.maze.regions === 1 ? 'region' : 'regions'}`;
    count.textContent = `${scene.maze.passages.toLocaleString()} / ${total.toLocaleString()} passages${regions}`;
    progress.value = total ? scene.maze.passages / total * 100 : 100;
} });
function updateLegend(algorithm) {
    const definition = getAlgorithm(algorithm);
    ['#legend-carve', '#legend-secondary', '#legend-structure'].forEach((selector, index) => {
        find(selector).textContent = definition.legend[index];
    });
    find('#algorithm-note').textContent = definition.note;
}
find('#algorithm').addEventListener('change', event => {
    find('.algorithm-copy').textContent = getAlgorithm(event.target.value).description;
    if (!scene.maze) updateLegend(event.target.value);
});
const stage = new Canvas2DStage(find('#maze-canvas'), scene, { clearBeforeRender: false });
find('#maze-form').addEventListener('submit', event => {
    event.preventDefault();
    exportStatus.textContent = '';
    const columns = Number(find('#columns').value);
    const rows = Number(find('#rows').value);
    const algorithm = find('#algorithm').value;
    scene.generate({ algorithm, columns, rows, seed: find('#seed').value });
    updateLegend(algorithm);
    find('#maze-empty').hidden = true;
    find('#maze-spec').textContent = `${columns} × ${rows} / ${getAlgorithm(algorithm).shortName}`;
    if (window.matchMedia('(max-width: 760px)').matches) {
        find('.lab-board').scrollIntoView({ block: 'start', behavior: 'instant' });
    }
});
find('#shuffle-seed').addEventListener('click', () => {
    find('#seed').value = crypto.getRandomValues(new Uint32Array(1))[0].toString(36);
});
find('#build-speed').addEventListener('input', event => {
    // Same exponential mapping as the orbital time-scale slider, so a small drag range covers a
    // useful spread from a slow crawl to an effectively-instant build.
    scene.speed = Math.round(10 ** Number(event.target.value));
    find('#speed-value').value = `${scene.speed.toLocaleString()} steps / sec`;
});
find('#maze-openings').addEventListener('change', event => {
    scene.openings = event.target.checked;
});
exportButton.addEventListener('click', async () => {
    // Guard against a second click firing mid-export (e.g. a fast double-click before the button disables).
    if (exporting || scene.state !== 'complete') return;
    exporting = true;
    exportButton.disabled = true;
    exportStatus.textContent = 'Preparing export...';
    const format = find('#export-format').value;
    try {
        await exportMaze(scene.maze, { format, openings: scene.openings, algorithm: scene.algorithm });
        exportStatus.textContent = format === 'print' ? 'Print view opened in a new tab.' : 'Download prepared.';
    } catch (error) {
        exportStatus.textContent = `Export failed: ${error.message}`;
    } finally {
        exporting = false;
        exportButton.disabled = scene.state !== 'complete';
    }
});
pause.addEventListener('click', () => scene.toggle());
finish.addEventListener('click', () => scene.finish());
stage.start();
window.addEventListener('pagehide', () => stage.dispose(), { once: true });
