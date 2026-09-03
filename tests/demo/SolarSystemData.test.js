import assert from 'node:assert/strict';
import test from 'node:test';

import { SOLAR_SYSTEM_PLANETS } from '../../src/demo/SolarSystemData.js';

test('defines the eight planets in increasing orbital distance', () => {
    assert.deepEqual(
        SOLAR_SYSTEM_PLANETS.map(planet => planet.name),
        ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune']
    );

    for (let index = 1; index < SOLAR_SYSTEM_PLANETS.length; index++) {
        assert.ok(SOLAR_SYSTEM_PLANETS[index].distanceAu > SOLAR_SYSTEM_PLANETS[index - 1].distanceAu);
        assert.ok(SOLAR_SYSTEM_PLANETS[index].orbitalPeriodYears > SOLAR_SYSTEM_PLANETS[index - 1].orbitalPeriodYears);
    }
});

test('uses Earth as the distance and period baseline', () => {
    const earth = SOLAR_SYSTEM_PLANETS.find(planet => planet.name === 'Earth');
    assert.equal(earth.distanceAu, 1);
    assert.ok(Math.abs(earth.orbitalPeriodYears - 1) < 0.001);
});
