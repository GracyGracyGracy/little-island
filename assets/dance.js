import * as T from "three";

// Bend the front legs on the continuous coat, fading the rotation at each shoulder.
function liftPaw(geometry, side) {
  const points = geometry.attributes.position;
  const offset = new T.BufferAttribute(new Float32Array(points.count * 3), 3);
  const shoulder = new T.Vector3(0.18 * side, 0.43, 0.23);
  const axis = new T.Vector3(-1, 0, 0.42 * side).normalize();
  const point = new T.Vector3();
  for (let i = 0; i < points.count; i++) {
    point.fromBufferAttribute(points, i);
    const weight =
      T.MathUtils.smoothstep(side * point.x, 0.025, 0.1) *
      T.MathUtils.smoothstep(point.z, 0.085, 0.21) *
      (1 - T.MathUtils.smoothstep(point.y, 0.26, 0.48));
    if (!weight) continue;
    point
      .sub(shoulder)
      .applyAxisAngle(axis, weight * 1.08)
      .add(shoulder);
    offset.setXYZ(
      i,
      point.x - points.getX(i),
      point.y - points.getY(i),
      point.z - points.getZ(i),
    );
  }
  return offset;
}

export function puppyDance(root) {
  const dog = root.children[0];
  const coat = root.getObjectByName("Golden coat");
  const head = root.getObjectByName("Puppy head");
  const tail = root.getObjectByName("Wagging tail");
  const ears = ["Left drop ear", "Right drop ear"].map((name) =>
    head.getObjectByName(name),
  );
  const geometry = coat.geometry;
  geometry.morphTargetsRelative = true;
  geometry.morphAttributes.position = [
    liftPaw(geometry, -1),
    liftPaw(geometry, 1),
  ];
  coat.updateMorphTargets();
  let intensity = 0;
  let started = 0;
  let prior = 0;
  let dancing = false;
  let lastSpin = 0;
  return (now, active, reduceMotion) => {
    const dt = Math.min(0.1, (now - prior) / 1000);
    prior = now;
    if (active && !dancing && intensity === 0) started = now;
    dancing = active;
    intensity = reduceMotion
      ? 0
      : T.MathUtils.damp(intensity, active ? 1 : 0, 14, dt);
    if (!active && intensity < 0.002) intensity = 0;
    const beat = ((now - started) / 350) % 8;
    const sway = Math.sin(beat * Math.PI);
    const bounce = beat % 1;
    // A double-length airborne pirouette follows four alternating paw taps.
    const spinning = beat >= 4 && beat < 6;
    const phase = spinning ? (beat - 4) / 2 : bounce;
    const height = 4 * phase * (1 - phase) * (spinning ? 0.46 : 0.135);
    const spin = spinning
      ? T.MathUtils.smootherstep(phase, 0, 1) * 2 * Math.PI
      : 0;
    if (active) lastSpin = Math.atan2(Math.sin(spin), Math.cos(spin));
    const lean = 0.255 * intensity * sway;
    dog.position.set(
      0.2 * sway * intensity,
      height * intensity + 0.34 * Math.abs(lean),
      0,
    );
    dog.rotation.set(
      -0.12 * intensity * Math.sin(2 * Math.PI * beat),
      intensity * (lastSpin + 0.42 * sway),
      lean,
      "YXZ",
    );
    const paws = coat.morphTargetInfluences;
    paws[0] = intensity * (spinning ? 1 : Math.max(0, sway));
    paws[1] = intensity * (spinning ? 1 : Math.max(0, -sway));
    head.rotation.x = -0.19 + intensity * 0.18 * Math.sin(beat * Math.PI * 2);
    head.rotation.z =
      -lean * 1.95 + (reduceMotion ? 0 : Math.sin(now * 0.002) * 0.052);
    head.rotation.y = intensity * 0.26 * Math.cos(beat * Math.PI);
    tail.rotation.y = reduceMotion
      ? 0
      : Math.sin(now * 0.006) * 0.92 * (1 - intensity) +
        Math.sin(now * 0.021) * intensity * 1.18;
    const flap = intensity * (0.19 + 0.16 * Math.sin(beat * Math.PI * 2 - 0.8));
    ears[0].rotation.z = -flap;
    ears[1].rotation.z = flap;
  };
}
