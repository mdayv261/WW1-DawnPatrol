import { Vector3 } from 'three';

// Sun shadows in the cockpit view (Medium and High quality): the sun's shadow camera is a small
// box round the cockpit, moved with the aircraft (a directional light's position only sets its direction).
// Outside the cockpit the shadow map is not redrawn, to save time. It must still have been drawn once:
// with a sun that casts shadows but no map, the browser refuses to draw the ground and the aircraft
// at all, leaving only the sky.

const SUN_DISTANCE = 6; // m from the aircraft to the shadow camera

const _dir = new Vector3();

// size: the shadow map's width in pixels (0 = no shadows).
export function updateCockpitShadows({ renderer, sun, size, inCockpit, position, sunDirection }) {
  if ((sun.castShadow ? sun.shadow.mapSize.x : 0) !== size) { // the quality changed: a new shadow map, or none
    sun.castShadow = size > 0;
    if (size > 0) sun.shadow.mapSize.set(size, size);
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
  }
  const missing = size > 0 && !sun.shadow.map;
  renderer.shadowMap.autoUpdate = inCockpit && size > 0;
  if (missing) renderer.shadowMap.needsUpdate = true; // draw it once, whatever the view
  if (!renderer.shadowMap.autoUpdate && !missing) return;
  _dir.set(...sunDirection).normalize();
  sun.target.position.copy(position);
  sun.position.copy(position).addScaledVector(_dir, SUN_DISTANCE);
}
