// Where things go on an aircraft model, worked out from the aircraft's data:
// documented dimensions and the physics undercarriage positions, so a parked
// aircraft touches the grass where the ground physics says it does.

import { Group } from 'three';
import { gearGeometry } from '../../physics/ground.js';
import { noseX } from '../../aircraft/shape.js';
import { common } from '../../aircraft/common.js';
import { strut, hinged, nose, cockpitOnly, planform, profile } from './parts.js';
import { COCKPITS, cockpitId } from '../../aircraft/cockpits.js';

// Where the fuselage is split round the cockpit (see fuselageSplit): from the back of the opening
// to just ahead of the instrument board, so the cut end of the fuselage ahead is behind the board.
export const cockpitSpan = (ac) => [COCKPITS[cockpitId(ac)].opening.back, COCKPITS[cockpitId(ac)].panel.x + 0.03];

export function anchors(ac) {
  const L = ac.geometry.length;
  const g = gearGeometry(ac, common);
  return {
    L,
    noseX: noseX(ac), // front of the cowling
    propX: noseX(ac) + 0.05, // propeller plane, the physics crash point
    tailEnd: -0.65 * L, // rear of the fuselage
    contactY: g.contactY,
    mainX: g.mainX,
    tailX: g.tailX,
    tailY: g.tailY,
    wheelR: ac.gear.wheelRadius,
    track: ac.gear.track,
    // The top of the upper wing is the documented overall height above the ground; a monoplane's
    // wing, below the top of its pylon or rudder, is at visual.wingHeight instead.
    upperY: g.contactY + (ac.visual.wingHeight ?? ac.geometry.height - 0.1),
  };
}

// Mid-chord position, height at the root, span and chord of each wing, top
// wing first, from the wing stack (spans and gaps) and the visual proportions.
export function wingPlan(ac) {
  const v = ac.visual;
  const a = anchors(ac);
  const n = ac.wingStack.length;
  const topX = 0.12 + (v.stagger * (n - 1)) / 2;
  return ac.wingStack.map((w, i) => {
    const dihedral = i === n - 1 ? v.lowerDihedral ?? 0 : 0;
    const gap = ac.wingStack[0].height - w.height; // mean gap below the top wing
    return {
      span: w.span,
      chord: i === n - 1 && v.lowerChord ? v.lowerChord : v.chord,
      dihedral,
      x: topX - i * v.stagger,
      y: a.upperY - gap - (w.span / 4) * Math.tan(dihedral),
    };
  });
}

// Height of a wing's centre line at spanwise position z.
export const wingY = (w, z) => w.y + Math.abs(z) * Math.tan(w.dihedral);

// Hinged control surfaces (ailerons or elevators), one each side, fitted into
// the cut-out of a wing (see wing()'s `cuts`). plan: { x, y, span, chord, dihedral };
// cut: { from, to, depth }. The new group objects are added to `group` and to `list`.
export function addSurfaces(group, list, plan, cut, thickness, colors, material, part) {
  const half = plan.span / 2;
  const zMid = ((cut.from + cut.to) / 2) * half;
  for (const side of [-1, 1]) {
    const pivot = hinged({
      span: (cut.to - cut.from) * half,
      chord: plan.chord * cut.depth,
      thickness: thickness * 0.85,
      hingeX: plan.x - plan.chord / 2 + plan.chord * cut.depth, // the surface is the rear `depth` of the chord
      y: wingY(plan, zMid),
      z: side * zMid,
      colors, material, part, side,
    });
    group.add(pivot);
    list.push(pivot);
  }
}

