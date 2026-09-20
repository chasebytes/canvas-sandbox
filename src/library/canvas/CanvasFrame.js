// A plain, immutable snapshot handed to update/render each tick — scenes read
// it instead of querying the controller mid-frame, keeping frame data
// consistent even if the controller's own state moves on.
export class CanvasFrame {
    constructor({
        number,
        timestamp,
        deltaTime,
        rawDeltaTime,
        elapsedTime,
        width,
        height
    }) {
        this.number = number;
        this.timestamp = timestamp;
        this.deltaTime = deltaTime;
        this.rawDeltaTime = rawDeltaTime;
        this.elapsedTime = elapsedTime;
        this.width = width;
        this.height = height;
    }
}
