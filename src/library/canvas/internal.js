// Shared by CanvasConfiguration and its subclasses so every optional callback
// (onUpdate/onRender/onError) is validated the same way instead of repeating
// this check per field.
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
