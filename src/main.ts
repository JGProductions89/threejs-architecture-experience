import * as THREE from "three";
import "./style.css";
import { createChurchMaterials } from "./materials";
import { buildChurch } from "./church";

type ViewName = "front" | "left" | "rear" | "aerial" | "ortho-front" | "ortho-left" | "ortho-right" | "ortho-rear";

const host = document.querySelector<HTMLDivElement>("#canvas-host");
if (!host) throw new Error("Élément #canvas-host introuvable.");

const scene = new THREE.Scene();
scene.background = new THREE.Color("#d6dde0");
scene.fog = new THREE.Fog("#d6dde0", 75, 170);

const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 300);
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
sun.shadow.camera.left = -55;
sun.shadow.camera.right = 55;
sun.shadow.camera.top = 55;
sun.shadow.camera.bottom = -55;
sun.shadow.bias = -0.0002;
scene.add(sun);

const fill = new THREE.DirectionalLight(0xc8d4e0, 0.55);
fill.position.set(18, 20, 25);
scene.add(fill);

const mats = createChurchMaterials();
buildChurch(scene, mats);

const target = new THREE.Vector3(0, 11, 1);

const perspectiveViews: Record<"front" | "left" | "rear" | "aerial", { position: THREE.Vector3; target: THREE.Vector3; label: string }> = {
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

function makeOrtho(left: number, right: number, top: number, bottom: number): THREE.OrthographicCamera {
  return new THREE.OrthographicCamera(left, right, top, bottom, 0.1, 200);
}

const orthoCams = {
  "ortho-front": (() => {
    const c = makeOrtho(-18, 18, 28, -2);
    c.position.set(0, 12, -60);
    c.lookAt(0, 12, 0);
    return c;
  })(),
  "ortho-left": (() => {
    const c = makeOrtho(-28, 28, 28, -2);
    c.position.set(-60, 12, 2);
    c.lookAt(0, 12, 2);
    return c;
  })(),
  "ortho-right": (() => {
    const c = makeOrtho(-28, 28, 28, -2);
    c.position.set(60, 12, 2);
    c.lookAt(0, 12, 2);
    return c;
  })(),
  "ortho-rear": (() => {
    const c = makeOrtho(-18, 18, 28, -2);
    c.position.set(0, 12, 60);
    c.lookAt(0, 12, 0);
    return c;
  })(),
};

const orthoLabels: Record<string, string> = {
  "ortho-front": "ORTHO · FAÇADE",
  "ortho-left": "ORTHO · FLANC GAUCHE",
  "ortho-right": "ORTHO · FLANC DROIT",
  "ortho-rear": "ORTHO · CHEVET",
};

let activeView: ViewName = "front";
let activeCamera: THREE.Camera = camera;
let isDragging = false;
let previousX = 0;
let previousY = 0;
let spherical = new THREE.Spherical();

function setView(view: ViewName): void {
  activeView = view;

  if (view in orthoCams) {
    activeCamera = orthoCams[view as keyof typeof orthoCams];
    document.querySelector("#view-name")!.textContent = orthoLabels[view];
  } else {
    activeCamera = camera;
    const v = perspectiveViews[view as keyof typeof perspectiveViews];
    camera.position.copy(v.position);
    target.copy(v.target);
    camera.lookAt(target);
    spherical.setFromVector3(camera.position.clone().sub(target));
    document.querySelector("#view-name")!.textContent = v.label;
  }

  document.querySelectorAll<HTMLButtonElement>(".view-button").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === view);
  });
}

renderer.domElement.addEventListener("pointerdown", (e: PointerEvent) => {
  if (activeCamera !== camera) return;
  isDragging = true;
  previousX = e.clientX;
  previousY = e.clientY;
  renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener("pointerup", () => { isDragging = false; });
renderer.domElement.addEventListener("pointercancel", () => { isDragging = false; });
renderer.domElement.addEventListener("pointermove", (e: PointerEvent) => {
  if (!isDragging || activeCamera !== camera) return;
  const dx = e.clientX - previousX;
  const dy = e.clientY - previousY;
  previousX = e.clientX;
  previousY = e.clientY;
  spherical.setFromVector3(camera.position.clone().sub(target));
  // Convention naturelle : glisser à droite = tourner à droite ; glisser vers le haut = monter la caméra
  spherical.theta += dx * 0.006;
  spherical.phi = THREE.MathUtils.clamp(spherical.phi - dy * 0.006, 0.12, Math.PI / 2.05);
  camera.position.copy(target).add(new THREE.Vector3().setFromSpherical(spherical));
  camera.lookAt(target);
});
renderer.domElement.addEventListener("wheel", (e: WheelEvent) => {
  if (activeCamera !== camera) return;
  e.preventDefault();
  const dir = camera.position.clone().sub(target);
  const next = THREE.MathUtils.clamp(dir.length() * (1 + e.deltaY * 0.001), 22, 115);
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
  const aspect = w / h;
  for (const cam of Object.values(orthoCams)) {
    const spanY = (cam.top - cam.bottom) / 2;
    const spanX = spanY * aspect;
    cam.left = -spanX;
    cam.right = spanX;
    cam.updateProjectionMatrix();
  }
  renderer.setSize(w, h);
}
new ResizeObserver(resize).observe(host);
resize();

renderer.setAnimationLoop(() => renderer.render(scene, activeCamera));
setView("front");
