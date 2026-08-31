const TAU = Math.PI * 2;

export class OrbitalDemo {
    #stars;

    constructor(starCount = 110) {
        this.#stars = Array.from(
            { length: starCount },
            (_, index) => ({
                x: this.#random(index * 3 + 1),
                y: this.#random(index * 3 + 2),
                size: 0.45 + this.#random(index * 3 + 3) * 1.35,
                phase: this.#random(index * 5 + 11) * TAU
            })
        );
    }

    update() {
        // The scene is derived from elapsed time, so it stays deterministic.
    }

    render(ctx, frame, controller) {
        const { width, height } = controller;
        const time = frame.elapsedTime;
        const scale = Math.min(width / 1280, height / 720);
        const centerX = width * 0.5;
        const centerY = height * 0.51;

        this.#drawBackdrop(ctx, width, height, time);
        this.#drawGrid(ctx, width, height, centerX, centerY, scale);
        this.#drawStars(ctx, width, height, time, scale);
        this.#drawOrbits(ctx, centerX, centerY, time, scale);
        this.#drawCore(ctx, centerX, centerY, time, scale);
    }

    #drawBackdrop(ctx, width, height, time) {
        const gradient = ctx.createRadialGradient(
            width * (0.5 + Math.sin(time * 0.12) * 0.04),
            height * 0.48,
            0,
            width * 0.5,
            height * 0.5,
            width * 0.72
        );

        gradient.addColorStop(0, '#131b38');
        gradient.addColorStop(0.42, '#0a1024');
        gradient.addColorStop(1, '#040711');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
    }

    #drawGrid(ctx, width, height, centerX, centerY, scale) {
        const spacing = 54 * scale;

        ctx.save();
        ctx.strokeStyle = 'rgba(105, 151, 224, 0.07)';
        ctx.lineWidth = 1;
        ctx.beginPath();

        for (let x = centerX % spacing; x < width; x += spacing) {
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
        }

        for (let y = centerY % spacing; y < height; y += spacing) {
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
        }

        ctx.stroke();
        ctx.restore();
    }

    #drawStars(ctx, width, height, time, scale) {
        ctx.save();

        for (const star of this.#stars) {
            const alpha = 0.18 + (Math.sin(time * 1.4 + star.phase) + 1) * 0.2;
            ctx.fillStyle = `rgba(188, 218, 255, ${alpha})`;
            ctx.beginPath();
            ctx.arc(star.x * width, star.y * height, star.size * scale, 0, TAU);
            ctx.fill();
        }

        ctx.restore();
    }

    #drawOrbits(ctx, centerX, centerY, time, scale) {
        const orbitDefinitions = [
            { radiusX: 150, radiusY: 62, speed: 0.72, offset: 0.2, color: '#70e8ff', size: 7 },
            { radiusX: 245, radiusY: 104, speed: -0.42, offset: 2.4, color: '#977cff', size: 10 },
            { radiusX: 345, radiusY: 150, speed: 0.25, offset: 4.1, color: '#ff70c9', size: 6 }
        ];

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(-0.16);

        for (const orbit of orbitDefinitions) {
            const radiusX = orbit.radiusX * scale;
            const radiusY = orbit.radiusY * scale;

            ctx.strokeStyle = 'rgba(143, 177, 239, 0.18)';
            ctx.lineWidth = Math.max(1, scale);
            ctx.beginPath();
            ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, TAU);
            ctx.stroke();

            const angle = time * orbit.speed + orbit.offset;
            const x = Math.cos(angle) * radiusX;
            const y = Math.sin(angle) * radiusY;
            this.#drawOrb(ctx, x, y, orbit.size * scale, orbit.color);

            for (let trail = 1; trail <= 14; trail++) {
                const trailAngle = angle - Math.sign(orbit.speed) * trail * 0.035;
                ctx.fillStyle = this.#withAlpha(orbit.color, (15 - trail) / 95);
                ctx.beginPath();
                ctx.arc(
                    Math.cos(trailAngle) * radiusX,
                    Math.sin(trailAngle) * radiusY,
                    Math.max(0.7, (orbit.size - trail * 0.36) * scale),
                    0,
                    TAU
                );
                ctx.fill();
            }
        }

        ctx.restore();
    }

    #drawCore(ctx, x, y, time, scale) {
        const pulse = 1 + Math.sin(time * 2.2) * 0.04;
        const radius = 34 * scale * pulse;
        const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 4.5);

        glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        glow.addColorStop(0.12, 'rgba(102, 226, 255, 0.9)');
        glow.addColorStop(0.35, 'rgba(85, 111, 255, 0.28)');
        glow.addColorStop(1, 'rgba(85, 111, 255, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, radius * 4.5, 0, TAU);
        ctx.fill();

        ctx.strokeStyle = 'rgba(157, 234, 255, 0.6)';
        ctx.lineWidth = Math.max(1, scale);
        ctx.beginPath();
        ctx.arc(x, y, radius * 1.7, time * 0.7, time * 0.7 + Math.PI * 1.35);
        ctx.stroke();
    }

    #drawOrb(ctx, x, y, radius, color) {
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = radius * 3.5;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(x - radius * 0.25, y - radius * 0.25, radius * 0.28, 0, TAU);
        ctx.fill();
        ctx.restore();
    }

    #withAlpha(hex, alpha) {
        const red = Number.parseInt(hex.slice(1, 3), 16);
        const green = Number.parseInt(hex.slice(3, 5), 16);
        const blue = Number.parseInt(hex.slice(5, 7), 16);
        return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
    }

    #random(seed) {
        const value = Math.sin(seed * 12.9898) * 43758.5453;
        return value - Math.floor(value);
    }
}
