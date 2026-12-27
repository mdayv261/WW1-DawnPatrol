// An upper wing with two openings over the guns that show the sky (the Camel's).

import { Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clipPolygon, loft, wing, wingSection } from './parts.js';

// plan: the wing as drawn (flat in the middle), { x, y, span, chord, dihedral }.
// slots: { length, width, z }: two openings right through it, one each side, centred z out,
// with their middle at slotX. edge: the colour of the slots' inside faces. colors as for wing().
export function slottedWing(plan, thickness, slots, { slotX, cuts, tip, colors, edge, material }) {
  const inner = slots.z - slots.width / 2;
  const outer = slots.z + slots.width / 2;
  const section = wingSection(plan.x, plan.y, plan.chord, thickness);
  // A length of wing between two spanwise positions, from part of the section. Each face takes the
  // colour of the upper surface, the underside or (where the slot cuts it) the edge.
  const piece = (outline, z0, z1) => {
    const kind = outline.map(([x, y], j) => {
      const [nx, ny] = outline[(j + 1) % outline.length];
      return Math.abs(x - nx) < 1e-9 ? 'edge' : (y + ny) / 2 > plan.y ? 'top' : 'under';
    });
    const faces = kind.map((k) => (k === 'edge' ? edge : k === 'top' ? colors[0] : colors[colors.length - 1]));
    const ring = (z) => outline.map(([x, y]) => [x, y, z]);
    return loft([ring(z0), ring(z1)], { colors: faces, faceColors: true });
  };
  const front = clipPolygon(section, slotX + slots.length / 2, true);
  const rear = clipPolygon(section, slotX - slots.length / 2, false);
  const parts = [
    wing({ ...plan, thickness, tip, colors, material, cuts, rootGap: outer }).geometry, // outboard of the slots
    piece(section, -inner, inner), // the rib between them
    ...[front, rear].flatMap((bar) => [piece(bar, -outer, -inner), piece(bar, inner, outer)]), // left to right, as every loft here
  ];
  const mesh = new Mesh(mergeGeometries(parts), material);
  mesh.userData = { part: 'wing', span: plan.span, chord: plan.chord }; // as wing()'s
  return mesh;
}

// A narrow binding strip round each slot, a little proud of the fabric, so that the slots can be made
// out from a distance (behind them there is mostly fuselage of the wing's own colour).
export function slotTrim(plan, thickness, slots, slotX, material) {
  const PROUD = 0.008; // added to the wing's thickness
  const WIDE = 0.025;
  const section = wingSection(plan.x, plan.y, plan.chord, thickness + PROUD);
  const inner = slots.z - slots.width / 2;
  const outer = slots.z + slots.width / 2;
  const [rear, front] = [slotX - slots.length / 2, slotX + slots.length / 2];
  const strip = (x0, x1, z0, z1) => {
    const outline = clipPolygon(clipPolygon(section, x0, true), x1, false);
    const ring = (z) => outline.map(([x, y]) => [x, y, z]);
    return loft([ring(z0), ring(z1)]);
  };
  const parts = [-1, 1].flatMap((s) => {
    const [z0, z1] = s < 0 ? [-outer, -inner] : [inner, outer];
    return [
      strip(rear - WIDE, rear, z0 - WIDE, z1 + WIDE), strip(front, front + WIDE, z0 - WIDE, z1 + WIDE),
      strip(rear, front, z0 - WIDE, z0), strip(rear, front, z1, z1 + WIDE),
    ];
  });
  const mesh = new Mesh(mergeGeometries(parts), material);
  mesh.userData.part = 'slotTrim';
  return mesh;
}
