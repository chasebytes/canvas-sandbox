export function requireOptionalFunction(value, name) {
    if (
        value !== null &&
        typeof value !== 'function'
    ) {
        throw new TypeError(
            `${name} must be null or a function.`
        );
    }

    return value;
}
