"use strict";

// Scene globals
let renderer, scene, camera, controls;
let raycaster, pointer;

function setupScene() {
  const container = document.getElementById("viewport");

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d1117);

  // Camera: Z is up in this scene (marine convention)
  camera = new THREE.PerspectiveCamera(
    45, container.clientWidth / container.clientHeight, 0.5, 5000
  );
  camera.up.set(0, 0, 1);
  camera.position.set(230, -190, 120);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.target.set(SHIP.loa / 2, 0, SHIP.depth / 2);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.update();

  // Lighting
  scene.add(new THREE.AmbientLight(0xffffff, 0.65));
  const dir = new THREE.DirectionalLight(0xffffff, 0.8);
  dir.position.set(120, -200, 260);
  scene.add(dir);
  const dir2 = new THREE.DirectionalLight(0xffffff, 0.35);
  dir2.position.set(-150, 150, 120);
  scene.add(dir2);

  raycaster = new THREE.Raycaster();
  pointer = new THREE.Vector2();
}
