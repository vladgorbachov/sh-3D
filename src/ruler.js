"use strict";

// Ruler state
let rulerActive = false;
let rulerPoints = [];      // THREE.Vector3 picked points (max 2)
let rulerMarkers = [];     // marker meshes
let rulerLine = null;      // line between the two points
const SNAP_DISTANCE = 3.0; // metres: snap radius to envelope corners

// Drag vs click discrimination
let downX = 0, downY = 0, moved = false;

// --- Ruler ------------------------------------------------------------------
function setRuler(active) {
  rulerActive = active;
  controls.enableRotate = !active ? true : true; // keep orbit on drag; click measures
  document.getElementById("btnRuler").classList.toggle("on", active);
  document.getElementById("viewport").style.cursor = active ? "crosshair" : "grab";
}

function clearRuler() {
  rulerPoints = [];
  rulerMarkers.forEach(m => scene.remove(m));
  rulerMarkers = [];
  if (rulerLine) { scene.remove(rulerLine); rulerLine = null; }
  updateReadout();
}

function snapToCorner(p) {
  let best = null, bestD = SNAP_DISTANCE;
  for (const c of hullCorners) {
    const d = c.distanceTo(p);
    if (d < bestD) { bestD = d; best = c; }
  }
  return best ? best.clone() : p.clone();
}

function addRulerPoint(p) {
  if (rulerPoints.length >= 2) clearRuler();
  const snapped = snapToCorner(p);
  rulerPoints.push(snapped);

  const marker = new THREE.Mesh(
    new THREE.SphereGeometry(0.9, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffd166 })
  );
  marker.position.copy(snapped);
  scene.add(marker);
  rulerMarkers.push(marker);

  if (rulerPoints.length === 2) {
    rulerLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(rulerPoints),
      new THREE.LineBasicMaterial({ color: 0xffd166 })
    );
    scene.add(rulerLine);
  }
  updateReadout();
}

function updateReadout() {
  const el = document.getElementById("readout");
  if (rulerPoints.length === 0) {
    el.innerHTML = "Линейка выкл. — включите и кликните две точки на корпусе.";
    return;
  }
  const f = v => `${v.x.toFixed(2)}, ${v.y.toFixed(2)}, ${v.z.toFixed(2)}`;
  let html = `P1 (x,y,z): ${f(rulerPoints[0])} м`;
  if (rulerPoints.length === 2) {
    const a = rulerPoints[0], b = rulerPoints[1];
    const dL = Math.abs(b.x - a.x), dB = Math.abs(b.y - a.y), dH = Math.abs(b.z - a.z);
    const dist = a.distanceTo(b);
    html += `<br>P2 (x,y,z): ${f(b)} м`
      + `<br><span class="big">Расстояние: ${dist.toFixed(2)} м</span>`
      + `<br>ΔL: ${dL.toFixed(2)} м &nbsp; ΔB: ${dB.toFixed(2)} м &nbsp; ΔH: ${dH.toFixed(2)} м`;
  } else {
    html += `<br><span class="hint">Кликните вторую точку…</span>`;
  }
  el.innerHTML = html;
}

// --- Pointer handling (click vs drag) --------------------------------------
function onPointerDown(e) {
  downX = e.clientX; downY = e.clientY; moved = false;
}
function onPointerMove(e) {
  if (Math.abs(e.clientX - downX) > 4 || Math.abs(e.clientY - downY) > 4) moved = true;
}
function onPointerUp(e) {
  if (moved || !rulerActive) return; // a drag = orbit; ignore for ruler
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(rulerTargets, false);
  if (hits.length > 0) addRulerPoint(hits[0].point);
}

function wireRulerEvents() {
  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  renderer.domElement.addEventListener("pointermove", onPointerMove);
  renderer.domElement.addEventListener("pointerup", onPointerUp);
}
