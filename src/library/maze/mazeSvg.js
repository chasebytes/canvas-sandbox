import { mazeWallSegments, mazeOpeningMarkers } from './mazeDrawing.js';

// Reusing the same segment/marker generators as canvas drawing guarantees the printed
// SVG matches what's on screen, instead of maintaining a second wall-geometry implementation.
/** Standalone, printable vector image; no DOM, fonts, or external resources required. */
export function mazeToSvg(maze, { openings = false } = {}) {
    const padding = 1;
    const width = maze.columns + padding * 2;
    const height = maze.rows + padding * 2;
    const path = Array.from(mazeWallSegments(maze, { openings }),
        ([x1, y1, x2, y2]) => `M${x1},${y1}L${x2},${y2}`).join('');
    const arrows = openings ? mazeOpeningMarkers(maze).map(([x, y]) =>
        `<path d="M${x + 0.2},${y}L${x - 0.15},${y - 0.18}L${x - 0.15},${y + 0.18}Z"/>`).join('') : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 24}" height="${height * 24}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title">
<title id="title">${maze.columns} by ${maze.rows} maze${openings ? ' with entrance and exit' : ''}</title>
<rect width="${width}" height="${height}" fill="white"/>
<g transform="translate(${padding} ${padding})" fill="#172330">
<path d="${path}" fill="none" stroke="#172330" stroke-width="0.065" stroke-linecap="square"/>
${arrows}</g></svg>`;
}
