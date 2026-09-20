import { PointerTracker, seededUnit } from '../library/index.js';

const TAU = Math.PI * 2;

export class FlowFieldBackground {
    #particles = [];
    #pointer;

    constructor(canvas, particleCount = 150) {
        this.#particles = Array.from({ length: particleCount }, (_, index) => this.#createParticle(index));
        this.#pointer = new PointerTracker(canvas);
    }

    update(frame, controller) {
        const { width, height } = controller;
        // Cap the per-frame step so a stalled tab or slow device can't fling particles across the canvas on resume.
        const step = Math.min(frame.deltaTime, 0.04) * 60;
        for (const particle of this.#particles) {
            // Layered sine/cosine waves stand in for a noise field: cheap, seamless, and animated by just shifting elapsedTime.
            const angle = Math.sin(particle.y * 0.006 + frame.elapsedTime * 0.18) + Math.cos(particle.x * 0.004 - frame.elapsedTime * 0.13);
            particle.vx += Math.cos(angle * 2.1) * 0.012 * step;
            particle.vy += Math.sin(angle * 2.1) * 0.012 * step;
            if (this.#pointer.active) {
                const pointer = this.#pointer.position;
                const dx = particle.x - pointer.x;
                const dy = particle.y - pointer.y;
                const distance = Math.hypot(dx, dy);
                if (distance < 190 && distance > 1) {
                    const force = (1 - distance / 190) * 0.22 * step;
                    particle.vx += dx / distance * force;
                    particle.vy += dy / distance * force;
                }
            }
            // Gentle drag keeps velocity bounded without a hard speed cap, so motion stays fluid rather than clipped.
            particle.vx *= 0.985;
            particle.vy *= 0.985;
            particle.x += particle.vx * step;
            particle.y += particle.vy * step;
            // Wrap at the edges instead of respawning, so the field reads as an endless current rather than a bounded box.
            if (particle.x < -30) particle.x = width + 30;
            if (particle.x > width + 30) particle.x = -30;
            if (particle.y < -30) particle.y = height + 30;
            if (particle.y > height + 30) particle.y = -30;
        }
    }

    render(ctx, frame, controller) {
        const { width, height } = controller;
        const background = ctx.createRadialGradient(width * 0.72, height * 0.38, 0, width * 0.62, height * 0.48, Math.max(width, height) * 0.85);
        background.addColorStop(0, 'rgba(16, 55, 39, 0.28)');
        background.addColorStop(0.5, 'rgba(5, 23, 18, 0.22)');
        background.addColorStop(1, 'rgba(3, 10, 8, 0.3)');
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, width, height);
        ctx.save();
        // 'lighter' sums overlapping colors instead of replacing them, so crossing trails brighten like light rather than occlude like paint.
        ctx.globalCompositeOperation = 'lighter';
        for (const particle of this.#particles) {
            const speed = Math.hypot(particle.vx, particle.vy);
            ctx.strokeStyle = `rgba(119, 255, 181, ${Math.min(0.42, 0.1 + speed * 0.12)})`;
            ctx.lineWidth = particle.size;
            ctx.beginPath();
            ctx.moveTo(particle.x, particle.y);
            ctx.lineTo(particle.x - particle.vx * 12, particle.y - particle.vy * 12);
            ctx.stroke();
            if (particle.glow) {
                ctx.fillStyle = `rgba(188, 255, 218, ${0.4 + Math.sin(frame.elapsedTime + particle.phase) * 0.15})`;
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, 1.5, 0, TAU);
                ctx.fill();
            }
        }
        ctx.restore();
    }

    dispose() {
        this.#pointer.dispose();
    }

    // seededUnit rather than Math.random: the initial layout is reproducible across loads and never a network/DOM concern.
    #createParticle(index) {
        return {
            x: seededUnit(index * 5 + 1) * window.innerWidth,
            y: seededUnit(index * 5 + 2) * window.innerHeight,
            vx: (seededUnit(index * 5 + 3) - 0.5) * 0.3,
            vy: (seededUnit(index * 5 + 4) - 0.5) * 0.3,
            size: 0.4 + seededUnit(index * 7 + 5) * 1.15,
            glow: index % 17 === 0,
            phase: seededUnit(index * 11 + 7) * TAU
        };
    }
}
