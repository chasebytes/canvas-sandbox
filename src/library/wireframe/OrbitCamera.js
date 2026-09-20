/** Orthographic orbit camera: angles in radians, pan in viewport-relative units. */
export class OrbitCamera {
    constructor() { this.reset(); }
    reset() { this.yaw = 0.55; this.pitch = -0.3; this.zoom = 1; this.panX = 0; this.panY = 0; }
    rotate(dx, dy) { this.yaw = (this.yaw + dx) % (Math.PI * 2); this.pitch = (this.pitch + dy) % (Math.PI * 2); }
    zoomBy(factor) { this.zoom = Math.max(0.1, Math.min(12, this.zoom * factor)); }
    pan(dx, dy, width, height) { this.panX += dx / width; this.panY += dy / height; }
    // Yaw rotates around Y first, then pitch rotates the already-yawed Z/Y plane; applying
    // them in this fixed order (instead of a general rotation matrix) is what keeps orbiting
    // feeling stable rather than gimbal-locking or rolling.
    project(positions, width, height, target = new Float64Array(positions.length / 3 * 2)) {
        const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
        const scale = Math.min(width, height) * 0.4 * this.zoom;
        for (let i = 0, j = 0; i < positions.length; i += 3, j += 2) {
            const x = cy * positions[i] + sy * positions[i + 2];
            const z = -sy * positions[i] + cy * positions[i + 2];
            const y = cp * positions[i + 1] - sp * z;
            target[j] = width * (0.5 + this.panX) + x * scale;
            target[j + 1] = height * (0.5 + this.panY) - y * scale;
        }
        return target;
    }
}
