import { describe, it, expect } from 'vitest';
import { Box3 } from 'three';
import { AIRCRAFT, common } from '../src/aircraft/index.js';
import { createAircraftMesh } from '../src/render/aircraftMesh.js';
import { fuselageAt } from '../src/render/models/parts.js';
import { gearGeometry } from '../src/physics/ground.js';

// Tailskids and tail-down angles against drawings (D85). Angles in degrees and the skid tip's
// depth below the propeller shaft in metres, both measured off the drawing named in
// docs/AIRCRAFT_DATA.md. The wheels' height is the game's own, so the depth may differ a little.
const DRAWN = {
  camel: { angle: 15.4, depth: 0.3 },
  spad13: { angle: 14.4, depth: 0.39 },
  dr1: { angle: 16.5, depth: 0.44 },
  albatros: { angle: 13.5, depth: 0.6, wheelsHigher: 0.18 }, // the drawing's wheels hang lower
  e4: { angle: 10.8, depth: 0.5 },
  n11: { angle: 16.7, depth: 0.25 },
};

describe('tailskids and tail-down angles follow the drawings', () => {
  for (const [id, drawn] of Object.entries(DRAWN)) {
    const ac = AIRCRAFT[id];
    const g = gearGeometry(ac, common);
    const model = createAircraftMesh(ac);
    model.group.updateMatrixWorld(true);
    let skid;
    model.group.traverse((o) => { if (o.userData.part === 'skid') skid = o; });
    const box = new Box3().setFromObject(skid);

    it(`${id}: sits at the drawn angle on its wheels and skid`, () => {
      const angle = (Math.atan2(g.tailY - g.contactY, g.mainX - g.tailX) * 180) / Math.PI;
      expect(Math.abs(angle - drawn.angle)).toBeLessThan(0.2);
    });

    it(`${id}: the skid hangs as far below the shaft as drawn, and touches where the physics says`, () => {
      expect(box.min.y).toBeCloseTo(g.tailY, 3);
      expect(Math.abs(-g.tailY - (drawn.depth - (drawn.wheelsHigher ?? 0)))).toBeLessThan(0.1);
    });

    it(`${id}: the skid starts inside the fuselage`, () => {
      const body = fuselageAt(model.stations, box.max.x);
      const top = skid.position.y + Math.max(...ac.visual.tailskid.outline.map((p) => p[1]));
      expect(top).toBeGreaterThan(body.y - body.h / 2);
      expect(top).toBeLessThan(body.y + body.h / 2);
    });
  }
});
