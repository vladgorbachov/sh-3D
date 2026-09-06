"use strict";

function init() {
  setupScene();
  buildGrid();
  buildDimensionAnnotations();
  buildAxes();
  buildHull();
  buildWaterline();
  buildDeckPlanes();
  buildPerpendiculars();
  buildTopside();

  window.addEventListener("resize", onResize);
  wireRulerEvents();
  wireUI();
  updateLegend();
}

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

// Boot last, so all top-level let-bindings are initialised before init() runs.
init();
animate();