// A flat tailplane and its two elevators, drawn to their true outline (visual.tailplane).
export function addTailplane(group, list, t, material) {
  const [hingeX, hingeY] = t.hinge;
  const mirrored = [...t.fixed].reverse().filter(([z]) => z > 0).map(([z, x]) => [-z, x]);
  const fixed = planform([...t.fixed, ...mirrored], t.thickness, material);
  fixed.position.set(hingeX, hingeY, 0);
  fixed.rotation.z = t.incidence;
  fixed.userData.part = 'tail';
  group.add(fixed);
  // The elevators stop `gap` short of the fixed part: behind its hinge edge, and outboard of its tip.
  const tip = Math.max(...t.fixed.map(([z]) => z));
  const clear = ([z, x]) => [z === tip ? z + t.gap : z, x === 0 ? -t.gap : x];
  for (const side of [-1, 1]) {
    const pivot = new Group();
    pivot.position.set(hingeX, hingeY, 0);
    pivot.userData = { part: 'elevator', side };
    const surface = planform(t.elevator.map(clear).map(([z, x]) => [side * z, x]), t.thickness, material);
    surface.rotation.z = t.incidence; // in line with the fixed part when the stick is central
    pivot.add(surface);
    group.add(pivot);
    list.push(pivot);
  }
}

// A rudder with no fixed fin, drawn to its true outline (visual.rudder) and turning about its
// hinge, so any balance area ahead of the hinge swings the opposite way.
export function addRudder(group, r, material) {
  const rudder = new Group();
  rudder.position.set(r.hingeX, 0, 0);
  rudder.userData.part = 'rudder';
  rudder.add(profile(r.outline, r.thickness, material));
  group.add(rudder);
  return rudder;
}

// A pair of interplane struts (front and rear) between two wings at spanwise
// position z (both sides). Returns meshes.
export function strutBay(upper, lower, z, material, { spread = 0.25, chordwise = 0.1, thin = 0.05 } = {}) {
  const out = [];
  for (const s of [-1, 1]) {
    for (const f of [spread, -spread]) {
      const m = strut(
        [lower.x + lower.chord * f, wingY(lower, z) + 0.03, s * z],
        [upper.x + upper.chord * f, wingY(upper, z) - 0.03, s * z],
        chordwise, thin, material,
      );
      m.userData.part = 'interplane';
      m.userData.z = z;
      out.push(m);
    }
  }
  return out;
}

// Where the cockpit view draws the upper wing (COCKPITS: upperWingChord, upperWingRear and
// upperWingThickness): a point at (x, y) on the true wing is drawn at (x * scale + shift, y * scaleY + shiftY).
export function cockpitWing(upper, cockpit) {
  const scale = cockpit.upperWingChord ?? 1;
  const scaleY = cockpit.upperWingThickness ?? 1;
  const trailing = upper.x - upper.chord / 2;
  return { scale, shift: trailing * (1 - scale) + upper.chord * (cockpit.upperWingRear ?? 0), scaleY, shiftY: upper.y * (1 - scaleY) };
}

// For an aircraft whose upper wing the cockpit view draws narrower, each strut up to that wing gets a
// twin shown only in the cockpit view, whose top end moves with the narrowed wing and goes up into it
// (to its centre line); the original is hidden there. struts: meshes made by strut(); drawn: from
// cockpitWing(); returns the twins (add them to the model).
export function cockpitStrutTwins(struts, upper, { scale, shift }, material) {
  return struts.map((m) => {
    nose(m);
    const [a, b] = m.userData.ends;
    const [low, high] = a[1] < b[1] ? [a, b] : [b, a];
    const top = [high[0] * scale + shift, wingY(upper, high[2]), high[2]];
    const p = m.geometry.parameters;
    const twin = cockpitOnly(strut(low, top, p.height, p.depth, material));
    twin.userData.part = 'cockpitStrut';
    return twin;
  });
}

// A single strut each side at x (between the wings' mid-chords by default).
export function singleStrut(upper, lower, z, material, { chordwise = 0.12, thin = 0.05 } = {}) {
  return [-1, 1].map((s) => strut(
    [lower.x, wingY(lower, z) + 0.03, s * z],
    [upper.x, wingY(upper, z) - 0.03, s * z],
    chordwise, thin, material,
  ));
}

// The tailskid from its side outline (visual.tailskid), its lowest point where the physics has it
// touch the ground. `brace` is a thin post from the skid up to the end of the fuselage.
export function tailskid(ac, a, material) {
  const { outline, thickness, brace } = ac.visual.tailskid;
  const skid = profile(outline, thickness, material);
  if (brace) skid.add(strut([...brace[0], 0], [...brace[1], 0], 0.03, 0.03, material));
  skid.position.set(a.tailX, a.tailY, 0);
  skid.userData.part = 'skid';
  return skid;
}
