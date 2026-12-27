// Low-poly aircraft models built in code from each aircraft's data. No
// external assets. One builder per type lives in src/render/models/. Every
// model is in body axes (+X nose, +Y up, +Z right wing) with the origin at the
// centre of gravity, so it takes the physics orientation directly.

import { createCamel } from './models/camelModel.js';
import { createSpad } from './models/spadModel.js';
import { createDr1 } from './models/dr1Model.js';
import { createAlbatros } from './models/albatrosModel.js';
import { createPlaceholder } from './models/placeholderModel.js';
import { createE4 } from './models/fokkerE4Model.js';
import { createN11 } from './models/nieuport11Model.js';

const BUILDERS = { camel: createCamel, spad13: createSpad, dr1: createDr1, albatros: createAlbatros, e4: createE4, n11: createN11 };

// Returns { group, prop, hideInCockpit, showInCockpit }: prop is the spinning propeller group;
// hideInCockpit lists the parts to hide in the cockpit view, showInCockpit those shown only there.
export function createAircraftMesh(ac) {
  const build = BUILDERS[ac.id] ?? createPlaceholder; // a plain stand-in for any aircraft without its own model
  const model = build(ac);
  const hideInCockpit = [];
  const showInCockpit = [];
  model.group.traverse((o) => {
    if (o.userData?.cockpitHide) hideInCockpit.push(o);
    if (o.userData?.cockpitOnly) showInCockpit.push(o);
  });
  return { ...model, hideInCockpit, showInCockpit, controls: model.controls };
}

// In the cockpit view, draw the upper wing narrower front to back where the cockpit says so (COCKPITS:
// upperWingChord, upperWingRear, upperWingThickness); full size otherwise. Only the drawing changes; the flight model and
// hit boxes do not.
export function narrowUpperWing(model, inCockpit) {
  const w = model.upperWing;
  if (!w) return;
  const { scale, shift, scaleY, shiftY } = inCockpit ? w.userData.cockpitWing : { scale: 1, shift: 0, scaleY: 1, shiftY: 0 };
  w.scale.set(scale, scaleY, 1);
  w.position.set(shift, shiftY, 0);
}

// The Lewis gun's drum (the Nieuport 11) is off the gun while it is being changed.
// gunBank: that aircraft's GunBank (or none).
export function showDrum(model, gunBank) {
  if (!model.drum) return;
  model.drum.visible = !gunBank?.guns.some((g) => g.state === 'changing');
}

// Move the model's control surfaces to the positions the physics has them at.
// defl: { pull, roll, yaw } in radians (physics/controls.js deflections()):
// pull = elevator trailing edge up; roll = right aileron trailing edge up
// (the left one goes down); yaw = rudder trailing edge to the right.
export function setControlSurfaces(model, defl) {
  const c = model.controls;
  if (!c) return;
  for (const a of c.ailerons) a.rotation.z = -a.userData.side * defl.roll;
  for (const e of c.elevators) e.rotation.z = -defl.pull;
  if (c.rudder) c.rudder.rotation.y = defl.yaw;
  model.rudderCables?.update(defl.yaw);
}
