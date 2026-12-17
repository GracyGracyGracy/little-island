// A watercolour sky behind the orbiting scene.
import { seeded } from "./common.js";
const cloudLayer = document.querySelector("#sky");
const ctx = cloudLayer.getContext("2d");
function cloud(x, y, w, opacity, random) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w, w);
  ctx.globalAlpha = opacity;
  const gradient = ctx.createLinearGradient(0, -0.3, 0, 0.12);
  gradient.addColorStop(0, "#fffcf0");
  gradient.addColorStop(0.65, "#fffdf4");
  gradient.addColorStop(1, "rgba(249,248,231,0)");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  for (let i = 0; i < 22; i++) {
    const dx = (i - 11) / 20;
    const radius = 0.052 + (0.5 - Math.abs(dx)) * (0.12 + 0.27 * random());
    ctx.moveTo(dx + radius, 0);
    ctx.ellipse(
      dx,
      -radius * 0.37,
      radius,
      radius * (0.68 + 0.32 * random()),
      0,
      0,
      Math.PI * 2,
    );
  }
  ctx.fill();
  ctx.restore();
}
function paintSky() {
  const w = innerWidth,
    h = innerHeight;
  const density = Math.min(devicePixelRatio, 2);
  cloudLayer.width = w * density;
  cloudLayer.height = h * density;
  ctx.scale(density, density);
  const wash = ctx.createLinearGradient(0, 0, 0, h);
  wash.addColorStop(0, "#d2e3db");
  wash.addColorStop(0.44, "#e6ede3");
  wash.addColorStop(0.83, "#f8edd4");
  wash.addColorStop(1, "#e7e8d7");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, w, h);
  const rand = seeded(375);
  const glow = ctx.createRadialGradient(
    0.15 * w,
    0.23 * h,
    0,
    0.15 * w,
    0.23 * h,
    0.31 * h,
  );
  glow.addColorStop(0, "#fff8d8ac");
  glow.addColorStop(1, "#fff8d800");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  for (const [x, y, s, alpha] of [
    [0.02, 0.4, 0.32, 0.61],
    [0.96, 0.25, 0.36, 0.44],
    [0.76, 0.08, 0.18, 0.26],
    [0.29, 0.14, 0.15, 0.27],
    [0.05, 0.74, 0.42, 0.51],
    [0.87, 0.81, 0.46, 0.54],
    [0.51, 0.95, 0.55, 0.36],
    [-0.04, 0.98, 0.64, 0.86],
    [1.04, 1, 0.7, 0.87],
  ]) {
    cloud(w * x, h * y, s * Math.max(w, h), alpha, rand);
  }
  ctx.lineCap = "round";
  for (const [x, y, size] of [
    [0.2, 0.31, 7],
    [0.225, 0.282, 5],
    [0.235, 0.32, 4],
    [0.8, 0.17, 6],
    [0.822, 0.19, 4],
  ]) {
    ctx.save();
    ctx.translate(w * x, h * y);
    ctx.rotate(-0.15);
    ctx.strokeStyle = "#61726899";
    ctx.lineWidth = size * 0.24;
    ctx.beginPath();
    ctx.moveTo(-size, -size * 0.36);
    ctx.quadraticCurveTo(-size * 0.33, -size * 0.55, 0, 0);
    ctx.quadraticCurveTo(size * 0.35, -size * 0.55, size, -size * 0.36);
    ctx.stroke();
    ctx.restore();
  }
}
paintSky();
window.addEventListener("resize", paintSky);
