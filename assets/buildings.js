import * as T from "three";
import {
  mat,
  mesh,
  box,
  ball,
  cylinder,
  beam,
  palette as p,
} from "./common.js";
const windowMat = mat(0xdcb46c),
  tile = mat(0x904e34),
  mortar = mat(0xbaa88d);
function window(g, x, y, z, w = 0.45, h = 0.6) {
  box(g, p.wood, x, y, z, w + 0.13, h + 0.14, 0.075);
  box(g, windowMat, x, y, z + 0.05, w, h, 0.06);
  box(g, p.wood, x, y, z + 0.09, 0.055, h, 0.04);
  box(g, p.wood, x, y, z + 0.09, w, 0.055, 0.04);
  box(g, p.wood, x, y - h / 2 - 0.07, z + 0.08, w + 0.22, 0.09, 0.17);
}
function door(g, x, z) {
  box(g, p.wood, x, 0.52, z, 0.64, 1.04, 0.12);
  box(g, mat(0x836044), x, 0.51, z + 0.07, 0.48, 0.9, 0.045);
  for (let i = 0; i < 4; i++)
    box(g, p.wood, x - 0.17 + i * 0.112, 0.51, z + 0.1, 0.019, 0.86, 0.025);
  ball(g, windowMat, x + 0.15, 0.5, z + 0.13, 0.035, 0);
  box(g, p.stone, x, 0.08, z + 0.17, 0.85, 0.12, 0.35);
}
export function cottage(color = 0xb66842) {
  let g = new T.Group(),
    roof = mat(color);
  box(g, p.stone, 0, 0.14, 0, 2.6, 0.26, 2.2);
  box(g, p.cream, 0, 1.08, 0, 2.44, 1.8, 2.06);
  for (let x of [-1.18, 0, 1.18])
    for (let z of [-1.06, 1.06]) box(g, p.wood, x, 1.08, z, 0.13, 1.84, 0.1);
  for (let z of [-1.065, 1.065]) {
    box(g, p.wood, 0, 0.28, z, 2.5, 0.11, 0.11);
    box(g, p.wood, 0, 1.38, z, 2.5, 0.12, 0.11);
    box(g, p.wood, 0, 1.95, z, 2.6, 0.16, 0.14);
    beam(g, p.wood, [-1.15, 0.35, z], [-0.36, 1.37, z], 0.105);
    beam(g, p.wood, [1.15, 0.35, z], [0.36, 1.37, z], 0.105);
  }
  for (let x of [-1.26, 1.26]) {
    box(g, p.wood, x, 1.4, 0, 0.13, 0.1, 2.1);
    for (let z of [-0.95, 0, 0.95]) box(g, p.wood, x, 1.12, z, 0.1, 1.7, 0.11);
  }
  door(g, 0, 1.1);
  window(g, -0.8, 1.18, 1.1, 0.43, 0.54);
  window(g, 0.8, 1.18, 1.1, 0.43, 0.54);
  for (let z of [-0.77, 0.77]) window(g, 0, 1.2, -1.12, 0.53, 0.7);
  let shape = new T.Shape();
  shape.moveTo(-1.37, 1.96);
  shape.lineTo(1.37, 1.96);
  shape.lineTo(0, 3.11);
  shape.closePath();
  for (let z of [-1.07, 1.07]) {
    let o = mesh(new T.ShapeGeometry(shape), p.cream, g, 0, 0, z);
    o.material.side = T.DoubleSide;
    beam(g, p.wood, [-1.34, 1.97, z], [0, 3.1, z], 0.12);
    beam(g, p.wood, [1.34, 1.97, z], [0, 3.1, z], 0.12);
    beam(g, p.wood, [0, 2, z], [0, 3, z], 0.1);
  }
  for (let side of [-1, 1]) {
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 13; i++) {
        let t = (j + 0.5) / 8,
          x = side * t * 1.54,
          y = 3.2 - t * 1.24;
        let o = box(
          g,
          (i + j) % 7 === 0 ? tile : roof,
          x,
          y,
          -1.23 + i * 0.202 + (j % 2) * 0.04,
          0.255,
          0.072,
          0.23,
        );
        o.rotation.z = -side * 0.68;
      }
  }
  box(g, tile, 0, 3.22, 0, 0.17, 0.12, 2.85);
  box(g, p.stone, 0.72, 2.98, -0.52, 0.35, 0.93, 0.38);
  box(g, mortar, 0.72, 3.47, -0.52, 0.44, 0.13, 0.47);
  window(g, 0, 2.4, 1.12, 0.36, 0.45);
  return g;
}
export function tower() {
  let g = new T.Group();
  cylinder(g, p.stone, 0, 0.18, 0, 1.14, 1.2, 0.36, 16);
  cylinder(g, p.cream, 0, 1.24, 0, 0.88, 1.05, 1.9, 14);
  for (let i = 0; i < 14; i++) {
    let a = (i / 14) * 6.283;
    let o = box(
      g,
      p.wood,
      Math.sin(a) * 0.91,
      1.29,
      Math.cos(a) * 0.91,
      0.105,
      1.8,
      0.1,
    );
    o.rotation.y = a;
  }
  cylinder(g, p.wood, 0, 2.21, 0, 1.23, 1.12, 0.2, 16);
  cylinder(g, p.cream, 0, 2.93, 0, 0.89, 0.95, 1.3, 14);
  for (let i = 0; i < 12; i++) {
    let a = (i / 12) * 6.283;
    let x = Math.sin(a),
      z = Math.cos(a);
    cylinder(g, p.wood, x * 1.12, 2.57, z * 1.12, 0.055, 0.055, 0.67, 8);
    beam(
      g,
      p.wood,
      [x * 1.14, 2.86, z * 1.14],
      [Math.sin(a + 0.524) * 1.14, 2.86, Math.cos(a + 0.524) * 1.14],
      0.09,
    );
    let b = box(g, p.wood, x * 0.9, 3.1, z * 0.9, 0.1, 1.18, 0.1);
    b.rotation.y = a;
    if (i % 3 === 0) {
      let w = box(g, windowMat, x * 0.93, 3, z * 0.93, 0.43, 0.66, 0.07);
      w.rotation.y = a;
    }
  }
  cylinder(g, mat(0x577d6d), 0, 4.0, 0, 0.05, 1.31, 1.65, 20);
  for (let i = 0; i < 6; i++)
    cylinder(
      g,
      mat(0x496b60),
      0,
      3.26 + i * 0.25,
      0,
      1.31 - i * 0.19,
      1.31 - i * 0.19,
      0.045,
      20,
    );
  cylinder(g, p.wood, 0, 4.9, 0, 0.032, 0.045, 0.42);
  ball(g, windowMat, 0, 5.12, 0, 0.09);
  door(g, 0, 1.05);
  return g;
}
export function greenhouse() {
  let g = new T.Group();
  box(g, p.stone, 0, 0.13, 0, 2.7, 0.24, 2.15);
  box(g, p.glass, 0, 1.01, 0, 2.42, 1.6, 1.94);
  for (let x of [-1.25, -0.62, 0, 0.62, 1.25])
    for (let z of [-1, 1]) {
      box(g, p.dark, x, 1.03, z, 0.09, 1.77, 0.09);
      beam(g, p.dark, [x, 1.86, z], [x, 2.7, 0], 0.085);
    }
  for (let z of [-1, -0.5, 0, 0.5, 1])
    for (let x of [-1.25, 1.25]) box(g, p.dark, x, 1.05, z, 0.09, 1.8, 0.09);
  for (let z of [-1, 1])
    for (let y of [0.25, 1.05, 1.86]) box(g, p.dark, 0, y, z, 2.6, 0.09, 0.09);
  for (let x of [-1.25, 1.25])
    for (let y of [0.25, 1.05, 1.86]) box(g, p.dark, x, y, 0, 0.09, 0.09, 2.1);
  beam(g, p.dark, [-1.3, 2.7, 0], [1.3, 2.7, 0], 0.1);
  for (let z of [-1, 1]) {
    let o = box(g, p.glass, 0, 2.26, z * 0.5, 2.55, 0.045, 1.27);
    o.rotation.x = z * 0.69;
  }
  for (let x of [-0.85, 0.85])
    for (let z of [-0.55, 0.45]) {
      cylinder(g, mat(0xa36c43), x, 0.42, z, 0.22, 0.15, 0.35, 9);
      ball(g, p.leaves[1], x, 0.75, z, 0.32);
    }
  return g;
}
export function sign() {
  let g = new T.Group();
  box(g, p.wood, 0, 0.52, 0, 0.11, 1.05, 0.11);
  box(g, mat(0xc4a171), 0, 0.89, 0.03, 0.88, 0.28, 0.13);
  return g;
}
