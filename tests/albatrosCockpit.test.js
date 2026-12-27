import { describe, it, expect } from 'vitest';
import { Raycaster, Vector3, Box3 } from 'three';
import { createCockpit, eyePosition } from '../src/render/cockpit.js';
import { createAircraftMesh } from '../src/render/aircraftMesh.js';
import { archHeight, deckHeight, fuselageTop } from '../src/render/cockpit/parts.js';
import { wingPlan } from '../src/render/models/layout.js';
import { createInstrumentPanel } from '../src/ui/instrumentPanel.js';
import { COCKPITS } from '../src/aircraft/cockpits.js';
import { PANELS } from '../src/aircraft/panels.js';
import { ALL_AIRCRAFT } from '../src/aircraft/index.js';
import { gunMounts, withLoadout } from '../src/weapons/mounts.js';

// The Albatros D.V's cockpit, and the Fokker E.IV's, which is the same one (product owner).

const find = (id) => ALL_AIRCRAFT.find((a) => a.id === id);
const [albatros, e4] = [find('albatros'), find('e4')];
const build = (ac) => {
  const model = createAircraftMesh(ac);
  const cockpit = createCockpit(ac, createInstrumentPanel(ac), model);
  model.group.updateMatrixWorld(true);
  cockpit.group.updateMatrixWorld(true);
  return { model, cockpit };
};

// Everything solid that the cockpit view shows.
const solidParts = ({ model, cockpit }) => {
  const hidden = new Set(model.hideInCockpit);
  const out = [];
  const add = (o) => {
    if (hidden.has(o)) return;
    if (o.isMesh && !o.material.transparent) out.push(o);
    o.children.forEach(add);
  };
  add(model.group);
  add(cockpit.group);
  return out;
};

for (const ac of [albatros, e4]) {
  describe(`${ac.name}: the dials`, () => {
    const built = build(ac);
    const { size: [pw, ph], instruments } = PANELS[ac.id];

    it('can all be seen whole from the seat, clear of the rim, the wing and each other', () => {
      const { x, y, z } = eyePosition(ac);
      const eye = new Vector3(x, y, z ?? 0);
      const solid = solidParts(built);
      const { panel } = COCKPITS[ac.id];
      for (const i of instruments) {
        const [w, h] = i.kind === 'compass' ? [1.3, 0.75] : i.kind === 'slip' ? [1.7, 0.65] : [1, 1]; // their housings (gauges.js)
        for (let k = 0; k < 12; k++) {
          const t = (k / 12) * 2 * Math.PI;
          const up = -i.y * ph + i.r * ph * h * Math.sin(t);
          const to = new Vector3(panel.x - up * -Math.sin(panel.tilt), panel.topY + up * Math.cos(panel.tilt), (i.x - 0.5) * pw + i.r * ph * w * Math.cos(t)).sub(eye);
          const ray = new Raycaster(eye, to.clone().normalize(), 0, to.length() - 0.04);
          expect(ray.intersectObjects(solid, false), i.kind).toHaveLength(0);
        }
      }
    });

    it("include a compass the size of the SPAD's, clear of the two large dials", () => {
      const get = (kind) => instruments.find((i) => i.kind === kind);
      const compass = get('compass');
      const spad = PANELS.spad13;
      expect(compass.r * ph).toBeCloseTo(spad.instruments.find((i) => i.kind === 'compass').r * spad.size[1], 6);
      for (const kind of ['altimeter', 'airspeed']) {
        const d = get(kind);
        const dx = Math.abs(d.x - compass.x) * pw - compass.r * ph * 1.3;
        const dy = (d.y - compass.y - compass.r * 0.75) * ph;
        expect(Math.hypot(dx, Math.max(0, dy)), kind).toBeGreaterThan(d.r * ph * 1.12);
      }
    });
  });
}

describe('the Albatros nose', () => {
  it('has only matching pairs of struts above it: no pipe standing up on one side', () => {
    const count = { 1: 0, [-1]: 0 };
    createAircraftMesh(albatros).group.traverse((o) => {
      const { ends } = o.userData;
      if (ends && Math.max(...ends.map((e) => e[1])) > albatros.visual.fuselageDepth / 2) count[Math.sign(ends[0][2])]++;
    });
    expect(count[1]).toBeGreaterThan(0);
    expect(count[1]).toBe(count[-1]);
  });
});

