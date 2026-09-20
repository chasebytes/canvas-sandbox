// distanceAu, orbitalPeriodYears, and diameterKm are real measurements (feeding OrbitalDemo's log-scaled layout);
// color/accent/phase/rings are illustrative choices for a legible, evenly-spaced scene rather than physical fact.
export const SOLAR_SYSTEM_PLANETS = Object.freeze([
    {
        name: 'Mercury',
        type: 'Terrestrial planet',
        distanceAu: 0.387,
        orbitalPeriodYears: 0.2408467,
        diameterKm: 4879,
        color: '#aaa49a',
        accent: '#eee4d2',
        phase: 0.35,
        description: 'The smallest planet and the nearest to the Sun, with a heavily cratered surface.'
    },
    {
        name: 'Venus',
        type: 'Terrestrial planet',
        distanceAu: 0.723,
        orbitalPeriodYears: 0.61519726,
        diameterKm: 12104,
        color: '#d9a85f',
        accent: '#fff0b0',
        phase: 1.7,
        description: 'A cloud-wrapped world with the hottest surface of any planet in the solar system.'
    },
    {
        name: 'Earth',
        type: 'Terrestrial planet',
        distanceAu: 1,
        orbitalPeriodYears: 1.0000174,
        diameterKm: 12756,
        color: '#3d91ff',
        accent: '#72e6a0',
        phase: 3.05,
        description: 'Our ocean world—the only place currently known to support life.'
    },
    {
        name: 'Mars',
        type: 'Terrestrial planet',
        distanceAu: 1.524,
        orbitalPeriodYears: 1.8808476,
        diameterKm: 6792,
        color: '#cf6241',
        accent: '#ffb184',
        phase: 4.45,
        description: 'A cold desert world colored red by iron minerals in its soil.'
    },
    {
        name: 'Jupiter',
        type: 'Gas giant',
        distanceAu: 5.204,
        orbitalPeriodYears: 11.862615,
        diameterKm: 142984,
        color: '#c88e5f',
        accent: '#ffe0ad',
        phase: 2.35,
        description: 'The largest planet, a banded gas giant with a centuries-old storm called the Great Red Spot.'
    },
    {
        name: 'Saturn',
        type: 'Gas giant',
        distanceAu: 9.582,
        orbitalPeriodYears: 29.447498,
        diameterKm: 120536,
        color: '#d9c487',
        accent: '#fff1b8',
        rings: { color: '#ead9a5', radius: 2.05, thickness: 0.16, tilt: -0.18 },
        phase: 5.2,
        description: 'A pale gas giant encircled by the solar system’s most extensive ring system.'
    },
    {
        name: 'Uranus',
        type: 'Ice giant',
        distanceAu: 19.2,
        orbitalPeriodYears: 84.016846,
        diameterKm: 51118,
        color: '#79cbd1',
        accent: '#d1ffff',
        rings: { color: '#a9edf0', radius: 1.65, thickness: 0.06, tilt: 1.15 },
        phase: 0.95,
        description: 'An ice giant that rotates on its side, likely after a massive ancient collision.'
    },
    {
        name: 'Neptune',
        type: 'Ice giant',
        distanceAu: 30.05,
        orbitalPeriodYears: 164.79132,
        diameterKm: 49528,
        color: '#4268e8',
        accent: '#8fb4ff',
        phase: 3.75,
        description: 'The most distant planet, with supersonic winds sweeping through its deep blue atmosphere.'
    }
]);
