import * as T from "three";
import { MarchingCubes } from "three/addons/objects/MarchingCubes.js";
import { mesh } from "./common.js";

// Combine the volumes in a distance field before extracting the fur surface.
// The last number controls how gently the new form blends into its neighbours.
function sculpt(parent, name, material, forms, centerY, span) {
  const resolution = 52;
  const field = new MarchingCubes(resolution, material, false, false, 24576);
  field.isolation = 0;
  field.field.fill(-2);
  const step = span / resolution;
  const half = span / 2;
  for (const [cx, cy, cz, rx, ry, rz, blend] of forms) {
    const radius = Math.min(rx, ry, rz);
    const reach = 1 + (blend + 2 * step) / radius;
    const start = (c, r) =>
      Math.max(0, Math.floor((c - r * reach + half) / step));
    const end = (c, r) =>
      Math.min(resolution - 1, Math.ceil((c + r * reach + half) / step));
    const xEnd = end(cx, rx),
      yEnd = end(cy - centerY, ry),
      zEnd = end(cz, rz);
    for (let z = start(cz, rz); z <= zEnd; z++) {
      const dz = (z * step - half - cz) / rz;
      for (let y = start(cy - centerY, ry); y <= yEnd; y++) {
        const dy = (y * step - half + centerY - cy) / ry;
        for (let x = start(cx, rx); x <= xEnd; x++) {
          const dx = (x * step - half - cx) / rx;
          const distance =
            radius * (1 - Math.sqrt(dx * dx + dy * dy + dz * dz));
          const index = x + resolution * (y + resolution * z);
          const previous = field.field[index];
          const overlap = Math.max(0, blend - Math.abs(distance - previous));
          field.field[index] =
            Math.max(previous, distance) + (overlap * overlap) / (4 * blend);
        }
      }
    }
  }
  field.update();
  const geometry = new T.BufferGeometry();
  const points = field.positionArray.slice(0, 3 * field.count);
  const normals = field.normalArray.slice(0, 3 * field.count);
  geometry.setAttribute("position", new T.BufferAttribute(points, 3));
  geometry.setAttribute("normal", new T.BufferAttribute(normals, 3));
  geometry.normalizeNormals();
  geometry.scale(half, half, half);
  geometry.translate(0, centerY, 0);
  field.geometry.dispose();
  const surface = mesh(geometry, material, parent);
  surface.name = name;
  return surface;
}

// Cross sections follow the fold of the ear from its root down to its rounded tip.
function foldedEar(head, fur, side) {
  const profile = [
    [0.217, 0.226, -0.048, 0.018, 0.031],
    [0.184, 0.3, -0.039, 0.078, 0.138],
    [0.131, 0.338, -0.03, 0.095, 0.177],
    [0.063, 0.368, -0.012, 0.089, 0.196],
    [-0.024, 0.388, 0.015, 0.083, 0.18],
    [-0.114, 0.386, 0.052, 0.073, 0.149],
    [-0.194, 0.365, 0.088, 0.058, 0.108],
    [-0.236, 0.342, 0.111, 0.038, 0.055],
    [-0.25, 0.327, 0.122, 0, 0],
  ];
  const shape = new T.SphereGeometry(1, 24, profile.length - 1);
  const vertices = shape.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const row = Math.floor(i / 25);
    const [y, x, z, rx, rz] = profile[row];
    const a = ((i % 25) * Math.PI) / 12;
    const fold =
      (row === 0 || row === profile.length - 1 ? 0 : 0.022) *
      Math.sin(a) *
      Math.sin(a);
    const width = row === 0 ? 0 : rx;
    vertices.setXYZ(
      i,
      side * (x - fold) - width * Math.cos(a),
      y,
      (row === 0 ? 0 : rz) * Math.sin(a) + z,
    );
  }
  shape.computeVertexNormals();
  const pivot = new T.Vector3(side*.28,.16,-.03);
  shape.translate(-pivot.x,-pivot.y,-pivot.z);
  const ear = mesh(shape, fur, head);
  ear.position.copy(pivot);
  ear.name = side < 0 ? "Left drop ear" : "Right drop ear";
}

