import { describe, it, expect } from 'vitest';
import { Box3, Raycaster, Vector3 } from 'three';
import { ALL_AIRCRAFT } from '../src/aircraft/index.js';
import { COCKPITS } from '../src/aircraft/cockpits.js';
import { PANELS } from '../src/aircraft/panels.js';
import { createAircraftMesh } from '../src/render/aircraftMesh.js';
import { createCockpit, eyePosition } from '../src/render/cockpit.js';
import { cockpitMaterials } from '../src/render/cockpit/materials.js';
import { rudderBar } from '../src/render/cockpit/rudderBar.js';
import { fuselageAt } from '../src/render/models/parts.js';
import { createInstrumentPanel } from '../src/ui/instrumentPanel.js';

// Every aircraft's instrument board stops below its lowest dial; under it the pilot sees the rudder bar (D88, D89).

// The part a mesh belongs to: its own tag, or that of the group it moves with.
const partOf = (o) => (o ? o.userData.part ?? partOf(o.parent) : '');

describe.each(ALL_AIRCRAFT.map((ac) => [ac.id, ac]))('rudder bar: %s', (id, ac) => {
  const c = COCKPITS[id];
  const built = createAircraftMesh(ac);
  const cockpit = createCockpit(ac, createInstrumentPanel(ac), built);
  const eye = eyePosition(ac);
  const [, high] = PANELS[id].size;
  const lowestDial = c.panel.topY - Math.max(...PANELS[id].instruments.map((i) => (i.y + i.r) * high));

  it('the board is cut off below its lowest dial, with a little to spare', () => {
    const b = c.panel.bottomY;
    expect(lowestDial - b).toBeGreaterThan(0.015);
    expect(lowestDial - b).toBeLessThan(0.05);
  });

  it('the pilot can see both pedals under the board', () => {
    const board = new Vector3(c.panel.x, c.panel.bottomY, 0);
    const slope = (board.y - eye.y) / (board.x - eye.x); // the line of sight that just passes under the board
    const pedals = [];
    cockpit.group.updateMatrixWorld(true);
    cockpit.group.traverse((o) => { if (o.name === 'pedal') pedals.push(o); });
    expect(pedals).toHaveLength(2);
    for (const p of pedals) {
      const b = new Box3().setFromObject(p);
      expect(b.max.y).toBeLessThan(eye.y + slope * (b.max.x - eye.x)); // in view, from top to bottom
      expect(b.min.y).toBeGreaterThan(c.floorY);
      expect(Math.max(-b.min.z, b.max.z)).toBeLessThan(c.opening.halfWidth);
    }
  });

  it('right rudder pushes the right end of the tube forward, and the cables stay on its ends', () => {
    const bar = c.rudderBar;
    const unit = rudderBar(bar, c.floorY, cockpitMaterials(c.style));
    for (const pedal of [-1, 0, 1]) {
      unit.turn(pedal);
      unit.group.updateMatrixWorld(true);
      const end = unit.bar.localToWorld(new Vector3(0, 0, bar.halfWidth));
      expect(Math.sign(Math.round((end.x - bar.x) * 1e6))).toBe(pedal);
      const right = unit.cables.find((k) => k.userData.side === 1);
      expect(right.localToWorld(new Vector3(-0.5, 0, 0)).distanceTo(end)).toBeLessThan(1e-6);
      expect(right.localToWorld(new Vector3(0.5, 0, 0)).x).toBeLessThan(eye.x); // running back past the pilot
    }
  });

  it('outside, the cables stay on the horns as the rudder swings, clear of the tailplane', () => {
    const { rudderCables, controls } = built;
    const rudder = controls.rudder;
    for (const angle of [-0.4, 0, 0.4]) {
      rudder.rotation.y = angle;
      rudderCables.update(angle);
      built.group.updateMatrixWorld(true);
      for (const cable of rudderCables.cables) {
        const horn = rudder.localToWorld(new Vector3(0, c.rudderHorns.y, cable.userData.side * c.rudderHorns.halfWidth));
        expect(cable.localToWorld(new Vector3(-0.5, 0, 0)).distanceTo(horn)).toBeLessThan(1e-6);
        const front = cable.localToWorld(new Vector3(0.5, 0, 0));
        const hull = fuselageAt(built.stations, front.x);
        expect(Math.abs(front.z)).toBeLessThan(hull.w / 2 + 0.01); // into the fuselage's side
      }
    }
  });

  it('outside, no cable passes through the tailplane or elevators, at full stick and rudder', () => {
    const { rudderCables, controls } = built;
    const tail = [];
    built.group.traverse((o) => { if (o.isMesh && ['tail', 'elevator'].includes(partOf(o))) tail.push(o); });
    expect(tail.length).toBeGreaterThan(1);
    for (const pull of [-0.44, 0, 0.44]) for (const angle of [-0.44, 0, 0.44]) {
      for (const e of controls.elevators) e.rotation.z = pull;
      controls.rudder.rotation.y = angle;
      rudderCables.update(angle);
      built.group.updateMatrixWorld(true);
      for (const cable of rudderCables.cables) {
        const from = cable.localToWorld(new Vector3(-0.5, 0, 0));
        const run = cable.localToWorld(new Vector3(0.5, 0, 0)).sub(from);
        const ray = new Raycaster(from, run.clone().normalize(), 0, run.length());
        expect(ray.intersectObjects(tail, false)).toEqual([]);
      }
    }
  });

  it('follows the rudder control in flight', () => {
    const cable = [];
    cockpit.group.traverse((o) => { if (o.name === 'rudderCable' && o.userData.side === 1) cable.push(o); });
    const length = (yaw) => { cockpit.animate({ pull: 0, roll: 0, yaw, throttle: 1 }, null); return cable[0].scale.x; };
    expect(length(1)).toBeGreaterThan(length(0)); // the right cable is pulled forward by right rudder
    expect(length(-1)).toBeLessThan(length(0));
  });
});
