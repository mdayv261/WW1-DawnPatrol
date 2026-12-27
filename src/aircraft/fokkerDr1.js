// Fokker Dr.I triplane with the Oberursel UR.II 110 hp rotary.
// Every value is a row in docs/AIRCRAFT_DATA.md (section "Fokker Dr.I").
// confidence: H = high, M = medium, E = estimate.

export const fokkerDr1 = {
  id: 'dr1',
  name: 'Fokker Dr.I',
  side: 'Central',
  era: 'late', // 1917-1918 (Late War)
  instruments: { speed: 'kmh', altitude: 'm' }, // German instruments
  wings: 3,
  geometry: {
    wingspan: 7.19, // m, upper wing (M)
    length: 5.77, // m (M)
    height: 2.95, // m (M)
    wingArea: 18.7, // m^2, all three wings (M)
  },
  // Wings, top to bottom (m). Spans from Herris (M); gaps 0.88 m and 0.86 m
  // taken from the closely related MAG-Fokker 90.03 (E).
  wingStack: [
    { span: 7.19, height: 1.74 },
    { span: 6.225, height: 0.86 },
    { span: 5.725, height: 0 },
  ],
  mass: {
    loaded: 586, // kg (M)
    ixx: 1893, // kg m^2 (E)
    iyy: 1756, // kg m^2 (E)
    izz: 3649, // kg m^2 (E)
  },
  engine: {
    kind: 'rotary',
    cylinders: 9, // (H) for the engine sound's firing rate; see AIRCRAFT_DATA
    ratedPower: 82000, // W (M)
    ratedRpm: 1200, // rpm (M)
    rotationSign: 1, // +1 = clockwise seen from the cockpit (E)
    rotatingInertia: 18.8, // kg m^2 (E), scaled from the Clerget 9B
  },
  propeller: {
    diameter: 2.6, // m (E)
    blades: 2, // (H) two-bladed wooden propeller
    chord: 0.17, // m, blade width at the gun's radius (E) as drawn on the model
    gearRatio: 1,
  },
  // Undercarriage (body axes, from the centre of gravity). The main wheels'
  // height is derived from the propeller clearance; the tailskid height from
  // the three-point ground attitude (src/physics/ground.js).
  gear: {
    track: 1.25, // m, distance between the main wheels (E) scaled from span
    wheelRadius: 0.33, // m (E)
    mainAhead: 0.08, // main wheel contact ahead of the centre of gravity, fraction of length (E)
    tailAt: 0.5653, // tailskid behind the centre of gravity, fraction of length (M): 0.017 m behind the rudder hinge, measured off the drawing (S64)
    groundAngle: 0.2885, // rad, three-point attitude, 16.5 degrees nose up (M): the line from the wheels to the skid on the drawing (S64)
  },
  // Pilot's eye, body axes from the centre of gravity (E). Rendering only.
  cockpit: {
    eyeBehind: 1.0, // m behind the centre of gravity (E) behind the middle wing, far enough back to see the whole panel under the raised guns
    eyeAbove: 0.72, // m above the centre of gravity (E) a little above the top of the guns, so the pilot sights along them
  },
  // Shape for the 3D model (rendering only), m unless noted. M = sourced, E = estimate.
  visual: {
    chord: 1.0, // wing chord, all three wings (M)
    stagger: 0.15, // each wing ahead of the one below (E)
    noseX: 1.747, // front of the cowling ahead of the centre of gravity (E) so that the model is its documented length
    tailSpan: 2.692, // over the elevators (M) 8 ft 10 in
    tailChord: 1.625, // front of the tailplane to the back of the elevators (M) 4 ft 0 in and 1 ft 4 in
    finHeight: 0.663, // top of the rudder above the centre of gravity; there is no fixed fin (M)
    // Outlines from the general arrangement drawing (S64), m. The tailplane's are its right half, seen
    // from above: [out from the centre line, ahead of the elevator hinge].
    tailplane: {
      hinge: [-3.145, 0.13], // x, y of the elevator hinge (E)
      incidence: 0.061, // rad, front edge up (E)
      thickness: 0.035, // (E)
      gap: 0.015, // clearance round the elevators (E)
      fixed: [
        [0, 0], [1.003, 0], [1.003, 0.318], [0.28, 1.219], [0.15, 1.381], [0, 1.381],
      ],
      elevator: [
        [0.13, 0], [1.003, 0], [1.003, 0.318], [1.274, -0.02], [1.325, -0.1], [1.346, -0.18],
        [1.335, -0.27], [1.285, -0.35], [1.22, -0.395], [1.14, -0.406], [0.53, -0.406], [0.45, -0.385],
        [0.39, -0.35], [0.14, -0.09],
      ],
    },
    // Seen from the side: [ahead of the hinge, height]. The part ahead of the hinge is the balance area.
    rudder: {
      hingeX: -3.245,
      thickness: 0.04, // (E)
      outline: [
        [0, 0.199], [0.132, 0.199], [0.168, 0.311], [0.185, 0.386], [0.173, 0.46], [0.132, 0.526],
        [0.074, 0.592], [0, 0.637], [-0.091, 0.658], [-0.206, 0.663], [-0.305, 0.658], [-0.388, 0.637],
        [-0.47, 0.595], [-0.536, 0.542], [-0.602, 0.46], [-0.645, 0.378], [-0.66, 0.279], [-0.652, 0.179],
        [-0.619, 0.089], [-0.561, 0.006], [-0.479, -0.068], [-0.388, -0.109], [-0.289, -0.129], [-0.157, -0.151],
        [-0.058, -0.17], [0, -0.175],
      ],
    },
    // Seen from the side: [ahead of, above] the point where it touches the ground.
    tailskid: {
      thickness: 0.05, // (E)
      outline: [
        [0, 0], [0.074, 0.041], [0.206, 0.19], [0.322, 0.305], [0.272, 0.338], [0.14, 0.206],
        [0.091, 0.132], [0.008, 0.083], [-0.058, 0.083], [-0.079, 0.058], [-0.058, 0.017],
      ],
    },
    fuselageDepth: 0.85, // greatest fuselage depth (E)
    fuselageWidth: 0.68, // greatest fuselage width (E) widened 10% for a roomier cockpit (product owner)
    cowlingDiameter: 1.04, // engine cowling (E)
  },
  aero: {
    oswald: 0.75, // (E)
    cd0: 0.0356, // (E) from the calibration speed: npm run calibrate
    clMax: 1.4, // (E)
    staticMargin: 0.04, // (E)
    cnBeta: 0.08, // (E)
  },
  // Guns (body axes, from the centre of gravity). Parallel to the thrust line, as the
  // synchroniser lets them fire only between propeller blades. Positions: on top of the fuselage ahead of the cockpit (E).
  guns: {
    type: 'lmg0815',
    rounds: 500, // per gun, Herris and Phillips: 500 rounds per gun on the prototype V.5 (M)
    synchroniser: 'mechanical interrupter gear (the maker and type were not found in an allowed source)',
    muzzleX: 1.4, // m ahead of the centre of gravity: over the cowling, behind the propeller plane (E)
    muzzleY: 0.59, // m above the centre of gravity: on top of the cowling (E) its top is 0.54 m (centre 0.02 + radius 0.52), plus the jacket's radius; the guns stood on posts above the decking
    muzzleZ: 0.17, // m each side of the centre line: the two guns sit this far left and right (E) as in a photograph of a replica (S52)
  },
  // Fuel carried (kg) and the structure's strength; see docs/AIRCRAFT_DATA.md for sources and reasons.
  fuel: { capacity: 54 },
  structure: {
    ultimateLoad: 7.0, // g, load factor at which the wings fail (E)
    neverExceedSpeed: 69, // m/s equivalent airspeed above which wings begin to fail (E)
  },
  documented: {
    maxSpeed: 51.39, // m/s, 185 km/h at sea level (M); drag is calibrated to this. 103 mph is the 4,000 m figure
    maxSpeedAltitude: 0, // m
    serviceCeiling: 6000, // m (M)
  },
};
