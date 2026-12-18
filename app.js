import { puppyDance } from "./assets/dance.js";
import { technicalSkills } from "./assets/skills.js";
import "./assets/sky.js";
import { retriever } from "./assets/retriever.js";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { terrain, river, tree, bridge } from "./assets/landscape.js";
import { cottage, tower, greenhouse, sign } from "./assets/buildings.js";
import { mat, ball, box, seeded, palette as p } from "./assets/common.js";
const scene = new T.Scene();
scene.fog = new T.FogExp2(0xe6ede3, 0.012);
const camera = new T.PerspectiveCamera(35, innerWidth / innerHeight, 0.1, 150);
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.23;
document.querySelector("#scene").append(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minDistance = 11;
controls.maxDistance = 60;
controls.maxPolarAngle = Math.PI * 0.88;
controls.enablePan = false;
function reset() {
  camera.position.set(23, 15.2, 24).setLength(Math.max(30, 31 / camera.aspect));
  controls.maxDistance = Math.max(65, camera.position.length() * 1.32);
  controls.target.set(0, 0.32, 0);
  controls.update();
}
reset();
scene.add(new T.HemisphereLight(0xfff6d8, 0x978774, 2.15));
const sun = new T.DirectionalLight(0xffe0ae, 3.15);
sun.position.set(-9, 17, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {
  left: -13,
  right: 13,
  top: 13,
  bottom: -13,
  near: 0.5,
  far: 40,
});
sun.shadow.bias = -0.0004;
scene.add(sun);
const island = new T.Group();
scene.add(island);
const assets = {};
function place(id, obj, x, y, z, rot = 0, s = 1) {
  obj.name = id;
  obj.position.set(x, y, z);
  obj.rotation.y = rot;
  obj.scale.setScalar(s);
  island.add(obj);
  assets[id] = obj;
  return obj;
}
place("terrain", terrain(), 0, 0, 0);
const water = place("river", river(), 0, 0, 0);
place("bridge", bridge(), 1.1, 0.02, 0.55, -0.3);
const destinations = [
  {
    id: "tower",
    name: "Tower · About",
    color: "#688b72",
    title: "The Watchtower",
    sub: "Education & introduction",
    at: [-4.8, 0, -3.5],
    height: 5.25,
    obj: tower(),
  },
  {
    id: "workshop",
    name: "Bookhouse · Certificates",
    color: "#b56e4d",
    title: "The Bookhouse",
    sub: "Certificates & achievements",
    at: [-4.5, 0, 2.7],
    height: 3.3,
    obj: cottage(0x839857),
  },
  {
    id: "availability",
    name: "Availability",
    color: "#77a299",
    title: "Availability",
    sub: "Greenhouse",
    at: [4.1, 0, -3.25],
    height: 3,
    obj: greenhouse(),
  },
  {
    id: "work",
    name: "Workshop · Experience",
    color: "#aa734b",
    title: "Experience",
    sub: "Internships & research",
    at: [4.8, 0, 1.9],
    height: 3.4,
    obj: cottage(0xb96746),
  },
  {
    id: "projects",
    name: "Marketing Projects",
    color: "#8a9b62",
    title: "Marketing Projects",
    sub: "Enactus · PolyU",
    at: [-1.9, 0, 5.5],
    height: 1.25,
    obj: sign(),
  },
  {
    id: "dog",
    name: "Golden retriever · Skills",
    color: "#c7ab83",
    title: "Skills",
    sub: "Languages & technical skills",
    at: [2.98, 0, 4.92],
    height: 1.78,
    obj: retriever(),
  },
];
for (const d of destinations)
  place(
    d.id,
    d.obj,
    ...d.at,
    d.id === "work" ? 0.22 : d.id === "dog" ? 0.76 : 0,
  );
const trees = [
  [-7, -1],
  [-7, 3],
  [-5.35, -5.04],
  [-3, -5.8],
  [2, -5.5],
  [6, -4.2],
  [7, -1],
  [7, 3],
  [6.03, 4.22],
  [-5, 5],
  [-7, 1],
  [-2.96, 2.07],
  [6.5, 1.4],
];
trees.forEach(([x, z], i) =>
  place(
    "tree-" + i,
    tree(i + 1),
    x,
    0,
    z,
    i * 0.6,
    i === 8 || i === 11 ? 0.38 : 0.74 + (i % 4) * 0.11,
  ),
);
const rnd = seeded(777),
  stone = mat(0xb7a080),
  flower = [mat(0xf6d989), mat(0xe6b6a4), mat(0xf9eed3)];
for (let i = 0; i < 115; i++) {
  let x = (rnd() - 0.5) * 16,
    z = (rnd() - 0.5) * 12;
  if (
    (x / 8.5) ** 2 + (z / 6.3) ** 2 > 1 ||
    Math.abs(x) < 2 ||
    destinations.some((d) => Math.hypot(x - d.at[0], z - d.at[2]) < 1.5)
  )
    continue;
  let o = ball(
    island,
    i % 5 === 0 ? stone : flower[i % 3],
    x,
    0.06,
    z,
    0.06 + rnd() * 0.075,
    0,
  );
  o.scale.y = 0.7;
}
for (let side of [-1, 1])
  for (let i = 0; i < 12; i++) {
    const x = side * (2.4 + i * 0.37),
      z = side === 1 ? 3.9 : -0.55;
    box(
      island,
      stone,
      x,
      0.027,
      z + Math.sin(i * 0.4) * 0.3,
      0.32,
      0.055,
      0.38,
    );
  }
const panel = document.querySelector("#panel"),
  body = document.querySelector("#panelBody");
const nav = document.querySelector("#nav");
const publishedCertificates = [
  {
    title: "Advanced AI Video Masterclass",
    date: "22 October 2026",
    description:
      "Character Consistency, Scene Control & AI Influencers with Higgsfield",
    image: "./certificates/certificate-1.jpg",
  },
  {
    title: "Generative AI Masterclass",
    date: "7 November 2026",
    description: "Productivity Skills for Business Leaders",
    image: "./certificates/certificate-2.jpg",
  },
  {
    title: "Generative AI Masterclass",
    date: "12 November 2026",
    description: "Skills for Tomorrow’s Marketers",
    image: "./certificates/certificate-3.jpg",
  },
];
const state = {
    intro: "",
    links: [],
    availability: "Available for full-time work from July 2027",
    certificates: [],
  };
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (k) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        k
      ],
  );
