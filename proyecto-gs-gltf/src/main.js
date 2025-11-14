import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import * as GaussianSplats3D from '@mkkellogg/gaussian-splats-3d';

// ============================================================
// CONFIGURATION: MODEL PATHS
// ============================================================
// ⚠️ IMPORTANT: User will modify these paths according to their models
const SPLAT_MODEL_PATH = '/models/splat-model.ksplat';  // ← Change to your .ksplat or .ply model
const GLTF_MODEL_PATH = '/models/model.glb';            // ← Change to your .glb model

// ============================================================
// DOM ELEMENTS
// ============================================================
const container = document.getElementById('viewer-container');
const loader = document.getElementById('loader');
const statusText = document.getElementById('status');

// ============================================================
// SCENE SETUP
// ============================================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111111);

// Camera
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 2, 5);

// Renderer
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
container.appendChild(renderer.domElement);

// Orbit controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 1;
controls.maxDistance = 50;

console.log('✅ Three.js scene initialized');

// ============================================================
// LOAD GAUSSIAN SPLATTING MODEL
// ============================================================
statusText.textContent = 'Loading Gaussian Splatting model...';

const viewer = new GaussianSplats3D.Viewer({
  scene: scene,
  renderer: renderer,
  camera: camera,
  useBuiltInControls: false,  // We use manual OrbitControls
  sharedMemoryForWorkers: false
});

viewer.addSplatScene(SPLAT_MODEL_PATH, {
  progressiveLoad: false,
  streamView: true
})
.then(() => {
  console.log('✅ Gaussian Splatting model loaded');
  statusText.textContent = 'GS model loaded. Loading glTF...';
  viewer.start();

  // Load glTF model after GS
  loadGLTFModel();
})
.catch((error) => {
  console.error('❌ Error loading GS:', error);
  statusText.textContent = 'Error loading GS model';
  statusText.style.color = '#ef4444';
});

// ============================================================
// LOAD glTF/GLB MODEL
// ============================================================
function loadGLTFModel() {
  const gltfLoader = new GLTFLoader();

  // ⚠️ USER: Configuration for DRACO compression
  // Necessary for loading glTF models compressed with DRACO.
  // The decoder path is a CDN link to Google's Draco repository.
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
  gltfLoader.setDRACOLoader(dracoLoader);

  gltfLoader.load(
    GLTF_MODEL_PATH,
    (gltf) => {
      console.log('✅ glTF model loaded:', gltf);

      const gltfModel = gltf.scene;

      // ========================================
      // CONFIGURE POSITION AND SCALE
      // ⚠️ User will adjust these values
      // ========================================
      gltfModel.position.set(0, 0, 0);     // X, Y, Z
      gltfModel.scale.set(1, 1, 1);        // Uniform scale
      gltfModel.rotation.y = Math.PI / 4;  // Initial rotation (optional)

      scene.add(gltfModel);

      // If the model has animations
      if (gltf.animations && gltf.animations.length > 0) {
        const mixer = new THREE.AnimationMixer(gltfModel);
        const action = mixer.clipAction(gltf.animations[0]);
        action.play();

        // Save mixer to update in the loop
        scene.userData.mixer = mixer;
        console.log('🎬 glTF animation activated');
      }

      statusText.textContent = '✅ Complete scene loaded';
      statusText.style.color = '#4ade80';

      // Hide loader
      setTimeout(() => {
        loader.classList.add('hidden');
      }, 500);
    },
    (progress) => {
      const percent = Math.round((progress.loaded / progress.total) * 100);
      console.log(`Loading glTF: ${percent}%`);
    },
    (error) => {
      console.error('❌ Error loading glTF:', error);
      statusText.textContent = 'Error loading glTF model';
      statusText.style.color = '#ef4444';
    }
  );
}

// ============================================================
// RENDER LOOP
// ============================================================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  // Update controls
  controls.update();

  // Update glTF animations (if they exist)
  if (scene.userData.mixer) {
    const delta = clock.getDelta();
    scene.userData.mixer.update(delta);
  }

  // Render scene
  renderer.render(scene, camera);
}

animate();

// ============================================================
// RESPONSIVE: Adjust on window resize
// ============================================================
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

console.log('🚀 Viewer initialized correctly');
