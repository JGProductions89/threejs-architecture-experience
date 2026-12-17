import * as THREE from "three";
import "./style.css";

type ViewName = "front" | "left" | "rear" | "aerial";

const host = document.querySelector<HTMLDivElement>("#canvas-host");
if (!host) throw new Error("Élément #canvas-host introuvable.");

const scene = new THREE.Scene();
scene.background = new THREE.Color("#dce2e4");
scene.fog = new THREE.Fog("#dce2e4", 65, 145);

const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 250);
camera.position.set(17, 12, -38);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
host.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xeaf2ff, 0x6e675d, 2.0));
const sun = new THREE.DirectionalLight(0xfff4df, 3.0);
sun.position.set(-24, 36, -18);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -45;
sun.shadow.camera.right = 45;
sun.shadow.camera.top = 45;
sun.shadow.camera.bottom = -45;
scene.add(sun);

const materials = {
  stone: new THREE.MeshStandardMaterial({ color: "#45494a", roughness: 0.94 }),
  stoneAlt: new THREE.MeshStandardMaterial({ color: "#55595a", roughness: 0.92 }),
  trim: new THREE.MeshStandardMaterial({ color: "#d8d9d5", roughness: 0.76 }),
  roof: new THREE.MeshStandardMaterial({ color: "#8d9698", metalness: 0.58, roughness: 0.48 }),
  dark: new THREE.MeshStandardMaterial({ color: "#202629", roughness: 0.88 }),
  glass: new THREE.MeshStandardMaterial({ color: "#26343b", roughness: 0.3, metalness: 0.2 }),
  door: new THREE.MeshStandardMaterial({ color: "#292724", roughness: 0.84 }),
  ground: new THREE.MeshStandardMaterial({ color: "#a8aaa0", roughness: 1 }),
  grass: new THREE.MeshStandardMaterial({ color: "#65745b", roughness: 1 }),
};

const church = new THREE.Group();
scene.add(church);

function addBox(parent: THREE.Object3D, w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addCylinder(parent: THREE.Object3D, radiusTop: number, radiusBottom: number, height: number, material: THREE.Material, x: number, y: number, z: number, segments = 12): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

/** Builds a pointed arch opening with a pale stone surround and dark glazing. */
function addArchedWindow(parent: THREE.Object3D, x: number, y: number, z: number, width: number, height: number, rotationY = 0): void {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.rotation.y = rotationY;
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(-width / 2, height * 0.67);
  shape.quadraticCurveTo(-width / 2, height, 0, height);
  shape.quadraticCurveTo(width / 2, height, width / 2, height * 0.67);
  shape.lineTo(width / 2, 0);
  shape.closePath();
  const geometry = new THREE.ShapeGeometry(shape, 16);
  const glass = new THREE.Mesh(geometry, materials.glass);
  glass.position.z = 0.035;
  group.add(glass);
  const border = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-width / 2, 0, 0.07),
    new THREE.Vector3(-width / 2, height * 0.67, 0.07),
    new THREE.Vector3(0, height, 0.07),
    new THREE.Vector3(width / 2, height * 0.67, 0.07),
    new THREE.Vector3(width / 2, 0, 0.07),
  ]), new THREE.LineBasicMaterial({ color: "#e0e0dc" }));
  group.add(border);
  const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.045, height * 0.78, 0.06), materials.trim);
  mullion.position.set(0, height * 0.39, 0.085);
  group.add(mullion);
  parent.add(group);
}

function addRose(parent: THREE.Object3D, x: number, y: number, z: number, radius: number): void {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.085, 8, 32), materials.trim);
  ring.position.set(x, y, z);
  parent.add(ring);
  const center = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.72, 24), materials.glass);
  center.position.set(x, y, z + 0.025);
  parent.add(center);
  const cross = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.35, 0.055, 0.05), materials.trim);
  cross.position.set(x, y, z + 0.07);
  parent.add(cross);
  const vertical = new THREE.Mesh(new THREE.BoxGeometry(0.055, radius * 1.35, 0.05), materials.trim);
  vertical.position.set(x, y, z + 0.07);
  parent.add(vertical);
}

function addGableRoof(parent: THREE.Object3D, width: number, length: number, wallTop: number, ridgeHeight: number, z: number): void {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2 - 0.5, wallTop);
  shape.lineTo(0, ridgeHeight);
  shape.lineTo(width / 2 + 0.5, wallTop);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false });
  const roof = new THREE.Mesh(geometry, materials.roof);
  roof.position.z = z - length / 2;
  roof.castShadow = true;
  roof.receiveShadow = true;
  parent.add(roof);
  // Subtle longitudinal standing seams suggest sheet-metal roofing.
  for (let i = -5; i <= 5; i++) {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, length - 0.3), materials.trim);
    seam.position.set(i * 0.68, wallTop + (ridgeHeight - wallTop) * (1 - Math.abs(i) / 6) * 0.48, z);
    seam.castShadow = false;
    parent.add(seam);
  }
}

