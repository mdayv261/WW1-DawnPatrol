// The shape of each cockpit as the pilot sees it: the opening and its padded rim, the decking
// ahead, where the instrument board, gun breeches, windscreen, sight, stick and throttle are,
// and the colours of the inside. Visual only (no effect on the flight). Body axes from the
// centre of gravity: +X nose, +Y up, +Z right; metres. Every figure is an estimate made to
// match museum photographs of the real cockpits (rows in docs/AIRCRAFT_DATA.md, "Cockpit
// panels"); the instruments themselves are in panels.js.
//
// opening: back and front edge (x), half width, rim height at the back and at the front, and
//   the radius of the padded rim.
// decking: the top of the fuselage ahead of the opening, up to x `to`, at most `halfWidth` each
//   side; `hump` raises it in the middle over the gun breeches (the Camel's hump) by `height`
//   across `halfWidth` (with `fade: [x0, x1]` it dies away between those x).
// panel: the instrument board's front-to-back position (x), the height of its top edge, and how
//   far its top leans forward (rad). Its size is PANELS[id].size.
// breechX: the rear face of the gun breeches (the guns themselves come from the aircraft's `guns`).
// windscreen: 'small' (one curved pane), 'twoPane' (a V of two panes) or null; x, half width,
//   height above `baseY`.
// sight: the ring sight's x (at eye height) and the bead's x out along the guns; or kind 'gunRings'
//   (a small ring sight on top of each gun at x). gunPosts: steel posts under the guns, with a cross bar;
//   crossBar: just the cross tube. gunPads: a leather pad on the back of each breech.
// panel.board: 'steel' makes the board a riveted steel bulkhead (default plywood).
// opening.frontArch: the rim closes across the front, arching over the panel to this height.
// strutGauge: { along } puts a strut-mounted dial that far up the right-hand rear cabane strut
//   (the model's `cabaneRear` strut); without it, the Albatros's place on its strut is used.
// crashPad: false leaves out the leather pad above the panel. deckFittings: bolted strip, filler cap
//   and a round fitting on the decking.
// stick: x of the control column's foot; throttle: the lever's pivot on the left wall.
// upperWingChord, upperWingRear: in the cockpit view only, the upper wing is drawn narrower front to
//   back, to hide less of the view. Shares of its true chord: how deep it is drawn, and how far ahead of
//   the true trailing edge its rear edge stands. Optional; the full wing when absent.
// upperWingThickness: its thickness there, a share of the true one. upperWingSlots: two openings through
//   it there, one each side: centred z out, `length` front to back and `width` across.
// panel.bottomY: the board is cut off there; it reaches the floor when absent. rudderBar: in the footwell seen under
//   the board: the tube's place, half length and greatest turn (rad), where its cables leave the cockpit ([x, y, half
//   width]) and how far forward the footwell goes. rudderHorns: on the rudder at its hinge, and where their cables
//   enter the fuselage.