const card = (title, meta, desc) =>
  '<article class="card"><label>' +
  esc(meta) +
  "</label><h3>" +
  esc(title) +
  "</h3><p>" +
  esc(desc) +
  "</p></article>";
const safeLink = (s) => (/^https?:\/\//i.test(s || "") ? esc(s) : "");
function open(id) {
  if (id === "dog") puppy.marker.classList.remove("invitation");
  panel.hidden = false;
  const d = destinations.find((x) => x.id === id);
  if (!d) return;
  body.innerHTML =
    '<div class="eyebrow">' +
    esc(d.sub) +
    "</div><h2>" +
    esc(d.title) +
    "</h2>";
  if (id === "tower") {
    body.innerHTML +=
      "<p>" +
      esc(
        state.intro ||
          "Welcome to my island. I’m exploring how marketing, business, analytics and technology come together.",
      ) +
      "</p>" +
      card(
        "The Hong Kong Polytechnic University",
        "Sept 2023 – Jun 2027 (expected)",
        "BBA (Honours) in Marketing, Minor in Accountancy. Dean’s List. Cumulative GPA 3.67/4.30.",
      ) +
      card(
        "Copenhagen Business School",
        "Sept – Dec 2025",
        "Exchange programme.",
      );
    for (const l of state.links || [])
      if (safeLink(l.url))
        body.innerHTML +=
          '<p><a class="link" target="_blank" rel="noopener" href="' +
          safeLink(l.url) +
          '">' +
          esc(l.name) +
          "</a></p>";
  }
  if (id === "workshop") {
    body.innerHTML +=
      `<article class="card bmc">
        <label>Bloomberg for Education · <time datetime="2025-09-16">September 16, 2025</time></label>
        <h3>Bloomberg Market Concepts</h3>
        <a href="./certificates/bloomberg-market-concepts.pdf" target="_blank" rel="noopener">
          <img src="./certificates/bloomberg-market-concepts.jpg" alt="Bloomberg Market Concepts certificate of completion awarded to Shuyan CHEN. Open the PDF." width="1000" height="708">
        </a>
        <div class="bmc-actions">
          <a class="link" href="./certificates/bloomberg-market-concepts.pdf" target="_blank" rel="noopener">View PDF</a>
          <a href="https://portal.bloombergforeducation.com/certificates/r874afvy7gK5mSQbU78WGtfF" target="_blank" rel="noopener noreferrer">Verify with Bloomberg ↗</a>
        </div>
      </article>` +
      '<div class="cover">AI Workshop</div>' +
      card(
        "AI Workshop certificates",
        "Certificate collection",
        "PolyU Department of Management and Marketing in collaboration with IAB Hong Kong.",
      ) +
      publishedCertificates
        .map(
          (c) =>
            '<article class="card"><a href="' +
            c.image +
            '" target="_blank" rel="noopener"><img style="width:100%;border-radius:7px;border:1px solid #dadbc9" src="' +
            c.image +
            '" alt="Certificate: ' +
            esc(c.title) +
            '"></a>' +
            card(c.title, c.date, c.description) +
            '<a class="link" href="' +
            c.image +
            '" target="_blank" rel="noopener">View certificate</a></article>',
        )
        .join("") +
      state.certificates
        .map(
          (c) =>
            card(c.title, c.date || "AI Workshop", c.description || "") +
            (safeLink(c.url)
              ? '<p><a class="link" href="' +
                safeLink(c.url) +
                '" target="_blank" rel="noopener">View certificate</a></p>'
              : ""),
        )
        .join("") +
      card(
        "Codex-assisted automation",
        "Selected achievement",
        "Automated management accounting reports across 460,000+ records, reducing processing time by 60%.",
      );
  }
  if (id === "work") {
    body.innerHTML +=
      card(
        "MINISO Group · Budget Analyst Intern",
        "Jun – Aug 2026",
        "Analyzed five sales channels, 148 product categories and 10,000+ SKUs. Examined 60,000+ monthly product records and estimated a potential 6% increase in average unit margin.",
      ) +
      card(
        "CGS International · Strategic Client & Product Support",
        "Jun – Jul 2025",
        "Built a Python workflow reducing fund data preparation from 15 to 5 minutes and Tableau dashboards highlighting 50–100 bps yield differences.",
      ) +
      card(
        "PolyU Faculty of Business · Data Analytics Research Assistant",
        "Part-time · Sept 2024 – Nov 2026 (expected)",
        "Prepared questionnaires, monitored data collection and checked datasets for outliers. Cleaned and validated the data for quantitative research.",
      ) +
      card(
        "Industrial Bank · Corporate Banking Intern",
        "Jun – Aug 2024",
        "Supported financial statement analysis and credit assessment, AML and onboarding, helping reduce processing turnaround time by 64%.",
      );
  }
  if (id === "projects") {
    body.innerHTML += card(
      "RePAWs · Upcycled pet products",
      "Project Manager · Aug 2024 – Jul 2025",
      "Led a five-person team to develop a business plan for upcycled pet products. Analyzed competitors, mapped operations and built three-year profit and loss projections to assess whether RePAWs could scale.",
    );
  }
  if (id === "dog") {
    body.innerHTML +=
      technicalSkills() +
      card(
        "Languages",
        "Communication",
        "Mandarin (native), English and Cantonese (fluent), Danish (basic).",
      ) +
      card(
        "Work authorization",
        "Hong Kong",
        "Eligible for IANG visa upon graduation.",
      );
  }
  if (id === "availability") {
    const text = document.createElement("p");
    text.className = "availability";
    text.textContent = state.availability;
    body.append(text);
  }
  panel.scrollTop = 0;
}
for (const d of destinations) {
  const b = document.createElement("button");
  b.innerHTML =
    '<span class="legend" style="--c:' +
    d.color +
    '"></span>' +
    d.name.split(" · ").at(-1);
  b.onclick = () => open(d.id);
  nav.append(b);
  const marker = document.createElement("button");
  marker.className = "marker";
  d.button = b;
  marker.dataset.id = d.id;
  marker.textContent = d.name.split(" · ").at(-1);
  if (d.id === "dog") {
    marker.classList.add("invitation");
    marker.innerHTML = '<span class="skill-name">Skills</span>';
  }
  marker.setAttribute("aria-label", d.name);
  marker.onpointerenter = b.onpointerenter = () => highlight(d);
  marker.onpointerleave = b.onpointerleave = () => highlight(null);
  marker.title = d.sub;
  marker.onclick = () => open(d.id);
  document.body.append(marker);
  d.marker = marker;
}
document.querySelector("#close").onclick = () => {
  panel.hidden = true;
};
document.querySelector("#reset").onclick = reset;
function zoom(f) {
  camera.position.sub(controls.target).multiplyScalar(f).add(controls.target);
  controls.update();
}
document.querySelector("#plus").onclick = () => zoom(0.82);
document.querySelector("#minus").onclick = () => zoom(1.22);
let hovered = null;
function highlight(place) {
  if (hovered === place) return;
  hovered = place;
  for (const d of destinations) {
    d.marker.classList.toggle("highlight", d === place);
    d.button.classList.toggle("highlight", d === place);
  }
}
const ray = new T.Raycaster();
const puppy = destinations.find((d) => d.id === "dog");
// Keep the seated spot clickable while the dog jumps away from the pointer.
const seatedSpot = new T.Sphere(
  assets.dog.position.clone().add(new T.Vector3(0, 0.69, 0)),
  0.68,
);
const seatHit = new T.Vector3();
const terrainShell = assets.terrain.getObjectByName("Island shell");
const targets = [terrainShell, ...destinations.map((d) => d.obj)];
function pick(event) {
  ray.setFromCamera(
    new T.Vector2(
      (event.clientX / innerWidth) * 2 - 1,
      (-event.clientY / innerHeight) * 2 + 1,
    ),
    camera,
  );
  const first = ray.intersectObjects(targets, true)[0];
  if (
    hovered === puppy &&
    ray.ray.intersectSphere(seatedSpot, seatHit) &&
    (!first || seatHit.distanceTo(camera.position) < first.distance)
  )
    return puppy;
  let hit = first?.object;
  while (hit && hit.parent !== island) hit = hit.parent;
  return destinations.find((d) => d.obj === hit) || null;
}
renderer.domElement.addEventListener("pointermove", (event) => {
  if (event.buttons || event.pointerType === "touch") return;
  const hit = pick(event);
  highlight(hit);
  renderer.domElement.style.cursor = hit ? "pointer" : "grab";
});
renderer.domElement.addEventListener("pointerleave", () => highlight(null));
let down;
renderer.domElement.addEventListener("pointerdown", (e) => {
  down = [e.clientX, e.clientY];
});
controls.addEventListener("change", () => {
  if (
    hovered === puppy &&
    !puppy.marker.matches(":hover") &&
    !puppy.button.matches(":hover")
  )
    highlight(null);
});
renderer.domElement.addEventListener("pointerup", (e) => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
  const place = pick(e);
  if (place) {
    if (place === puppy && e.pointerType === "touch")
      danceUntil = performance.now() + 2800;
    open(place.id);
  }
});
window.addEventListener("resize", () => {
  const priorFit = Math.max(30, 31 / camera.aspect);
  camera.aspect = innerWidth / innerHeight;
  const nextFit = Math.max(30, 31 / camera.aspect);
  camera.position
    .sub(controls.target)
    .multiplyScalar(nextFit / priorFit)
    .add(controls.target);
  controls.maxDistance = Math.max(65, nextFit * 1.32);
  controls.update();
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
document.querySelector("#load").remove();
const dance = puppyDance(assets.dog);
let danceUntil = 0;
const drops = water
  .getObjectByName("Waterfall")
  .children.filter((o) => o.name === "Foam");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const v = new T.Vector3();
// Reserve the puppy's space first without changing the guide or tab order.
const markerOrder = [puppy, ...destinations.filter(d => d !== puppy)];
function layoutLabels() {
  const placed = [];
  const facingUp = camera.position.y < -0.35;
  const map = document.querySelector(".map").getBoundingClientRect();
  for (const d of markerOrder) {
    v.set(d.at[0], d.height, d.at[2]).project(camera);
    const marker = d.marker;
    const anchorX = (v.x * 0.5 + 0.5) * innerWidth;
    const anchorY = (-v.y * 0.5 + 0.5) * innerHeight;
    const width = marker.offsetWidth,
      height = marker.offsetHeight;
    const half = width / 2;
    let spot;
    // Try a short sideways adjustment, then a higher row. Keep the tip
    // aligned with its model even when two bubbles need to share a row.
    if (!facingUp && Math.abs(v.z) < 1 && anchorX > 0 && anchorX < innerWidth &&
        anchorY > 0 && anchorY < innerHeight - 50) {
      for (const rise of [0, ...placed.map(p => anchorY - p.top + 10)]) {
        if (rise < 0 || rise > 65 || (rise && spot && spot.cost <= rise)) continue;
        const y = Math.max(height + 7, anchorY - rise);
        const top = y - height;
        const right = map.width && y > map.top && top < map.bottom ? map.left : innerWidth;
        const clamp = x => Math.max(half + 6, Math.min(x, right - half - 6));
        const row = placed.filter(p => y + 9 > p.top && top < p.y + 9);
        const options = [clamp(anchorX), ...row.flatMap(p => [
          clamp(p.left - half - 6), clamp(p.right + half + 6)
        ])];
        for (const x of options) {
          const shift = Math.abs(x - anchorX);
          if (shift > half - 10 && d !== puppy) continue;
          if (row.some(p => x + half + 5 > p.left && x - half - 5 < p.right)) continue;
          const cost = shift + rise;
          if (!spot || cost < spot.cost)
            spot = {x, y, top, left: x - half, right: x + half, cost};
        }
        if (spot?.cost === 0) break;
      }
    }
    marker.style.visibility = spot ? "visible" : "hidden";
    if (!spot) continue;
    const { x, y } = spot;
    const tip = Math.max(11 - half, Math.min(half - 11, anchorX - x));
    marker.style.setProperty("--tip", tip + "px");
    marker.style.left = x + "px";
    marker.style.top = y + "px";
    placed.push(spot);
  }
}
function animate(t) {
  requestAnimationFrame(animate);
  controls.update();
  dance(t, hovered === puppy || t < danceUntil, reduced.matches);
  if (!reduced.matches) {
    drops.forEach(
      (drop, i) =>
        (drop.position.y = -0.18 - ((t * 0.0027 + i * 0.677) % 3.27)),
    );
  }
  renderer.render(scene, camera);
  layoutLabels();
}
requestAnimationFrame(animate);
