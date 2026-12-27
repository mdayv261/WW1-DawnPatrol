// SPAD S.XIII with the Hispano-Suiza 8Be 220 hp geared V-8.
// Every value is a row in docs/AIRCRAFT_DATA.md (section "SPAD S.XIII").
// confidence: H = high, M = medium, E = estimate.

export const spad13 = {
  id: 'spad13',
  name: 'SPAD S.XIII',
  side: 'Allied',
  era: 'late', // 1917-1918 (Late War)
  instruments: { speed: 'kmh', altitude: 'm' }, // French instruments
  wings: 2,
  geometry: {
    wingspan: 8.2, // m (H)
    length: 6.3, // m (H)
    height: 2.41, // m (H)
    wingArea: 21.09, // m^2 (M)
  },
  // Wings, top to bottom (m). Equal span and chord; gap 3 ft 10.5 in (M).
  wingStack: [
    { span: 8.2, height: 1.181 },
    { span: 8.2, height: 0 },
  ],
  mass: {
    loaded: 820, // kg gross (H)
    ixx: 3446, // kg m^2 (E)
    iyy: 2929, // kg m^2 (E)
    izz: 6375, // kg m^2 (E)
  },
  engine: {
    kind: 'inline',
    cylinders: 8, // (H) for the engine sound's firing rate; see AIRCRAFT_DATA
    ratedPower: 164000, // W (M)
    ratedRpm: 2100, // crankshaft rpm (M)
    rotationSign: 1, // +1 = right-hand propeller, clockwise seen from the cockpit (E): the left-hand 8B engine drives it through reversing reduction gears
    rotatingInertia: 0, // inline engine: torque and gyro effects not modelled in Phase 1
  },
  propeller: {
    diameter: 2.5, // m (M)
    blades: 2, // (H) two-bladed wooden propeller
    chord: 0.18, // m, blade width at the gun's radius (E) as drawn on the model
    gearRatio: 0.75, // propeller turns at 0.75 x crankshaft speed (M)
  },
  // Undercarriage (body axes, from the centre of gravity). The main wheels'
  // height is derived from the propeller clearance; the tailskid height from
  // the three-point ground attitude (src/physics/ground.js).
  gear: {
    track: 1.492, // m, distance between the main wheels (M) 4 ft 10.75 in
    wheelRadius: 0.33, // m (E)
    mainAhead: 0.08, // main wheel contact ahead of the centre of gravity, fraction of length (E)
    tailAt: 0.614, // tailskid behind the centre of gravity, fraction of length (E): placed under the tail as on the drawing (S67)
    groundAngle: 0.2522, // rad, three-point attitude, 14.4 degrees nose up (E): the ground line on two modern drawings (S67)
  },
  // Pilot's eye, body axes from the centre of gravity (E). Rendering only.
  cockpit: {
    eyeBehind: 0.69, // m behind the centre of gravity
    eyeAbove: 0.64, // m above the centre of gravity (E) a little above the top of the guns, so the pilot sights along them
  },
  // Shape for the 3D model (rendering only), m unless noted. M = sourced, E = estimate.
  visual: {
    chord: 1.4, // wing chord, both wings (M)
    stagger: 0.4, // upper wing ahead of the lower (E)
    tailSpan: 2.6, // tailplane span (E)
    tailChord: 0.7, // tailplane chord (E)
    finHeight: 0.8, // fin and rudder height (E)
    // Side view: [ahead of, above] the point where it touches the ground, after the drawing (S67).
    tailskid: {
      thickness: 0.06, // (E)
      outline: [[0, 0], [0.09, 0.02], [0.24, 0.34], [0.15, 0.38], [-0.02, 0.04]],
    },
    fuselageDepth: 0.9, // greatest fuselage depth (E)
    fuselageWidth: 0.62, // greatest fuselage width (E)
    cowlingDiameter: 0.8, // engine cowling (E)
  },
  aero: {
    oswald: 0.75, // (E)
    cd0: 0.039, // (E) from the calibration speed: npm run calibrate
    clMax: 1.3, // (E)
    staticMargin: 0.1, // (E)
    cnBeta: 0.12, // (E)
  },
  // Guns (body axes, from the centre of gravity). Parallel to the thrust line, as the
  // synchroniser lets them fire only between propeller blades. Positions: on top of the cowling (E).
  guns: {
    type: 'vickers',
    rounds: 400, // per gun, 400 rounds per gun (M)
    synchroniser: 'mechanical interrupter gear (the maker and type were not found in an allowed source)',
    muzzleX: 1.89, // m ahead of the centre of gravity: about 0.30 of the length, just behind the propeller plane (E)
    muzzleY: 0.5, // m above the centre of gravity: on top of the cowling (E)
    muzzleZ: 0.16, // m each side of the centre line: the two guns sit this far left and right (E)
  },
  // Fuel carried (kg) and the structure's strength; see docs/AIRCRAFT_DATA.md for sources and reasons.
  fuel: { capacity: 83 },
  structure: {
    ultimateLoad: 7.0, // g, load factor at which the wings fail (E)
    neverExceedSpeed: 80, // m/s equivalent airspeed above which wings begin to fail (E)
  },
  documented: {
    maxSpeed: 59.17, // m/s, 213 km/h at 1,981 m, McCook Field test at 924 kg (M); drag is calibrated to this
    maxSpeedAltitude: 1981, // m
    serviceCeiling: 5608, // m (M)
  },
};