describe("the Fokker E.IV has the Albatros's cockpit", () => {
  const [m, n] = [COCKPITS.e4, COCKPITS.albatros];

  it("sits where the Albatros's does, seen from the eye, with the same panel", () => {
    const dx = albatros.cockpit.eyeBehind - e4.cockpit.eyeBehind;
    const dy = e4.cockpit.eyeAbove - albatros.cockpit.eyeAbove;
    expect(PANELS.e4).toBe(PANELS.albatros);
    expect(e4.instruments).toEqual(albatros.instruments);
    for (const k of ['back', 'front']) expect(m.opening[k] - n.opening[k]).toBeCloseTo(dx, 6);
    expect(m.opening.frontArch - n.opening.frontArch).toBeCloseTo(dy, 6);
    expect(m.panel.x - n.panel.x).toBeCloseTo(dx, 6);
    expect(m.panel.topY - n.panel.topY).toBeCloseTo(dy, 6);
    expect(m.stick.x - n.stick.x).toBeCloseTo(dx, 6);
    expect(m.throttle.y - n.throttle.y).toBeCloseTo(dy, 6);
  });

  it('has a deck that swells up to the rim, clear below the guns (two or three), and fades into the nose', () => {
    const { stations } = createAircraftMesh(e4);
    const at = (x, z = 0) => deckHeight(stations, x, z, m.decking.hump);
    expect(Math.abs(at(m.panel.x) - archHeight(stations, m.opening, 0))).toBeLessThan(m.opening.rimRadius);
    let last = at(m.panel.x);
    for (let x = m.panel.x; x < 1; x += 0.02) {
      expect(Math.abs(at(x) - last)).toBeLessThan(0.01); // no step
      expect(at(x)).toBeLessThan(e4.cockpit.eyeAbove - 0.1);
      last = at(x);
    }
    expect(at(0.5)).toBeCloseTo(fuselageTop(stations, 0.5, 0) + 0.004, 6);
    for (const ac of [e4, withLoadout(e4, 'immelmann')]) for (const g of gunMounts(ac)) expect(at(m.breechX, g.z)).toBeLessThan(g.y - 0.05);
  });

  it('has wing panels that start outside the cockpit, their inner ends (outside view) buried in the fuselage', () => {
    const { model } = build(e4);
    const wings = [];
    const roots = [];
    const body = [];
    model.group.traverse((o) => {
      if (o.isMesh) (o.userData.part === 'wing' ? wings : o.userData.part === 'wingRoot' ? roots : body).push(o);
    });
    expect(wings).toHaveLength(1);
    expect(roots).toHaveLength(1);
    expect(model.hideInCockpit).toContain(roots[0]);
    const points = (o) => {
      const pos = o.geometry.attributes.position;
      return Array.from({ length: pos.count }, (_, k) => new Vector3().fromBufferAttribute(pos, k));
    };
    const inner = (o) => Math.min(...points(o).map((p) => Math.abs(p.z)));
    expect(inner(wings[0])).toBeGreaterThan(m.opening.halfWidth);
    expect(new Box3().setFromObject(roots[0]).max.z).toBeGreaterThan(inner(wings[0])); // no gap between them
    const [plan] = wingPlan(e4);
    const root = inner(roots[0]);
    for (const s of [-1, 1]) {
      const under = points(roots[0]).filter((p) => Math.abs(p.z - s * root) < 1e-4 && p.y < plan.y - 0.01);
      expect(under.length).toBeGreaterThan(0);
      for (const p of under) {
        const top = new Raycaster(new Vector3(p.x, 2, p.z), new Vector3(0, -1, 0)).intersectObjects(body, false).filter((h) => h.point.y < plan.y + 0.05)[0];
        expect(top.point.y).toBeGreaterThan(p.y); // the fuselage skin is above it
      }
    }
  });
});
