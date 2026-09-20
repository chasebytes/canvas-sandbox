// FNV-1a seed hashing followed by a Mulberry32 random stream.
// Any seed (e.g. a maze's user-facing string seed) maps to a deterministic
// stream of doubles, so the same seed always reproduces the same sequence.
export function createSeededRandom(seed) {
    seed = String(seed);
    let state = 2166136261;
    for (const character of seed) state = Math.imul(state ^ character.codePointAt(0), 16777619);
    return () => {
        // `| 0` and Math.imul force 32-bit integer arithmetic, which is what
        // Mulberry32 is defined over; without them JS's float math would drift.
        state = (state + 0x6D2B79F5) | 0;
        let value = Math.imul(state ^ state >>> 15, 1 | state);
        value ^= value + Math.imul(value ^ value >>> 7, 61 | value);
        return ((value ^ value >>> 14) >>> 0) / 4294967296;
    };
}

