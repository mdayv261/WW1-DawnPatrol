import { describe, it, expect } from 'vitest';
import { DirectionalLight, Vector3 } from 'three';
import { updateCockpitShadows } from '../src/render/cockpitShadows.js';

// The shadow map must exist before anything is drawn with a shadow-casting sun, in every view.

function setup() {
  const renderer = { shadowMap: { autoUpdate: false, needsUpdate: false } };
  const sun = new DirectionalLight();
  const update = (size, inCockpit) => updateCockpitShadows({ renderer, sun, size, inCockpit, position: new Vector3(10, 20, 30), sunDirection: [0, 2, 0] });
  // What three.js does when it draws a frame.
  const draw = () => {
    const { shadowMap } = renderer;
    if (sun.castShadow && (shadowMap.autoUpdate || shadowMap.needsUpdate)) sun.shadow.map ??= { dispose() {} };
    shadowMap.needsUpdate = false;
  };
  return { renderer, sun, update, draw };
}

describe('cockpit shadows', () => {
  it('draws the shadow map once when the flight starts in an outside view, then leaves it alone', () => {
    const { renderer, sun, update, draw } = setup();
    update(1024, false);
    expect(renderer.shadowMap.needsUpdate).toBe(true);
    draw();
    expect(sun.shadow.map).toBeTruthy();
    update(1024, false);
    expect(renderer.shadowMap).toEqual({ autoUpdate: false, needsUpdate: false });
  });

  it('draws it again when the quality changes in an outside view', () => {
    const { renderer, sun, update, draw } = setup();
    update(1024, false);
    draw();
    update(2048, false);
    expect(sun.shadow.mapSize.x).toBe(2048);
    expect(sun.shadow.map).toBeNull();
    expect(renderer.shadowMap.needsUpdate).toBe(true);
  });

  it('redraws every frame in the cockpit, with the sun on its own side of the aircraft', () => {
    const { renderer, sun, update } = setup();
    update(1024, true);
    expect(renderer.shadowMap.autoUpdate).toBe(true);
    expect(sun.target.position.toArray()).toEqual([10, 20, 30]);
    expect(sun.position.toArray()).toEqual([10, 26, 30]);
  });

  it('has no shadows at all on Low quality', () => {
    const { renderer, sun, update } = setup();
    update(1024, true);
    update(0, true);
    expect(sun.castShadow).toBe(false);
    expect(renderer.shadowMap.autoUpdate).toBe(false);
  });
});
