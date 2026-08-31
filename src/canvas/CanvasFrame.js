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