function buildNave(): void {
  const width = 15;
  const length = 32;
  const wallTop = 9.2;
  addBox(church, width, wallTop, length, materials.stone, 0, wallTop / 2, 2);
  addBox(church, width + 0.7, 0.55, length + 0.7, materials.dark, 0, 0.28, 2);
  addGableRoof(church, width, length + 1, wallTop, 13.4, 2);

  // Side elevations: repeated arched windows and pale masonry surrounds.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const z = -10.5 + i * 4.15;
      addArchedWindow(church, side * (width / 2 + 0.012), 2.25, z, 1.15, 3.25, side * Math.PI / 2);
      addBox(church, 0.12, 0.16, 1.42, materials.trim, side * (width / 2 + 0.08), 2.15, z);
    }
    // Round clerestory oculi below the roof edge.
    for (let i = 0; i < 7; i++) {
      const z = -10.5 + i * 4.15;
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), materials.glass);
      disc.position.set(side * (width / 2 + 0.025), 8.15, z);
      disc.rotation.y = side * Math.PI / 2;
      church.add(disc);
      const torus = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.07, 8, 24), materials.trim);
      torus.position.copy(disc.position);
      torus.rotation.y = side * Math.PI / 2;
      church.add(torus);
    }
  }
}

function buildFacade(): void {
  const z = -14.25;
  // Front transverse wall and projecting central bay.
  addBox(church, 15.2, 10.5, 1.1, materials.stone, 0, 5.25, z);
  addBox(church, 9.4, 11.4, 1.0, materials.stoneAlt, 0, 5.7, z - 0.55);
  addBox(church, 9.8, 0.34, 1.35, materials.trim, 0, 10.1, z - 0.55);

  // Three entrance bays.
  for (const x of [-4.5, 0, 4.5]) {
    addBox(church, 1.75, 3.2, 0.16, materials.trim, x, 1.65, z - 1.1);
    addBox(church, 1.38, 2.85, 0.18, materials.door, x, 1.48, z - 1.2);
    addBox(church, 0.045, 2.5, 0.04, materials.trim, x, 1.45, z - 1.32);
    addBox(church, 0.52, 0.055, 0.05, materials.trim, x, 1.2, z - 1.33);
  }

  // Tall central lancet window and paired upper windows.
  addArchedWindow(church, 0, 6.25, z - 1.13, 1.65, 4.15);
  for (const x of [-2.7, 2.7]) addArchedWindow(church, x, 6.1, z - 1.13, 1.0, 3.0);
  addRose(church, 0, 9.2, z - 1.22, 0.62);
  for (const x of [-6.0, 6.0]) {
    addArchedWindow(church, x, 4.2, z - 0.62, 0.95, 2.25);
    addRose(church, x, 8.5, z - 0.68, 0.42);
  }

  // Decorative horizontal bands and corner pilasters.
  for (const y of [3.8, 7.9, 10.65]) addBox(church, 15.3, 0.22, 0.22, materials.trim, 0, y, z - 0.7);
  for (const x of [-7.15, 7.15]) {
    addBox(church, 0.28, 10.2, 0.3, materials.trim, x, 5.1, z - 0.68);
    addCylinder(church, 0.18, 0.22, 1.1, materials.trim, x, 11.2, z - 0.65, 12);
    const turret = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.9, 12), materials.roof);
    turret.position.set(x, 12.65, z - 0.65);
    church.add(turret);
  }
}

function buildTower(): void {
  const z = -15.1;
  // Tower rises in progressively narrower masonry stages.
  addBox(church, 5.2, 4.2, 4.8, materials.stone, 0, 12.2, z);
  addBox(church, 4.55, 3.5, 4.35, materials.stoneAlt, 0, 16.0, z);
  addBox(church, 3.65, 4.0, 3.7, materials.stone, 0, 19.7, z);
  addBox(church, 3.05, 3.0, 3.15, materials.stoneAlt, 0, 23.15, z);

  for (const y of [10.25, 14.3, 17.8, 21.65, 24.65]) {
    const w = y < 15 ? 5.35 : y < 18 ? 4.7 : y < 22 ? 3.85 : 3.2;
    addBox(church, w, 0.22, w * 0.9, materials.trim, 0, y, z);
  }
  // Bell chamber openings on the front and side faces.
  for (const x of [-1.05, 1.05]) addArchedWindow(church, x, 21.9, z - 1.62, 0.72, 2.1);
  for (const side of [-1, 1]) {
    for (const x of [-1.05, 1.05]) addArchedWindow(church, side * 1.84, 21.9, z + x, 0.72, 2.1, side * Math.PI / 2);
  }

  // Open belfry cap and metal spire.
  addCylinder(church, 1.38, 1.65, 0.65, materials.trim, 0, 25.0, z, 16);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.38, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), materials.roof);
  dome.position.set(0, 25.3, z);
  church.add(dome);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.72, 5.2, 16), materials.roof);
  spire.position.set(0, 29.0, z);
  church.add(spire);
  addCylinder(church, 0.055, 0.075, 2.2, materials.dark, 0, 32.65, z, 8);
  const crossBar = addBox(church, 1.05, 0.07, 0.07, materials.dark, 0, 32.9, z);
  crossBar.rotation.z = 0.08;
}

