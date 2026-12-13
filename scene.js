import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

const BAKA = ['FML', 'FFL', 'AWJ', 'ENG', 'IND', 'JQ'];
const WEEKS = ['D0', 'D7', 'D14', 'D21', 'D28'];
const COLOR = window.PUYUH_COLOR || {};
const host = document.getElementById('scene3d');

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x05070f, 18, 40);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
camera.position.set(11, 10, 13);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
host.appendChild(renderer.domElement);

const labels = new CSS2DRenderer();
labels.domElement.style.cssText = 'position:absolute;top:0;left:0;pointer-events:none';
host.appendChild(labels.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.8;
controls.enableZoom = false;
controls.target.set(0, 2, 0);
controls.maxPolarAngle = Math.PI / 2.1;

scene.add(new THREE.AmbientLight(0x8899ff, 0.55));
const key = new THREE.DirectionalLight(0xffffff, 1.4);
key.position.set(8, 16, 6); key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 });
scene.add(key);
const rim = new THREE.PointLight(0x22d3ee, 40, 30); rim.position.set(-8, 6, -8); scene.add(rim);

const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.MeshStandardMaterial({ color: 0x0b1226, metalness: 0.6, roughness: 0.4 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const grid = new THREE.GridHelper(22, 22, 0x3355aa, 0x1a2550);
grid.position.y = 0.01; grid.material.opacity = 0.5; grid.material.transparent = true; scene.add(grid);

const GAP = 1.6, SIZE = 0.9, MAXH = 7;
const bars = [];
BAKA.forEach((b, i) => {
  const col = new THREE.Color(COLOR[b] || '#ffffff');
  WEEKS.forEach((w, j) => {
    const geo = new THREE.BoxGeometry(SIZE, 1, SIZE); geo.translate(0, 0.5, 0);
    const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.25, metalness: 0.3, roughness: 0.25, transparent: true, opacity: 0.92 });
    const m = new THREE.Mesh(geo, mat);
    m.position.set((i - (BAKA.length - 1) / 2) * GAP, 0, (j - (WEEKS.length - 1) / 2) * GAP);
    m.scale.y = 0.001; m.castShadow = true;
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25 }));
    m.add(edges);
    scene.add(m);
    bars.push({ m, b, j, target: 0.001, delay: (i + j) * 90 });
  });
  const el = document.createElement('div'); el.className = 'lbl'; el.textContent = b; el.style.color = COLOR[b];
  const lo = new CSS2DObject(el); lo.position.set((i - (BAKA.length - 1) / 2) * GAP, 0, ((WEEKS.length - 1) / 2 + 1) * GAP); scene.add(lo);
});
WEEKS.forEach((w, j) => {
  const el = document.createElement('div'); el.className = 'wk'; el.textContent = w;
  const lo = new CSS2DObject(el); lo.position.set(-((BAKA.length - 1) / 2 + 1) * GAP, 0, (j - (WEEKS.length - 1) / 2) * GAP); scene.add(lo);
});

// floating sparkles
const sp = new THREE.BufferGeometry();
const N = 300, pos = new Float32Array(N * 3);
for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 24; pos[i * 3 + 1] = Math.random() * 12; pos[i * 3 + 2] = (Math.random() - .5) * 24; }
sp.setAttribute('position', new THREE.BufferAttribute(pos, 3));
const sparkles = new THREE.Points(sp, new THREE.PointsMaterial({ color: 0x99ccff, size: 0.06, transparent: true, opacity: 0.7 }));
scene.add(sparkles);

let t0 = performance.now();
window.addEventListener('puyuh:data', (e) => {
  const U = e.detail.utama || [];
  let max = 1;
  U.forEach((r) => BAKA.forEach((b) => { const v = r.purata && r.purata[b]; if (v > max) max = v; }));
  t0 = performance.now();
  bars.forEach((o) => {
    const r = U[o.j]; const v = r && r.purata ? r.purata[o.b] : null;
    o.target = v ? Math.max(0.05, (v / max) * MAXH) : 0.001;
  });
});

function resize() {
  const w = host.clientWidth, h = host.clientHeight;
  renderer.setSize(w, h); labels.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(host); resize();

const clock = new THREE.Clock();
(function loop() {
  const t = clock.getElapsedTime(), now = performance.now();
  bars.forEach((o) => {
    if (now - t0 < o.delay) return;
    o.m.scale.y += (o.target - o.m.scale.y) * 0.06;
    o.m.material.emissiveIntensity = 0.2 + 0.15 * Math.sin(t * 2 + o.delay / 100);
  });
  sparkles.rotation.y = t * 0.03;
  sparkles.position.y = Math.sin(t * 0.5) * 0.3;
  controls.update();
  renderer.render(scene, camera);
  labels.render(scene, camera);
  requestAnimationFrame(loop);
})();

if (window.PUYUH_LAST) window.dispatchEvent(new CustomEvent('puyuh:data', { detail: window.PUYUH_LAST }));
