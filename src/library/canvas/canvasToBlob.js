/** Encode a canvas without retaining a large base64 string. */
export function canvasToBlob(canvas, { type = 'image/png', quality } = {}) {
    return new Promise((resolve, reject) => {
        canvas.toBlob(blob => {
            if (blob) resolve(blob);
            else reject(new Error(`Unable to encode canvas as ${type}.`));
        }, type, quality);
    });
}
