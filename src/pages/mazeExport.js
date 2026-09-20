import { drawMazeWalls, drawMazeOpenings, mazeToSvg, canvasToBlob } from '../library/index.js';

/** Render the completed model, never a screenshot of transient construction effects. */
export async function exportMaze(maze, { format, openings, algorithm }) {
    // openings only changes how walls are drawn (see drawMazeOpenings) — it never mutates the maze
    // itself, so the same generated model can be exported with or without entrance/exit cuts.
    if (!maze.done) throw new Error('Finish generating the maze before exporting.');
    const seed = maze.seed.replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 50) || 'maze';
    const filename = `labyrinth-${algorithm}-${maze.columns}x${maze.rows}-${seed}${openings ? '-open' : ''}`;
    if (format === 'print') {
        openPrintView(mazeToSvg(maze, { openings }));
        return;
    }
    if (format === 'svg') {
        download(new Blob([mazeToSvg(maze, { openings })], { type: 'image/svg+xml' }), `${filename}.svg`);
        return;
    }
    if (format !== 'png') throw new RangeError('Unsupported export format.');
    const cellSize = 24;
    const canvas = document.createElement('canvas');
    // +2 cells of margin on each dimension keeps outer walls from being clipped at the canvas edge.
    canvas.width = (maze.columns + 2) * cellSize;
    canvas.height = (maze.rows + 2) * cellSize;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Unable to create the export canvas.');
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);
    const layout = { left: cellSize, top: cellSize, cellSize, openings, lineWidth: cellSize * 0.065 };
    drawMazeWalls(context, maze, layout);
    if (openings) drawMazeOpenings(context, maze, layout);
    download(await canvasToBlob(canvas), `${filename}.png`);
}

function download(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    // Leave time for the browser to consume the URL before releasing it.
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function openPrintView(svg) {
    // Called synchronously from the export click so browsers allow the new tab.
    const printWindow = window.open('', '_blank');
    if (!printWindow) throw new Error('Allow a new tab to open the print view.');
    printWindow.opener = null;
    printWindow.document.write(`<!doctype html><html lang="en"><head><title>Labyrinths - Print</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
body { margin: 24px; font: 16px system-ui; color: #172330; }
header { text-align: center; margin-bottom: 24px; }
button { padding: 12px 20px; font: inherit; cursor: pointer; }
svg { display: block; width: 100%; height: 80vh; margin: auto; }
@page { margin: 12mm; }
@media print { body { margin: 0; } header { display: none; } svg { height: 90vh; width: 100%; } }
</style></head><body><header><button id="print">Print / Save as PDF</button>
<p>Choose “Save as PDF” in your browser’s print dialog. Use landscape for wide mazes.</p></header>${svg}</body></html>`);
    printWindow.document.close();
    printWindow.document.querySelector('#print').addEventListener('click', () => printWindow.print());
}
