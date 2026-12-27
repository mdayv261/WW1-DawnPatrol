// The upper wing as the cockpit view draws it on a type with slots over the guns (the Camel):
// narrower and thinner than the true wing, with two openings that show the sky.

import { Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clipPolygon, cockpitOnly, loft, wing, wingSection } from './parts.js';

// plan: the wing as drawn (its narrowed chord, flat in the middle), { x, y, span, chord, dihedral }.
// slots: { length, width, z }: two openings right through it, one each side, centred z out and centred
// front to back. edge: the colour of the slots' inside faces. colors as for wing().
export function slottedWing(plan, thickness, slots, { cuts, tip, colors, edge, material }) {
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
  const front = clipPolygon(section, plan.x + slots.length / 2, true);
  const rear = clipPolygon(section, plan.x - slots.length / 2, false);
  const parts = [
    wing({ ...plan, thickness, tip, colors, material, cuts, rootGap: outer }).geometry, // outboard of the slots
    piece(section, -inner, inner), // the rib between them
    ...[-1, 1].flatMap((s) => [front, rear].map((bar) => piece(bar, s * inner, s * outer))),
  ];
  const mesh = cockpitOnly(new Mesh(mergeGeometries(parts), material));
  mesh.userData.part = 'cockpitWing';
  return mesh;
}