export const COCKPITS = {
  camel: {
    // A narrow padded rim that also runs across the front, arching over the panel under the hump's lip (product owner).
    opening: { back: -1.08, front: -0.16, halfWidth: 0.25, rimY: 0.42, rimFrontY: 0.47, rimRadius: 0.018, frontArch: 0.53 },
    // Product owner: the upper wing five eighths as deep and half as thick, with two slots above the guns, a third as wide as long.
    upperWingChord: 0.625, upperWingRear: 0.375, upperWingThickness: 0.5, upperWingSlots: { length: 0.51, width: 0.17, z: 0.13 },
    floorY: -0.2,
    decking: { to: 1.45, halfWidth: 0.45, hump: { height: 0.07, halfWidth: 0.22, fade: [0.3, 0.7] } }, // the hump over the breeches, dying away ahead
    // of them so the barrels lie on the nose, as on the SPAD (product owner)
    panel: { x: -0.14, topY: 0.49, tilt: 0.1, bottomY: 0.27 }, // cut off just below the lowest dial (product owner)
    rudderBar: { x: 0.08, y: -0.08, halfWidth: 0.2, travel: 0.35, cableTo: [-1.06, -0.04, 0.18], footwellTo: 0.42 },
    rudderHorns: { y: 0.2, halfWidth: 0.14, entry: [-2.35, 0.06, 0.1] },
    crashPad: false, // no leather pad above the panel (product owner)
    breechX: -0.1,
    windscreen: { kind: 'small', x: 0.12, halfWidth: 0.12, baseY: 0.69, height: 0.11 }, // above the guns, so the glass is not in front of them
    sight: { ringX: 0.32, beadX: 1.35 },
    stick: { x: -0.32 },
    throttle: { x: -0.52, z: -0.215, y: 0.3 },
    style: {
      leather: 0x6e4428, walls: 'linen', wallColour: 0xcbb68c, frame: 'wood', decking: 0x7a4b2c, // a mid brown leather rim
      bezel: 0x2a2a2a, plywood: [0x9c6c3c, 0x6a4424],
    },
  },
  spad13: {
    // Product owner: half as deep as it was (0.92), so it blocks less of the view. Seen from the
    // seat its lower edge stays about where it was, 6 degrees above the sight line, with open sky behind it.
    upperWingChord: 0.46,
    upperWingRear: 0.42,
    // As the Camel's: a narrow padded rim running across the front, arching over the panel (product owner).
    opening: { back: -1.12, front: -0.22, halfWidth: 0.27, rimY: 0.38, rimFrontY: 0.43, rimRadius: 0.018, frontArch: 0.485 },
    floorY: -0.2,
    decking: { to: 1.6, halfWidth: 0.32, hump: { height: 0.05, halfWidth: 0.26 } },
    panel: { x: -0.2, topY: 0.44, tilt: 0.12, bottomY: 0.237 },
    rudderBar: { x: 0, y: -0.08, halfWidth: 0.21, travel: 0.35, cableTo: [-1.1, -0.04, 0.19], footwellTo: 0.34 },
    rudderHorns: { y: 0.2, halfWidth: 0.14, entry: [-2.62, 0.06, 0.115] },
    crashPad: false, // as the Camel (product owner)
    breechX: -0.18,
    windscreen: { kind: 'small', x: 0.1, halfWidth: 0.13, baseY: 0.57, height: 0.1 }, // above the guns, as on the Camel, so the glass is not in front of them
    sight: { ringX: 0.25, beadX: 1.5 },
    stick: { x: -0.36 },
    throttle: { x: -0.55, z: -0.235, y: 0.28 },
    style: {
      leather: 0x6e4428, walls: 'linen', wallColour: 0xc8b48a, frame: 'wood', decking: 0x56633a, // brown leather as the Camel's; the body's green (spadModel.js)
      bezel: 0xb4b4b0, plywood: [0xa8743e, 0x6e4626],
    },
  },
  // The Dr.I follows a photograph of a flying replica (S52): a varnished wooden panel under the rim's arch,
  // the guns high on steel posts with a cross bar and a ring sight on each, red metal decking with a bolted
  // strip and a filler cap. The instruments are old-style German ones (panels.js), product owner's choice.
  dr1: {
    // As the SPAD's: a narrow padded brown rim running across the front, arching over the panel (product owner).
    opening: { back: -1.22, front: -0.42, halfWidth: 0.308, rimY: 0.4, rimFrontY: 0.45, rimRadius: 0.018, frontArch: 0.5 }, // 10% wider (product owner)
    floorY: -0.2,
    decking: { to: 1.07, halfWidth: 0.45, hump: { height: 0.03, halfWidth: 0.25 } },
    panel: { x: -0.41, topY: 0.47, tilt: 0.05, bottomY: 0.269 },
    rudderBar: { x: -0.19, y: -0.08, halfWidth: 0.235, travel: 0.35, cableTo: [-1.2, -0.04, 0.2], footwellTo: 0.15 },
    rudderHorns: { y: 0.29, halfWidth: 0.14, entry: [-1.9, 0.235, 0.15] },
    crashPad: false,
    breechX: -0.48, // the breeches overhang the rim
    gunPads: true, // a padded leather cushion block on each breech's rear cover (product owner)
    gunPosts: { x: -0.45, bottomY: 0.25, barY: 0.27, barHalfWidth: 0.302 }, // the posts the guns stand on, and their cross bar from wall to wall (clear of the pedals below)
    windscreen: null,
    sight: { kind: 'gunRings', x: 1.1, ringRadius: 0.0385 }, // a ring sight on top of each gun, no centre sight; enlarged twice (product owner)
    deckFittings: { boltStripX: -0.36, fillerCap: [-0.15, -0.1], rearFitting: -0.37 },
    stick: { x: -0.6 },
    throttle: { x: -0.75, z: -0.215, y: 0.3 },
    style: {
      leather: 0x6e4428, walls: 'linen', wallColour: 0xbfae86, frame: 'tube', frameColour: 0x9aa3a8,
      decking: 0xb3261b, deckingPattern: 'paint', deckingGloss: true,
      bezel: 0x7d7d78, plywood: [0xc06a2c, 0x8a4418],
    },
  },
  albatros: {
    // As the SPAD's: a narrow padded brown rim running across the front, arching over the panel (product owner).
    opening: { back: -1.28, front: -0.34, halfWidth: 0.29, rimY: 0.44, rimFrontY: 0.48, rimRadius: 0.018, frontArch: 0.51 }, // wide enough to clear the panel's small dials
    floorY: -0.2,
    decking: { to: 1.7, halfWidth: 0.45, hump: null },
    panel: { x: -0.33, topY: 0.48, tilt: 0.08, bottomY: 0.279 },
    rudderBar: { x: -0.1, y: -0.08, halfWidth: 0.225, travel: 0.35, cableTo: [-1.26, -0.04, 0.22], footwellTo: 0.24 },
    rudderHorns: { y: 0.25, halfWidth: 0.14, entry: [-2.9, 0.08, 0.135] },
    crashPad: false, // as the SPAD (product owner)
    breechX: -0.3,
    windscreen: { kind: 'small', x: -0.15, halfWidth: 0.16, baseY: 0.51, height: 0.1 },
    sight: { ringX: 0.15, beadX: 1.6 },
    stick: { x: -0.5 },
    throttle: { x: -0.7, z: -0.245, y: 0.32 },
    style: {
      leather: 0x6e4428, walls: 'plywood', wallColour: 0xb08850, frame: 'wood', decking: 0xa98c5e, deckingPattern: 'plywood',
      bezel: 0x7d7d78, plywood: [0xc06a2c, 0x8a4418], // the Dr.I's varnished panel (product owner)
    },
  },
  // Fokker E.IV (Early War): the Albatros's cockpit (product owner), moved by the difference between the two
  // pilots' eyes (0.2 m back and 0.11 m up), so that it looks the same from the seat. The guns stay forward on
  // the decking as Herris and Scott (S54) show them, with their own ring sights. The Fokker's flat top is lower
  // than the rim, so the decking swells up to meet it (the hump) and fades into the nose.
  e4: {
    opening: { back: -1.48, front: -0.54, halfWidth: 0.29, rimY: 0.55, rimFrontY: 0.59, rimRadius: 0.018, frontArch: 0.62 },
    floorY: -0.09,
    decking: { to: 1.9, halfWidth: 0.37, hump: { height: 0.13, halfWidth: 0.29, fade: [-0.5, 0.2] } },
    panel: { x: -0.53, topY: 0.59, tilt: 0.08, bottomY: 0.389 },
    rudderBar: { x: -0.3, y: 0.03, halfWidth: 0.225, travel: 0.35, cableTo: [-1.46, 0.07, 0.22], footwellTo: 0.04 },
    rudderHorns: { y: 0.4, halfWidth: 0.14, entry: [-2.9, 0.2, 0.165] },
    crashPad: false,
    breechX: -0.25, // the guns lie forward on the decking, ahead of the windscreen
    windscreen: { kind: 'small', x: -0.35, halfWidth: 0.16, baseY: 0.585, height: 0.135 },
    sight: { kind: 'gunRings', x: 1.6, ringRadius: 0.0385 }, // a ring sight on the guns (S54: sights varied, one had a ring on its gun)
    stick: { x: -0.7 },
    throttle: { x: -0.9, z: -0.245, y: 0.43 },
    style: {
      leather: 0x6e4428, walls: 'plywood', wallColour: 0xb08850, frame: 'wood',
      decking: 0x9ca1a6, deckingPattern: 'bare', // aluminium decking ahead, as the cowling
      bezel: 0x7d7d78, plywood: [0xc06a2c, 0x8a4418],
    },
  },
  // Nieuport 11 (Early War): the Camel's cockpit (product owner; no source describes the original).
  // Everything is the Camel's, moved by the difference between the two pilots' eyes (0.07 m forward and
  // 0.11 m down), so that it looks the same from the seat. No guns on the decking, so no hump: the
  // Lewis gun is up on the wing above (drawn with the aircraft's model).
  n11: {
    opening: { back: -1.01, front: -0.09, halfWidth: 0.25, rimY: 0.31, rimFrontY: 0.36, rimRadius: 0.018, frontArch: 0.42 },
    floorY: -0.31,
    decking: { to: 1.64, halfWidth: 0.5, hump: null }, // up to the cowling, whose shape the nose grows into (nieuport11Model.js)
    panel: { x: -0.07, topY: 0.38, tilt: 0.1, bottomY: 0.16 },
    rudderBar: { x: 0.15, y: -0.19, halfWidth: 0.2, travel: 0.35, cableTo: [-0.99, -0.15, 0.18], footwellTo: 0.49 },
    rudderHorns: { y: 0.23, halfWidth: 0.14, entry: [-2.3, 0.08, 0.12] },
    crashPad: false,
    breechX: -0.03,
    windscreen: { kind: 'small', x: 0.19, halfWidth: 0.12, baseY: 0.37, height: 0.32 }, // standing on the decking, its top level with the Camel's
    sight: { ringX: 0.39, beadX: 1.42 }, // ring and bead at eye height, set to the gun at the sight range
    stick: { x: -0.25 },
    throttle: { x: -0.45, z: -0.215, y: 0.19 },
    style: {
      leather: 0x6e4428, walls: 'linen', wallColour: 0xcbb68c, frame: 'wood', decking: 0xb4b9be, deckingPattern: 'bare', // bare metal, as the cowling (S60)
      bezel: 0x2a2a2a, plywood: [0x9c6c3c, 0x6a4424],
    },
  },
};

// An aircraft without its own cockpit may borrow another's (and its instrument panel), as the
// Early War aircraft did until phase E3. Look cockpits and panels up through cockpitId().
export const BORROWED_COCKPIT = {}; // none at present: every aircraft has its own
export const cockpitId = (ac) => (COCKPITS[ac.id] ? ac.id : BORROWED_COCKPIT[ac.id]);