export function retriever() {
  const dog = new T.Group();
  const fur = new T.MeshStandardMaterial({ color: 0xf0ba65, roughness: 0.94 });
  const dark = new T.MeshStandardMaterial({ color: 0x251810, roughness: 0.38 });
  const gleam = new T.MeshBasicMaterial({ color: 0xfff9e8 });
  const pink = new T.MeshStandardMaterial({ color: 0xd97073, roughness: 0.73 });
  function oval(parent, material, x, y, z, w, h, d) {
    const part = mesh(
      new T.SphereGeometry(1, 16, 12),
      material,
      parent,
      x,
      y,
      z,
    );
    part.scale.set(w, h, d);
    return part;
  }
  const body = [
    [0, 0.34, -0.175, 0.337, 0.32, 0.408, 0.09],
    [0, 0.486, 0.016, 0.304, 0.365, 0.373, 0.13],
    [0, 0.644, 0.132, 0.296, 0.317, 0.277, 0.108],
    [0, 0.795, 0.151, 0.257, 0.268, 0.24, 0.084],
    [0, 0.515, 0.3, 0.214, 0.238, 0.15, 0.085],
  ];
  for (const side of [-1, 1]) {
    body.push(
      [side * 0.251, 0.235, -0.176, 0.17, 0.233, 0.263, 0.067],
      [side * 0.314, 0.096, -0.025, 0.115, 0.094, 0.203, 0.049],
      [side * 0.18, 0.376, 0.236, 0.113, 0.29, 0.126, 0.062],
      [side * 0.177, 0.217, 0.287, 0.096, 0.193, 0.104, 0.058],
      [side * 0.18, 0.088, 0.358, 0.13, 0.089, 0.177, 0.049],
    );
    for (let toe = -1; toe <= 1; toe++) {
      body.push([
        side * 0.18 + toe * 0.07,
        0.065,
        0.484 - 0.012 * Math.abs(toe),
        0.055,
        0.057,
        0.073,
        0.018,
      ]);
    }
  }
  sculpt(dog, "Golden coat", fur, body, 0.5, 1.36);
  const head = new T.Group();
  head.name = "Puppy head";
  head.position.set(0, 0.988, 0.182);
  head.rotation.x = -0.19;
  dog.add(head);
  const face = [
    [0, 0.054, -0.009, 0.351, 0.304, 0.319, 0.085],
    [0, -0.047, 0.058, 0.327, 0.235, 0.279, 0.062],
    [0, -0.045, 0.276, 0.149, 0.158, 0.192, 0.078],
    [0, -0.103, 0.38, 0.166, 0.117, 0.135, 0.065],
    [0, -0.197, 0.304, 0.146, 0.078, 0.134, 0.035],
  ];
  for (const side of [-1, 1]) {
    face.push(
      [side * 0.159, 0.101, 0.212, 0.132, 0.085, 0.091, 0.048],
      [side * 0.087, -0.13, 0.377, 0.106, 0.089, 0.126, 0.029],
    );
  }
  sculpt(head, "Brow and muzzle", fur, face, 0, 1.16);
  for (const side of [-1, 1]) {
    foldedEar(head, fur, side);
    const eye = oval(
      head,
      dark,
      side * 0.158,
      0.046,
      0.292,
      0.045,
      0.045,
      0.032,
    );
    eye.rotation.y = side * 0.34;
    oval(head, gleam, side * 0.163 - 0.01, 0.061, 0.322, 0.011, 0.011, 0.008);
  }
  const nose = oval(head, dark, 0, -0.055, 0.502, 0.091, 0.061, 0.047);
  const positions = nose.geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    positions.setX(i, positions.getX(i) * (1 + 0.32 * positions.getY(i)));
  }
  nose.geometry.computeVertexNormals();
  oval(head, dark, 0, -0.203, 0.408, 0.128, 0.052, 0.056);
  oval(head, pink, 0, -0.245, 0.446, 0.066, 0.072, 0.027).rotation.x = -0.32;
  const tail = new T.Group();
  tail.name = "Wagging tail";
  tail.position.set(0, 0.239, -0.458);
  dog.add(tail);
  const plume = new T.CatmullRomCurve3([
    new T.Vector3(0, 0, 0),
    new T.Vector3(0.04, 0.012, -0.229),
    new T.Vector3(0.09, 0.105, -0.461),
    new T.Vector3(0.112, 0.226, -0.66),
    new T.Vector3(0.103, 0.359, -0.77),
  ]);
  const shape = new T.TubeGeometry(plume, 26, 1, 12, false);
  const vertices = shape.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const t = Math.floor(i / 13) / 26;
    const center = plume.getPointAt(t);
    const radius = (0.074 + 0.048 * Math.sin(t * Math.PI)) * Math.sqrt(1 - t ** 3);
    const point = new T.Vector3().fromBufferAttribute(vertices, i);
    point.sub(center).multiplyScalar(radius).add(center);
    vertices.setXYZ(i, point.x, point.y, point.z);
  }
  shape.computeVertexNormals();
  mesh(shape, fur, tail);
  // Keep the width adjustment local to the puppy when the scene scales its root.
  dog.scale.x = 0.9;
  const root = new T.Group();
  root.add(dog);
  return root;
}
