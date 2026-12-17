import * as THREE from "three";
import "./style.css";

type ViewName = "front" | "left" | "rear" | "aerial";

const host = document.querySelector<HTMLDivElement>("#canvas-host");
if (!host) throw new Error("Élément #canvas-host introuvable.");

/* -------------------------------------------------------------------------- */
/* Scene / renderer                                                           */
/* -------------------------------------------------------------------------- */

const scene = new THREE.Scene();
scene.background = new THREE.Color("#d6dde0");
scene.fog = new THREE.Fog("#d6dde0", 70, 160);

const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 280);
camera.position.set(0, 14, -52);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
host.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe8f0f8, 0x6a645c, 1.85));
const sun = new THREE.DirectionalLight(0xfff2e0, 2.85);
sun.position.set(-22, 38, -20);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -50;
sun.shadow.camera.right = 50;
sun.shadow.camera.top = 50;
sun.shadow.camera.bottom = -50;
sun.shadow.bias = -0.0002;
scene.add(sun);

const fill = new THREE.DirectionalLight(0xc8d4e0, 0.55);
fill.position.set(18, 20, 25);
scene.add(fill);

/* -------------------------------------------------------------------------- */
/* Materials — calibrated to photo bichromy                                   */
/* -------------------------------------------------------------------------- */

const materials = {
  /** Dark rough stone (lower walls, base) */
  stone: new THREE.MeshStandardMaterial({ color: "#3f4346", roughness: 0.96, metalness: 0.02 }),
  /** Slightly lighter stone variant */
  stoneAlt: new THREE.MeshStandardMaterial({ color: "#4c5054", roughness: 0.94 }),
  /** Light painted cladding / upper walls (façade + tower) */
  cladding: new THREE.MeshStandardMaterial({ color: "#c5c9cc", roughness: 0.82 }),
  /** Pale trim / cornices / surrounds */
  trim: new THREE.MeshStandardMaterial({ color: "#d8dad6", roughness: 0.72 }),
  /** Standing-seam metal roof */
  roof: new THREE.MeshStandardMaterial({ color: "#9aa3a7", metalness: 0.62, roughness: 0.42 }),
  /** Dark accents (doors, cross, details) */
  dark: new THREE.MeshStandardMaterial({ color: "#1e2224", roughness: 0.88 }),
  /** Glazing */
  glass: new THREE.MeshStandardMaterial({ color: "#2a363c", roughness: 0.28, metalness: 0.18 }),
  /** Doors */
  door: new THREE.MeshStandardMaterial({ color: "#252320", roughness: 0.9 }),
  /** Ground */
  ground: new THREE.MeshStandardMaterial({ color: "#a6a89e", roughness: 1 }),
  grass: new THREE.MeshStandardMaterial({ color: "#5f6d56", roughness: 1 }),
};

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const church = new THREE.Group();
scene.add(church);

function box(
  parent: THREE.Object3D,
  w: number, h: number, d: number,
  mat: THREE.Material,
  x: number, y: number, z: number,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function cyl(
  parent: THREE.Object3D,
  rTop: number, rBot: number, h: number,
  mat: THREE.Material,
  x: number, y: number, z: number,
  segs = 14,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  parent.add(m);
  return m;
}

function cone(
  parent: THREE.Object3D,
  r: number, h: number,
  mat: THREE.Material,
  x: number, y: number, z: number,
  segs = 12,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, segs), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  parent.add(m);
  return m;
}

/** Pointed-arch window with pale surround and dark glass. */
function archedWindow(
  parent: THREE.Object3D,
  x: number, y: number, z: number,
  width: number, height: number,
  rotY = 0,
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(-width / 2, height * 0.62);
  shape.quadraticCurveTo(-width / 2, height, 0, height);
  shape.quadraticCurveTo(width / 2, height, width / 2, height * 0.62);
  shape.lineTo(width / 2, 0);
  shape.closePath();

  const glass = new THREE.Mesh(new THREE.ShapeGeometry(shape, 18), materials.glass);
  glass.position.z = 0.04;
  g.add(glass);

  // Pale stone surround frame
  const frame = new THREE.Mesh(
    new THREE.ShapeGeometry(shape, 18),
    materials.trim,
  );
  frame.position.z = 0.01;
  frame.scale.set(1.12, 1.08, 1);
  g.add(frame);

  // Central mullion
  const mullion = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, height * 0.72, 0.07),
    materials.trim,
  );
  mullion.position.set(0, height * 0.36, 0.09);
  g.add(mullion);

  parent.add(g);
}

