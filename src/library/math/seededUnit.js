// A stateless hash (not a stream like createSeededRandom): the same numeric
// seed always maps to the same [0, 1) value, useful for per-index/per-point
// jitter without allocating or advancing a generator.
export function seededUnit(seed) {
    if (!Number.isFinite(seed)) {
        throw new TypeError('seed must be a finite number.');
    }

    const value = Math.sin(seed * 12.9898) * 43758.5453;
    return value - Math.floor(value);
}
