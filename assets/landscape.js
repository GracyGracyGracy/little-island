import * as T from "three";
import {
  mat,
  mesh,
  box,
  ball,
  cylinder,
  beam,
  seeded,
  palette as p,
} from "./common.js";
export function terrain() {
  const g = new T.Group(),
    rnd = seeded(22),
    n = 54,
    rock = [mat(0x8b6946), mat(0xa88558), mat(0x6d5742), mat(0xbe9b69)],
    grass = [mat(0x718d45), mat(0x809b54), mat(0x8fa45e), mat(0x65834c)]; // A closed shell. Each face shares its perimeter with the next band.
  const levels = [
    [1, 0],
    [0.986, -0.24],
    [0.948, -0.72],
    [0.77, -2.25],
    [0.47, -4.0],
    [0.15, -5.12],
  ];
  const rings = levels.map(([radius, y], level) =>
    Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * i) / n;
      const shape = 1 + 0.055 * Math.sin(a * 5) + 0.045 * Math.cos(a * 7);
      const distance =
        shape * (radius + (level > 1 ? (rnd() - 0.5) * 0.035 : 0));
      return new T.Vector3(
        9.3 * Math.cos(a) * distance,
        y + (level > 1 ? (rnd() - 0.5) * 0.32 : 0),
        7.1 * Math.sin(a) * distance,
      );
    }),
  );
  const positions = [],
    colors = [];
  function face(a, b, c, material) {
    for (const point of [a, b, c]) {
      positions.push(point.x, point.y, point.z);
      colors.push(...material.color.toArray());
    }
  }
  const center = new T.Vector3(),
    tip = new T.Vector3(0.16, -5.93, -0.28);
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    face(center, rings[0][next], rings[0][i], grass[0]);
    for (let j = 0; j < rings.length - 1; j++) {
      const a = rings[j][i],
        b = rings[j][next],
        c = rings[j + 1][i],
        d = rings[j + 1][next];
      const pigment = () =>
        j === 0 ? grass[i % 3] : rock[Math.floor(rnd() * 4)];
      face(a, b, c, pigment());
      face(b, d, c, pigment());
    }
    face(rings.at(-1)[i], rings.at(-1)[next], tip, rock[i % 3]);
  }
  const shell = new T.BufferGeometry();
  shell.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  shell.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  shell.computeVertexNormals();
  mesh(
    shell,
    new T.MeshStandardMaterial({ vertexColors: true, flatShading: true }),
    g,
  ).name = "Island shell";
  for (let i = 0; i < 180; i++) {
    const a = rnd() * Math.PI * 2,
      r = Math.sqrt(rnd()) * 0.89;
    const x = Math.cos(a) * 8.9 * r,
      z = Math.sin(a) * 6.5 * r;
    const patch = ball(
      g,
      grass[Math.floor(rnd() * 4)],
      x,
      0.005,
      z,
      0.14 + rnd() * 0.41,
      0,
    );
    patch.scale.y = 0.026;
  }
  for (let i = 0; i < 22; i++) {
    const edge = rings[2][Math.floor((i * n) / 22)];
    const ledge = ball(
      g,
      rock[i % 4],
      edge.x,
      edge.y,
      edge.z,
      0.24 + rnd() * 0.35,
      0,
    );
    ledge.scale.set(1, 0.72, 0.84);
  }
  return g;
}
export function river() {
  const g = new T.Group();
  const points = [
    [-1.3, -6.12],
    [-0.6, -4.7],
    [-1, -3],
    [-0.25, -1.2],
    [1.55, 0.5],
    [2.05, 2],
    [1.1, 3.9],
    [0.4, 5.86],
    [0.4, 7.48],
  ];
  const curve = new T.CatmullRomCurve3(
    points.map(([x, z]) => new T.Vector3(x, 0, z)),
  );
  const water = mat(0x5cb5b4, 0.38),
    bank = mat(0xc1a781),
    foam = mat(0xe1f7ec);
  function ribbon(width, y, end, material) {
    const vertices = [],
      faces = [];
    for (let i = 0; i <= 96; i++) {
      const t = (i / 96) * end,
        point = curve.getPoint(t),
        tangent = curve.getTangent(t);
      const normal = new T.Vector3(tangent.z, 0, -tangent.x).multiplyScalar(
        width,
      );
      for (const side of [-1, 1])
        vertices.push(point.x + side * normal.x, y, point.z + side * normal.z);
      const k = i * 2;
      if (i) faces.push(k - 2, k, k - 1, k - 1, k, k + 1);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    geo.setIndex(faces);
    geo.computeVertexNormals();
    material.side = T.DoubleSide;
    mesh(geo, material, g).castShadow = false;
  }
  ribbon(0.81, 0.032, 0.939, bank);
  ribbon(0.59, 0.052, 1, water);
  const falls = new T.Group();
  falls.name = "Waterfall";
  g.add(falls);
  const flow = [water, mat(0x86cfca), mat(0x68babb)];
  for (let i = 0; i < 12; i++) {
    const x = 0.4 + (i - 5.5) * 0.098;
    const h = 3.72 + 0.23 * Math.sin(i * 3.8);
    const sheet = box(
      falls,
      flow[i % 3],
      x,
      0.052 - h / 2,
      7.5,
      0.105,
      h,
      0.115,
    );
    sheet.castShadow = false;
    const drop = ball(falls, foam, x, -0.3 * i, 7.57, 0.029, 1);
    drop.name = "Foam";
    drop.scale.y = 4 + (i % 5);
    drop.castShadow = false;
  }
  return g;
}

export function tree(seed = 1) {
  const g = new T.Group(),
    r = seeded(seed);
  cylinder(g, p.wood, 0, 0.62, 0, 0.13, 0.24, 1.28, 8);
  for (let i = 0; i < 5; i++) {
    let a = i * 2.4,
      x = Math.cos(a) * (0.35 + r() * 0.25),
      z = Math.sin(a) * (0.35 + r() * 0.25);
    beam(g, p.wood, [0, 0.7, 0], [x, 1.5, z], 0.13);
    let b = ball(
      g,
      p.leaves[i % 3],
      x,
      1.45 + r() * 0.25,
      z,
      0.68 + r() * 0.2,
      1,
    );
    b.scale.y = 1.15;
  }
  ball(g, p.leaves[1], 0, 2.05, 0, 0.76);
  return g;
}
export function bridge() {
  const g = new T.Group();
  for (let i = 0; i < 14; i++) {
    const x = (i - 6.5) * 0.21,
      y = 0.2 + 0.48 * Math.sin((i / 13) * Math.PI);
    box(g, p.wood, x, y, 0, 0.205, 0.13, 1.22);
    for (let z of [-0.65, 0.65]) {
      if (i % 3 === 0)
        cylinder(g, p.wood, x, y + 0.36, z, 0.065, 0.065, 0.73, 8);
      if (i < 13)
        beam(
          g,
          p.wood,
          [x, y + 0.69, z],
          [x + 0.21, 0.89 + 0.48 * Math.sin(((i + 1) / 13) * Math.PI), z],
          0.09,
        );
    }
  }
  return g;
}