/** Circular rose / oculus with cross bars. */
function rose(
  parent: THREE.Object3D,
  x: number, y: number, z: number,
  radius: number,
): void {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.09, 10, 36),
    materials.trim,
  );
  ring.position.set(x, y, z);
  parent.add(ring);

  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(radius * 0.78, 28),
    materials.glass,
  );
  disc.position.set(x, y, z + 0.03);
  parent.add(disc);

  const hBar = new THREE.Mesh(
    new THREE.BoxGeometry(radius * 1.4, 0.06, 0.05),
    materials.trim,
  );
  hBar.position.set(x, y, z + 0.08);
  parent.add(hBar);

  const vBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, radius * 1.4, 0.05),
    materials.trim,
  );
  vBar.position.set(x, y, z + 0.08);
  parent.add(vBar);
}

/** Gabled roof with subtle standing seams. */
function gableRoof(
  parent: THREE.Object3D,
  width: number, length: number,
  wallTop: number, ridgeH: number,
  zCenter: number,
): void {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2 - 0.45, wallTop);
  shape.lineTo(0, ridgeH);
  shape.lineTo(width / 2 + 0.45, wallTop);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false });
  const roof = new THREE.Mesh(geo, materials.roof);
  roof.position.z = zCenter - length / 2;
  roof.castShadow = true;
  roof.receiveShadow = true;
  parent.add(roof);

  // Standing seams
  const half = width / 2;
  for (let i = -6; i <= 6; i++) {
    if (i === 0) continue;
    const t = Math.abs(i) / 7;
    const y = wallTop + (ridgeH - wallTop) * (1 - t) * 0.55;
    const seam = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.03, length - 0.4),
      materials.trim,
    );
    seam.position.set(i * (half / 6.5), y, zCenter);
    parent.add(seam);
  }
}

/* -------------------------------------------------------------------------- */
/* Geometry builders — calibrated to the four reference elevations            */
/* -------------------------------------------------------------------------- */

/**
 * Nave body.
 * Photo analysis: long rectangular volume, dark stone lower half,
 * light cladding upper half, ~7 bays of arched windows, metal gable roof.
 */
function buildNave(): void {
  const W = 14.2;
  const L = 34;
  const stoneH = 4.4;
  const totalH = 9.0;
  const z0 = 3; // center of nave along local Z

  // Lower dark stone
  box(church, W, stoneH, L, materials.stone, 0, stoneH / 2, z0);
  // Upper light cladding
  box(church, W, totalH - stoneH, L, materials.cladding, 0, stoneH + (totalH - stoneH) / 2, z0);
  // Base plinth
  box(church, W + 0.6, 0.45, L + 0.6, materials.dark, 0, 0.22, z0);

  // Cornice under eaves
  box(church, W + 0.35, 0.28, L + 0.35, materials.trim, 0, totalH - 0.05, z0);

  gableRoof(church, W, L + 1.2, totalH, 13.1, z0);

  // Side elevations — arched windows + small oculi
  for (const side of [-1, 1] as const) {
    for (let i = 0; i < 7; i++) {
      const z = -11.2 + i * 4.0;
      // Main arched window on stone/cladding transition zone
      archedWindow(
        church,
        side * (W / 2 + 0.02),
        2.35,
        z,
        1.2,
        3.35,
        side * Math.PI / 2,
      );
      // Sill
      box(church, 0.14, 0.14, 1.5, materials.trim, side * (W / 2 + 0.09), 2.25, z);
    }
    // Upper circular oculi (clerestory)
    for (let i = 0; i < 7; i++) {
      const z = -11.2 + i * 4.0;
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.38, 22), materials.glass);
      disc.position.set(side * (W / 2 + 0.03), 7.55, z);
      disc.rotation.y = side * Math.PI / 2;
      church.add(disc);
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(0.44, 0.06, 8, 22),
        materials.trim,
      );
      torus.position.copy(disc.position);
      torus.rotation.y = side * Math.PI / 2;
      church.add(torus);
    }
  }
}

/**
 * Principal façade.
 * Photo: three portals (central dominant), dark stone base, light upper,
 * central tall lancet + rose, two corner turrets with small spires.
 */
