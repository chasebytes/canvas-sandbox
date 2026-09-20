import { Circle, PointerTracker, Vector2, seededUnit } from '../library/index.js';
import { SOLAR_SYSTEM_PLANETS } from './SolarSystemData.js';

const TAU = Math.PI * 2;
const EARTH_YEAR_DAYS = 365.25;
const DISTANCE_SCALE_MAX = Math.log1p(30.05);
const PLANE_ROTATION = -0.08;
const ORBIT_FLATTENING = 0.34;

export class OrbitalDemo {
    #canvas;
    #pointer;
    #stars;
    #simulationDays = 0;
    #daysPerSecond = 30;
    #onPlanetChange;
    #selectedPlanet = null;

    constructor(canvas, { starCount = 140, onPlanetChange = () => {} } = {}) {
        this.#canvas = canvas;
        this.#pointer = new PointerTracker(canvas);
        this.#onPlanetChange = onPlanetChange;
        this.#stars = Array.from({ length: starCount }, (_, index) => ({
            x: seededUnit(index * 3 + 1),
            y: seededUnit(index * 3 + 2),
            size: 0.45 + seededUnit(index * 3 + 3) * 1.35,
            phase: seededUnit(index * 5 + 11) * TAU
        }));
    }

    get daysPerSecond() { return this.#daysPerSecond; }

    set daysPerSecond(value) {
        if (!Number.isFinite(value) || value < 0) {
            throw new RangeError('daysPerSecond must be a non-negative finite number.');
        }
        this.#daysPerSecond = value;
    }

    update(frame) {
        this.#simulationDays += frame.deltaTime * this.#daysPerSecond;
    }

    render(ctx, frame, controller) {
        const { width, height } = controller;
        const scale = Math.max(0.72, Math.min(1.15, Math.min(width / 1000, height / 560)));
        const centerX = width * 0.5;
        const centerY = height * 0.54;
        const maxRadiusX = Math.min(width * 0.465, height * 1.35);

        this.#drawBackdrop(ctx, width, height, frame.elapsedTime);
        this.#drawGrid(ctx, width, height, centerX, centerY, scale);
        this.#drawStars(ctx, width, height, frame.elapsedTime, scale);

        const planetLayouts = SOLAR_SYSTEM_PLANETS.map(planet =>
            this.#layoutPlanet(planet, centerX, centerY, maxRadiusX, scale)
        );
        const hoveredPlanet = this.#findHoveredPlanet(planetLayouts);
        this.#canvas.style.cursor = hoveredPlanet ? 'pointer' : 'default';
        if (hoveredPlanet && hoveredPlanet.planet !== this.#selectedPlanet) {
            this.#selectedPlanet = hoveredPlanet.planet;
            this.#onPlanetChange(hoveredPlanet.planet);
        }

        this.#drawOrbits(ctx, planetLayouts, centerX, centerY);
        this.#drawAsteroidBelt(ctx, centerX, centerY, maxRadiusX, scale);
        this.#drawSun(ctx, centerX, centerY, frame.elapsedTime, scale);
        for (const layout of planetLayouts) {
            this.#drawTrail(ctx, layout);
            this.#drawPlanet(ctx, layout, layout === hoveredPlanet, scale);
        }
    }

    dispose() {
        this.#pointer.dispose();
    }

    #layoutPlanet(planet, centerX, centerY, maxRadiusX, scale) {
        // True-to-scale AU distances would crowd Mercury-Mars into a few pixels while Neptune sits off-canvas;
        // a log curve keeps every orbit visible and legibly spaced instead.
        const distanceRatio = 0.1 + 0.9 * Math.log1p(planet.distanceAu) / DISTANCE_SCALE_MAX;
        const radiusX = maxRadiusX * distanceRatio;
        const radiusY = radiusX * ORBIT_FLATTENING;
        const orbitDays = planet.orbitalPeriodYears * EARTH_YEAR_DAYS;
        // Periods are relative to each other (via orbitalPeriodYears), not tied to a real calendar date.
        const angle = planet.phase + this.#simulationDays / orbitDays * TAU;
        const position = this.#projectOrbit(centerX, centerY, radiusX, radiusY, angle);
        // Same log-compression trick for size: Jupiter is ~29x Mercury's diameter, which would dwarf the inner planets to invisibility on a linear scale.
        const sizeRatio = Math.log(planet.diameterKm / 4879 + 1) / Math.log(142984 / 4879 + 1);
        const radius = (3.2 + sizeRatio * 9.2) * scale;
        return { planet, centerX, centerY, radiusX, radiusY, angle, radius, ...position };
    }

    // Flattening the ellipse and rotating the whole plane by a fixed tilt fakes a 3D perspective
    // on a 2D canvas without an actual camera transform.
    #projectOrbit(centerX, centerY, radiusX, radiusY, angle) {
        const orbitX = Math.cos(angle) * radiusX;
        const orbitY = Math.sin(angle) * radiusY;
        return {
            x: centerX + orbitX * Math.cos(PLANE_ROTATION) - orbitY * Math.sin(PLANE_ROTATION),
            y: centerY + orbitX * Math.sin(PLANE_ROTATION) + orbitY * Math.cos(PLANE_ROTATION)
        };
    }

    #findHoveredPlanet(layouts) {
        if (!this.#pointer.active) return null;
        const pointer = this.#pointer.position;
        const point = new Vector2(pointer.x, pointer.y);
        return layouts.find(layout => {
            const hitArea = new Circle(
                new Vector2(layout.x, layout.y),
                Math.max(12, layout.radius + 5)
            );
            return hitArea.contains(point);
        }) ?? null;
    }

    #drawBackdrop(ctx, width, height, time) {
        const gradient = ctx.createRadialGradient(
            width * (0.5 + Math.sin(time * 0.12) * 0.025), height * 0.5, 0,
            width * 0.5, height * 0.5, width * 0.72
        );
        gradient.addColorStop(0, '#17203e');
        gradient.addColorStop(0.42, '#0a1024');
        gradient.addColorStop(1, '#040711');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
    }

    #drawGrid(ctx, width, height, centerX, centerY, scale) {
        const spacing = 54 * scale;
        ctx.save();
        ctx.strokeStyle = 'rgba(105, 151, 224, 0.055)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = centerX % spacing; x < width; x += spacing) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
        for (let y = centerY % spacing; y < height; y += spacing) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
        ctx.stroke();
        ctx.restore();
    }

    #drawStars(ctx, width, height, time, scale) {
        ctx.save();
        for (const star of this.#stars) {
            const alpha = 0.14 + (Math.sin(time * 1.4 + star.phase) + 1) * 0.16;
            ctx.fillStyle = `rgba(188, 218, 255, ${alpha})`;
            ctx.beginPath();
            ctx.arc(star.x * width, star.y * height, star.size * scale, 0, TAU);
            ctx.fill();
        }
        ctx.restore();
    }

    #drawOrbits(ctx, layouts, centerX, centerY) {
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(PLANE_ROTATION);
        ctx.strokeStyle = 'rgba(143, 177, 239, 0.15)';
        ctx.lineWidth = 1;
        for (const { radiusX, radiusY } of layouts) {
            ctx.beginPath();
            ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, TAU);
            ctx.stroke();
        }
        ctx.restore();
    }

    #drawAsteroidBelt(ctx, centerX, centerY, maxRadiusX, scale) {
        const inner = maxRadiusX * (0.1 + 0.9 * Math.log1p(2.2) / DISTANCE_SCALE_MAX);
        const outer = maxRadiusX * (0.1 + 0.9 * Math.log1p(3.2) / DISTANCE_SCALE_MAX);
        ctx.save();
        ctx.fillStyle = 'rgba(180, 193, 211, 0.22)';
        for (let index = 0; index < 180; index++) {
            const angle = seededUnit(index * 7 + 71) * TAU;
            const radiusX = inner + seededUnit(index * 11 + 19) * (outer - inner);
            const position = this.#projectOrbit(centerX, centerY, radiusX, radiusX * ORBIT_FLATTENING, angle);
            ctx.fillRect(position.x, position.y, Math.max(0.5, seededUnit(index + 5) * 1.2 * scale), Math.max(0.5, seededUnit(index + 9) * 1.2 * scale));
        }
        ctx.restore();
    }

    #drawTrail(ctx, layout) {
        const orbitDays = layout.planet.orbitalPeriodYears * EARTH_YEAR_DAYS;
        // Default to a forward-trailing direction when time is paused, so the trail doesn't collapse to a single point.
        const direction = this.#daysPerSecond === 0 ? 1 : Math.sign(this.#daysPerSecond);
        ctx.save();
        for (let trail = 1; trail <= 10; trail++) {
            const angleOffset = direction * trail * Math.min(0.028, 4 / orbitDays);
            const point = this.#projectOrbit(
                layout.centerX,
                layout.centerY,
                layout.radiusX, layout.radiusY, layout.angle - angleOffset
            );
            ctx.fillStyle = this.#withAlpha(layout.planet.color, (11 - trail) / 110);
            ctx.beginPath();
            ctx.arc(point.x, point.y, Math.max(0.7, layout.radius * (1 - trail / 12)), 0, TAU);
            ctx.fill();
        }
        ctx.restore();
    }

    #drawSun(ctx, x, y, time, scale) {
        const radius = 22 * scale * (1 + Math.sin(time * 2.2) * 0.035);
        const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 5.5);
        glow.addColorStop(0, 'rgba(255, 255, 235, 1)');
        glow.addColorStop(0.12, 'rgba(255, 211, 82, 0.95)');
        glow.addColorStop(0.38, 'rgba(255, 139, 44, 0.27)');
        glow.addColorStop(1, 'rgba(255, 112, 30, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, radius * 5.5, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#fff3a8';
        ctx.shadowColor = '#ffb13b';
        ctx.shadowBlur = radius * 1.2;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, TAU);
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    #drawPlanet(ctx, layout, isHovered, scale) {
        const { planet, x, y, radius } = layout;
        ctx.save();

        if (planet.rings) this.#drawRings(ctx, x, y, radius, planet.rings);
        ctx.shadowColor = planet.color;
        ctx.shadowBlur = radius * (isHovered ? 4.8 : 3.4);
        ctx.fillStyle = this.#withAlpha(planet.color, 0.78);
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, TAU);
        ctx.fill();

        ctx.fillStyle = this.#withAlpha(planet.accent, 0.88);
        ctx.beginPath();
        ctx.arc(x - radius * 0.27, y - radius * 0.27, Math.max(1.2, radius * 0.24), 0, TAU);
        ctx.fill();
        ctx.shadowBlur = 0;

        if (isHovered) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.lineWidth = Math.max(1, scale);
            ctx.setLineDash([3 * scale, 4 * scale]);
            ctx.beginPath();
            ctx.arc(x, y, radius + 6 * scale, 0, TAU);
            ctx.stroke();
        }
        ctx.restore();
    }

    #drawRings(ctx, x, y, radius, rings) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rings.tilt);
        ctx.shadowColor = rings.color;
        ctx.shadowBlur = radius * 1.5;
        ctx.strokeStyle = this.#withAlpha(rings.color, 0.58);
        ctx.lineWidth = Math.max(0.75, radius * rings.thickness);
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * rings.radius, radius * rings.radius * 0.27, 0, 0, TAU);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = this.#withAlpha(rings.color, 0.22);
        ctx.lineWidth = Math.max(0.5, radius * rings.thickness * 0.5);
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * (rings.radius + 0.28), radius * (rings.radius + 0.28) * 0.27, 0, 0, TAU);
        ctx.stroke();
        ctx.restore();
    }

    #withAlpha(hex, alpha) {
        const red = Number.parseInt(hex.slice(1, 3), 16);
        const green = Number.parseInt(hex.slice(3, 5), 16);
        const blue = Number.parseInt(hex.slice(5, 7), 16);
        return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
    }
}
