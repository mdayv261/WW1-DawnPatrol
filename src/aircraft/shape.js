// Where the ends of an aircraft are, worked out from its data. Shared by the 3D model, the
// ground and crash points and the bullet hit boxes, so the picture and the physics agree.
// Body axes: +X nose, +Y up, +Z right wing, origin at the centre of gravity (m).

// Front of the cowling: the aircraft's own figure where it has one, else a share of its length.
export const noseX = (ac) => ac.visual.noseX ?? 0.36 * ac.geometry.length;

// Rear end of the fuselage: at the rudder hinge where the rudder's outline is given.
export const fuselageEndX = (ac) => (ac.visual.rudder ? ac.visual.rudder.hingeX : -0.65 * ac.geometry.length);

// Area and centroid (first coordinate, second coordinate) of a closed outline of [a, b] points.
function outlineArea(points) {
  let area = 0;
  let ca = 0;
  let cb = 0;
  points.forEach(([a0, b0], i) => {
    const [a1, b1] = points[(i + 1) % points.length];
    const cross = a0 * b1 - a1 * b0;
    area += cross / 2;
    ca += ((a0 + a1) * cross) / 6;
    cb += ((b0 + b1) * cross) / 6;
  });
  return { area: Math.abs(area), a: ca / area, b: cb / area };
}

// A tailplane given by its outline: total span and area (m, m^2, both sides, elevators included),
// and the x of the middle of that area.
export function tailplaneExtent(tailplane) {
  const pieces = [tailplane.fixed, tailplane.elevator].map(outlineArea);
  const half = pieces[0].area + pieces[1].area;
  const ahead = (pieces[0].area * pieces[0].b + pieces[1].area * pieces[1].b) / half;
  const tip = tailplane.elevator.reduce((best, p) => (p[0] > best[0] ? p : best));
  return { span: 2 * tip[0], area: 2 * half, x: tailplane.hinge[0] + ahead, tipX: tailplane.hinge[0] + tip[1], y: tailplane.hinge[1] };
}

// A rudder given by its outline: its limits in body axes (m).
export function rudderExtent(rudder) {
  const xs = rudder.outline.map((p) => p[0]);
  const ys = rudder.outline.map((p) => p[1]);
  const top = rudder.outline.reduce((best, p) => (p[1] > best[1] ? p : best));
  const rear = rudder.outline.reduce((best, p) => (p[0] < best[0] ? p : best));
  return {
    front: rudder.hingeX + Math.max(...xs), back: rudder.hingeX + Math.min(...xs), bottom: Math.min(...ys), top: Math.max(...ys),
    topX: rudder.hingeX + top[0], rearY: rear[1],
  };
}