function buildFacade(): void {
  const z = -14.6;
  const W = 14.6;

  // Main transverse wall — lower stone
  box(church, W, 4.6, 1.15, materials.stone, 0, 2.3, z);
  // Upper cladding
  box(church, W, 5.6, 1.05, materials.cladding, 0, 4.6 + 2.8, z);

  // Central projecting bay (slightly proud)
  box(church, 8.8, 10.4, 0.95, materials.cladding, 0, 5.2, z - 0.55);
  // Central bay lower stone
  box(church, 8.8, 4.5, 0.95, materials.stone, 0, 2.25, z - 0.55);

  // Top cornice of central bay
  box(church, 9.2, 0.32, 1.25, materials.trim, 0, 10.35, z - 0.55);

  // Horizontal string courses
  for (const y of [4.55, 7.7, 10.0]) {
    box(church, W + 0.25, 0.2, 0.28, materials.trim, 0, y, z - 0.55);
  }

  // Three entrance portals
  const portalXs = [-4.35, 0, 4.35];
  const portalWs = [1.55, 1.95, 1.55];
  for (let i = 0; i < 3; i++) {
    const x = portalXs[i];
    const pw = portalWs[i];
    // Frame
    box(church, pw + 0.35, 3.35, 0.18, materials.trim, x, 1.75, z - 1.05);
    // Door leaf
    box(church, pw, 3.05, 0.14, materials.door, x, 1.6, z - 1.15);
    // Central stile
    box(church, 0.05, 2.7, 0.05, materials.trim, x, 1.55, z - 1.25);
  }

  // Central tall lancet above main door
  archedWindow(church, 0, 5.85, z - 1.08, 1.55, 4.0);
  // Side lancets on central bay
  for (const x of [-2.55, 2.55]) {
    archedWindow(church, x, 5.7, z - 1.08, 0.95, 2.85);
  }

  // Large rose / circular motif high on central axis
  rose(church, 0, 9.35, z - 1.15, 0.68);

  // Flanking windows on main wall
  for (const x of [-5.9, 5.9]) {
    archedWindow(church, x, 4.0, z - 0.55, 0.9, 2.2);
    rose(church, x, 8.15, z - 0.62, 0.4);
  }

  // Corner pilasters / turrets bases
  for (const x of [-6.95, 6.95]) {
    box(church, 0.55, 9.8, 0.55, materials.trim, x, 4.9, z - 0.6);
    // Small turret shaft
    cyl(church, 0.32, 0.36, 2.4, materials.cladding, x, 11.0, z - 0.6, 12);
    // Small pointed roof
    cone(church, 0.55, 1.7, materials.roof, x, 12.85, z - 0.6, 12);
  }
}

/**
 * Main tower / clocher.
 * Photo: multi-stage diminishing tower rising above façade center,
 * arched openings on upper stages, cupola transition, tall slender spire + cross.
 */
function buildTower(): void {
  const z = -15.2;

  // Stage 1 (lowest tower body, above façade)
  box(church, 5.0, 4.0, 4.6, materials.cladding, 0, 12.0, z);
  box(church, 5.25, 0.25, 4.8, materials.trim, 0, 10.05, z);

  // Stage 2
  box(church, 4.35, 3.4, 4.15, materials.cladding, 0, 15.7, z);
  box(church, 4.55, 0.22, 4.35, materials.trim, 0, 14.05, z);

  // Stage 3 (belfry)
  box(church, 3.55, 3.8, 3.55, materials.cladding, 0, 19.3, z);
  box(church, 3.75, 0.22, 3.75, materials.trim, 0, 17.45, z);

  // Stage 4 (narrow upper)
  box(church, 2.95, 2.8, 2.95, materials.cladding, 0, 22.6, z);
  box(church, 3.15, 0.2, 3.15, materials.trim, 0, 21.25, z);

  // Bell openings — front
  for (const x of [-0.95, 0.95]) {
    archedWindow(church, x, 20.9, z - 1.55, 0.68, 2.0);
  }
  // Bell openings — sides
  for (const side of [-1, 1] as const) {
    for (const off of [-0.95, 0.95]) {
      archedWindow(
        church,
        side * 1.72,
        20.9,
        z + off,
        0.68,
        2.0,
        side * Math.PI / 2,
      );
    }
  }

  // Cornice under cupola
  cyl(church, 1.55, 1.75, 0.55, materials.trim, 0, 24.15, z, 18);

  // Cupola / dome base
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1.45, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    materials.roof,
  );
  dome.position.set(0, 24.4, z);
  dome.castShadow = true;
  church.add(dome);

  // Tall slender spire
  cone(church, 0.78, 6.4, materials.roof, 0, 28.4, z, 16);

  // Finial + cross
  cyl(church, 0.06, 0.08, 2.0, materials.dark, 0, 32.4, z, 8);
  const crossBar = box(church, 1.0, 0.07, 0.07, materials.dark, 0, 32.7, z);
  crossBar.rotation.z = 0.06;
}

