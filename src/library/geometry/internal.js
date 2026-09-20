// Centralizing validation/epsilon logic here keeps error messages and tolerance handling
// consistent across every primitive instead of each class re-implementing its own checks.
export const GEOMETRY_EPSILON = 1e-9;

export function nearlyEqual(a, b, epsilon) {
    requireNonNegativeNumber(
        epsilon,
        'epsilon'
    );

    return Math.abs(a - b) <= epsilon;
}

export function requireFiniteNumber(value, name) {
    if (!Number.isFinite(value)) {
        throw new TypeError(
            `${name} must be a finite number.`
        );
    }
}

export function requireNonNegativeNumber(
    value,
    name
) {
    requireFiniteNumber(value, name);

    if (value < 0) {
        throw new RangeError(
            `${name} cannot be negative.`
        );
    }
}

export function requireVertexIndex(value, name) {
    if (!Number.isInteger(value)) {
        throw new TypeError(
            `${name} must be an integer.`
        );
    }

    if (value < 0) {
        throw new RangeError(
            `${name} cannot be negative.`
        );
    }
}

export function requireInstance(
    value,
    type,
    name
) {
    if (!(value instanceof type)) {
        throw new TypeError(
            `${name} must be a ${type.name}.`
        );
    }
}

export function requireNonEmptyArray(value, name) {
    if (
        !Array.isArray(value) ||
        value.length === 0
    ) {
        throw new TypeError(
            `${name} must be a non-empty array.`
        );
    }
}

export function cloneValue(value) {
    if (
        value === null ||
        value === undefined
    ) {
        return value;
    }

    if (typeof value.clone === 'function') {
        return value.clone();
    }

    if (Array.isArray(value)) {
        return [...value];
    }

    if (typeof value === 'object') {
        return { ...value };
    }

    return value;
}