function buildRear(): void {
  // Simplified sanctuary / apse massing, to be refined from a measured rear survey.
  addBox(church, 11.2, 7.8, 7.0, materials.stone, 0, 3.9, 21.0);
  const apseRoof = new THREE.Mesh(new THREE.ConeGeometry(6.0, 3.0, 12), materials.roof);
  apseRoof.position.set(0, 9.3, 21.0);
  apseRoof.scale.set(1, 1, 0.75);
  church.add(apseRoof);
  addBox(church, 8.4, 5.2, 4.2, materials.stoneAlt, 0, 2.6, 26.2);
  const annexRoof = new THREE.Mesh(new THREE.ConeGeometry(4.4, 2.2, 4), materials.roof);
  annexRoof.position.set(0, 6.2, 26.2);
  annexRoof.rotation.y = Math.PI / 4;
  church.add(annexRoof);
}

function buildSite(): void {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), materials.ground);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.08;
  ground.receiveShadow = true;
  scene.add(ground);

  const lawn = new THREE.Mesh(new THREE.BoxGeometry(42, 0.12, 64), materials.grass);
  lawn.position.set(0, 0, 4);
  lawn.receiveShadow = true;
  scene.add(lawn);
  const path = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 12), new THREE.MeshStandardMaterial({ color: "#b9b7ae", roughness: 1 }));
  path.position.set(0, 0.08, -25);
  scene.add(path);

  // Simple conifer silhouettes establish scale; replace with surveyed vegetation later.
  for (const [x, z, h] of [[-16, -7, 10], [15, -3, 13], [-19, 17, 9], [18, 20, 11]] as const) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, h * 0.28, 8), materials.dark);
    trunk.position.set(x, h * 0.14, z);
    scene.add(trunk);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(h * 0.27, h, 10), new THREE.MeshStandardMaterial({ color: "#344b40", roughness: 1 }));
    crown.position.set(x, h * 0.65, z);
    crown.castShadow = true;
    scene.add(crown);
  }
}

buildNave();
buildFacade();
buildTower();
buildRear();
buildSite();

const target = new THREE.Vector3(0, 12, 2);
const views: Record<ViewName, { position: THREE.Vector3; target: THREE.Vector3; label: string }> = {
  front: { position: new THREE.Vector3(0, 13, -55), target: new THREE.Vector3(0, 13, -1), label: "FAÇADE PRINCIPALE" },
  left: { position: new THREE.Vector3(-48, 14, -3), target: new THREE.Vector3(0, 12, 2), label: "FLANC GAUCHE" },
  rear: { position: new THREE.Vector3(0, 14, 48), target: new THREE.Vector3(0, 10, 10), label: "FAÇADE ARRIÈRE · CHEVET" },
  aerial: { position: new THREE.Vector3(31, 55, -48), target: new THREE.Vector3(0, 8, 3), label: "VUE AÉRIENNE" },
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
  document.querySelectorAll<HTMLButtonElement>(".view-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });
}

renderer.domElement.addEventListener("pointerdown", (event: PointerEvent) => {
  isDragging = true;
  previousX = event.clientX;
  previousY = event.clientY;
  renderer.domElement.setPointerCapture(event.pointerId);
});
renderer.domElement.addEventListener("pointerup", () => { isDragging = false; });
renderer.domElement.addEventListener("pointercancel", () => { isDragging = false; });
renderer.domElement.addEventListener("pointermove", (event: PointerEvent) => {
  if (!isDragging) return;
  const dx = event.clientX - previousX;
  const dy = event.clientY - previousY;
  previousX = event.clientX;
  previousY = event.clientY;
  spherical.setFromVector3(camera.position.clone().sub(target));
  spherical.theta -= dx * 0.006;
  spherical.phi = THREE.MathUtils.clamp(spherical.phi + dy * 0.006, 0.12, Math.PI / 2.02);
  camera.position.copy(target).add(new THREE.Vector3().setFromSpherical(spherical));
  camera.lookAt(target);
});
renderer.domElement.addEventListener("wheel", (event: WheelEvent) => {
  event.preventDefault();
  const direction = camera.position.clone().sub(target);
  const nextLength = THREE.MathUtils.clamp(direction.length() * (1 + event.deltaY * 0.001), 20, 105);
  camera.position.copy(target).add(direction.normalize().multiplyScalar(nextLength));
}, { passive: false });

document.querySelectorAll<HTMLButtonElement>(".view-button").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.view as ViewName));
});
document.querySelector<HTMLButtonElement>("#reset-view")?.addEventListener("click", () => setView(activeView));

function resize(): void {
  const width = host.clientWidth;
  const height = host.clientHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}
const resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(host);
resize();

renderer.setAnimationLoop(() => renderer.render(scene, camera));
setView("front");