/**
 * Rear / chevet + annexes.
 * Photo: semi-circular apse, secondary volumes with metal roofs,
 * smaller secondary turret, circular windows.
 */
function buildRear(): void {
  // Main apse mass (slightly rounded feel via multiple boxes + cone roof)
  box(church, 10.8, 4.2, 6.5, materials.stone, 0, 2.1, 21.2);
  box(church, 10.8, 3.6, 6.5, materials.cladding, 0, 4.2 + 1.8, 21.2);

  // Apse roof (polygonal approximation)
  const apseRoof = new THREE.Mesh(
    new THREE.ConeGeometry(6.2, 2.8, 10),
    materials.roof,
  );
  apseRoof.position.set(0, 9.0, 21.2);
  apseRoof.scale.set(1, 1, 0.72);
  apseRoof.castShadow = true;
  church.add(apseRoof);

  // Circular windows on apse
  for (const [x, z] of [[-3.2, 23.8], [3.2, 23.8], [0, 24.2]] as const) {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.55, 20), materials.glass);
    disc.position.set(x, 5.8, z);
    disc.rotation.y = x === 0 ? 0 : Math.sign(x) * 0.35;
    church.add(disc);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.07, 8, 20),
      materials.trim,
    );
    ring.position.copy(disc.position);
    ring.rotation.y = disc.rotation.y;
    church.add(ring);
  }

  // Side annex / sacristy (right when looking from rear)
  box(church, 6.2, 3.8, 5.5, materials.stone, 5.8, 1.9, 24.5);
  box(church, 6.2, 2.6, 5.5, materials.cladding, 5.8, 3.8 + 1.3, 24.5);
  const annexRoof = new THREE.Mesh(
    new THREE.ConeGeometry(4.0, 2.0, 4),
    materials.roof,
  );
  annexRoof.position.set(5.8, 6.6, 24.5);
  annexRoof.rotation.y = Math.PI / 4;
  annexRoof.castShadow = true;
  church.add(annexRoof);

  // Left rear volume
  box(church, 5.5, 3.6, 4.8, materials.stone, -5.2, 1.8, 23.8);
  box(church, 5.5, 2.4, 4.8, materials.cladding, -5.2, 3.6 + 1.2, 23.8);
  const leftRoof = new THREE.Mesh(
    new THREE.ConeGeometry(3.6, 1.8, 4),
    materials.roof,
  );
  leftRoof.position.set(-5.2, 6.2, 23.8);
  leftRoof.rotation.y = Math.PI / 4;
  church.add(leftRoof);

  // Secondary small turret (visible on rear and right flank photos)
  box(church, 2.4, 3.2, 2.4, materials.cladding, -3.5, 10.2, 18.5);
  cone(church, 1.35, 2.6, materials.roof, -3.5, 12.7, 18.5, 12);
  cyl(church, 0.05, 0.06, 1.4, materials.dark, -3.5, 14.3, 18.5, 6);

  // Another small roof feature near ridge (from flanc droit photo)
  cone(church, 0.9, 1.8, materials.roof, 4.2, 13.6, 12.0, 10);
}

/**
 * Site: ground, lawn, path, simple trees for scale.
 */
