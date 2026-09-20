import { Backtracker } from '../../library/maze/Backtracker.js';
import { Prim } from '../../library/maze/Prim.js';
import { Kruskal } from '../../library/maze/Kruskal.js';

// Pairs each generator class with the UI copy/legend describing it, so page wiring can stay
// algorithm-agnostic and just look up whichever one is selected.
export const ALGORITHMS = Object.freeze({
    backtracker: {
        Generator: Backtracker, name: 'Recursive backtracker', shortName: 'Backtracker',
        description: 'Go deeper. Reach a dead end. Retrace your steps and try another direction. Long corridors emerge from a simple rule.',
        activity: 'exploring & retracing', legend: ['Carving', 'Backtracking', 'Active path'],
        note: "The glowing trace shows the generator’s current route, not a solution."
    },
    prim: {
        Generator: Prim, name: 'Prim’s', shortName: 'Prim’s',
        description: 'Grow from a single cell. Choose a random wall on the frontier and open it into new territory. A branching maze spreads across the field.',
        activity: 'growing the frontier', legend: ['Carving', 'Wall skipped', 'Frontier'],
        note: 'Green cells mark the frontier. Walls that reconnect explored cells are skipped to prevent loops.'
    },
    kruskal: {
        Generator: Kruskal, name: 'Kruskal’s', shortName: 'Kruskal’s',
        description: 'Begin with isolated cells. Shuffle the walls and join separate regions, one connection at a time, until the entire field becomes one maze.',
        activity: 'joining regions', legend: ['Joining', 'Wall skipped', 'Colored regions'],
        note: 'Region colors merge as connections form. Walls inside an existing region are skipped to prevent loops.'
    }
});

export function getAlgorithm(id) {
    if (!Object.hasOwn(ALGORITHMS, id)) throw new RangeError(`Unknown maze algorithm: ${id}`);
    return ALGORITHMS[id];
}
