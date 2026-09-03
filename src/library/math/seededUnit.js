export function seededUnit(seed) {
    if (!Number.isFinite(seed)) {
        throw new TypeError('seed must be a finite number.');
    }

    const value = Math.sin(seed * 12.9898) * 43758.5453;
    return value - Math.floor(value);
}