function buildSite(): void {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), materials.ground);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.05;
  ground.receiveShadow = true;
  scene.add(ground);

  const lawn = new THREE.Mesh(new THREE.BoxGeometry(48, 0.1, 72), materials.grass);
  lawn.position.set(0, 0.02, 4);
  lawn.receiveShadow = true;
  scene.add(lawn);

  // Front path
  const path = new THREE.Mesh(
    new THREE.BoxGeometry(4.0, 0.07, 14),
    new THREE.MeshStandardMaterial({ color: "#b5b3aa", roughness: 1 }),
  );
  path.position.set(0, 0.06, -23);
  scene.add(path);

  // Simple conifers for scale (positions approximate to photos)
  const trees: [number, number, number][] = [
    [-17, -6, 11],
    [16, -2, 14],
    [-20, 18, 9],
    [19, 22, 12],
    [14, 8, 10],
  ];
  for (const [x, z, h] of trees) {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.3, h * 0.28, 8),
      materials.dark,
    );
    trunk.position.set(x, h * 0.14, z);
    scene.add(trunk);
    const crown = new THREE.Mesh(
      new THREE.ConeGeometry(h * 0.26, h, 10),
      new THREE.MeshStandardMaterial({ color: "#2f453b", roughness: 1 }),
    );
    crown.position.set(x, h * 0.62, z);
    crown.castShadow = true;
    scene.add(crown);
  }
}

buildNave();
buildFacade();
buildTower();
buildRear();
buildSite();

/* -------------------------------------------------------------------------- */
/* Camera views & controls                                                    */
/* -------------------------------------------------------------------------- */

const target = new THREE.Vector3(0, 11, 1);
const views: Record<ViewName, { position: THREE.Vector3; target: THREE.Vector3; label: string }> = {
  front: {
    position: new THREE.Vector3(0, 13.5, -56),
    target: new THREE.Vector3(0, 13, -2),
    label: "FAÇADE PRINCIPALE",
  },
  left: {
    position: new THREE.Vector3(-50, 15, -4),
    target: new THREE.Vector3(0, 12, 2),
    label: "FLANC GAUCHE",
  },
  rear: {
    position: new THREE.Vector3(4, 14, 52),
    target: new THREE.Vector3(0, 9, 12),
    label: "FAÇADE ARRIÈRE · CHEVET",
  },
  aerial: {
    position: new THREE.Vector3(34, 58, -46),
    target: new THREE.Vector3(0, 8, 4),
    label: "VUE AÉRIENNE",
  },
};

let activeView: ViewName = "front";
let isDragging = false;
let previousX = 0;
let previousY = 0;
let spherical = new THREE.Spherical();
const offset = new THREE.Vector3();

function setView(view: ViewName): void {
  activeView = view;
  camera.position.copy(views[view].position);
  target.copy(views[view].target);
  camera.lookAt(target);
  offset.copy(camera.position).sub(target);
  spherical.setFromVector3(offset);
  document.querySelector("#view-name")!.textContent = views[view].label;
  document.querySelectorAll<HTMLButtonElement>(".view-button").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === view);
  });
}

renderer.domElement.addEventListener("pointerdown", (e: PointerEvent) => {
  isDragging = true;
  previousX = e.clientX;
  previousY = e.clientY;
  renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener("pointerup", () => { isDragging = false; });
renderer.domElement.addEventListener("pointercancel", () => { isDragging = false; });
renderer.domElement.addEventListener("pointermove", (e: PointerEvent) => {
  if (!isDragging) return;
  const dx = e.clientX - previousX;
  const dy = e.clientY - previousY;
  previousX = e.clientX;
  previousY = e.clientY;
  spherical.setFromVector3(camera.position.clone().sub(target));
  spherical.theta -= dx * 0.006;
  spherical.phi = THREE.MathUtils.clamp(spherical.phi + dy * 0.006, 0.12, Math.PI / 2.05);
  camera.position.copy(target).add(new THREE.Vector3().setFromSpherical(spherical));
  camera.lookAt(target);
});
renderer.domElement.addEventListener("wheel", (e: WheelEvent) => {
  e.preventDefault();
  const dir = camera.position.clone().sub(target);
  const next = THREE.MathUtils.clamp(dir.length() * (1 + e.deltaY * 0.001), 22, 110);
  camera.position.copy(target).add(dir.normalize().multiplyScalar(next));
}, { passive: false });

document.querySelectorAll<HTMLButtonElement>(".view-button").forEach((btn) => {
  btn.addEventListener("click", () => setView(btn.dataset.view as ViewName));
});
document.querySelector<HTMLButtonElement>("#reset-view")?.addEventListener("click", () => setView(activeView));

function resize(): void {
  const w = host.clientWidth;
  const h = host.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}
new ResizeObserver(resize).observe(host);
resize();

renderer.setAnimationLoop(() => renderer.render(scene, camera));
setView("front");
