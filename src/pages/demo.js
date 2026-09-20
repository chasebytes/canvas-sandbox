import { Canvas2DStage } from '../library/index.js';
import { OrbitalDemo } from '../demo/OrbitalDemo.js';

const canvasElement = document.querySelector('#orbital-canvas');
const timeScaleInput = document.querySelector('#time-scale');
const timeScaleValue = document.querySelector('#time-scale-value');
const infoElement = document.querySelector('#planet-info');
const demo = new OrbitalDemo(canvasElement, {
    onPlanetChange(planet) {
        infoElement.style.setProperty('--planet-color', planet.color);
        document.querySelector('#planet-type').textContent = planet.type;
        document.querySelector('#planet-name').textContent = planet.name;
        document.querySelector('#planet-description').textContent = planet.description;
        document.querySelector('#planet-distance').textContent = `${planet.distanceAu.toLocaleString()} AU`;
        document.querySelector('#planet-year').textContent = formatOrbitalPeriod(planet.orbitalPeriodYears);
        document.querySelector('#planet-diameter').textContent = `${planet.diameterKm.toLocaleString()} km`;
    }
});
const stage = new Canvas2DStage(canvasElement, demo, {
    clearBeforeRender: false,
    onError(error) { console.error('Canvas animation failed:', error); }
});
stage.start();
window.addEventListener('pagehide', () => stage.dispose(), { once: true });

timeScaleInput.addEventListener('input', () => {
    // The slider's linear range maps to an exponential speed via 10**value, so one control comfortably
    // spans from sub-day-per-second to thousands of days per second.
    const daysPerSecond = 10 ** Number(timeScaleInput.value);
    demo.daysPerSecond = daysPerSecond;
    timeScaleValue.value = formatTimeScale(daysPerSecond);
});

function formatTimeScale(daysPerSecond) {
    if (daysPerSecond < 1) return `${daysPerSecond.toFixed(1)} days / sec`;
    return `${Math.round(daysPerSecond).toLocaleString()} days / sec`;
}

function formatOrbitalPeriod(years) {
    if (years < 1) return `${Math.round(years * 365.25).toLocaleString()} Earth days`;
    return `${Number(years.toFixed(2)).toLocaleString()} Earth years`;
}
