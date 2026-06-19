"use strict";

// --- UI wiring --------------------------------------------------------------
function wireUI() {
  document.getElementById("btnRuler").addEventListener("click", () => setRuler(!rulerActive));
  document.getElementById("btnClear").addEventListener("click", clearRuler);
  document.getElementById("btnReset").addEventListener("click", resetView);
  document.getElementById("btnWater").addEventListener("click", (ev) => {
    waterlineGroup.visible = !waterlineGroup.visible;
    ev.target.classList.toggle("on", waterlineGroup.visible);
  });
  document.getElementById("btnDecks").addEventListener("click", (ev) => {
    deckPlanesGroup.visible = !deckPlanesGroup.visible;
    ev.target.classList.toggle("on", deckPlanesGroup.visible);
  });
  document.getElementById("btnGrid").addEventListener("click", (ev) => {
    gridGroup.visible = !gridGroup.visible;
    ev.target.classList.toggle("on", gridGroup.visible);
  });
  document.getElementById("btnStructures").addEventListener("click", (ev) => {
    structuresGroup.visible = !structuresGroup.visible;
    ev.target.classList.toggle("on", structuresGroup.visible);
  });
  document.getElementById("btnThrusters").addEventListener("click", (ev) => {
    propulsionGroup.visible = !propulsionGroup.visible;
    ev.target.classList.toggle("on", propulsionGroup.visible);
  });
  document.getElementById("btnWater").classList.add("on");
  document.getElementById("btnDecks").classList.add("on");
  document.getElementById("btnGrid").classList.add("on");
  document.getElementById("btnStructures").classList.add("on");
  document.getElementById("btnThrusters").classList.add("on");
}

function resetView() {
  camera.position.set(230, -190, 120);
  controls.target.set(SHIP.loa / 2, 0, SHIP.depth / 2);
  controls.update();
}

function updateLegend() {
  document.getElementById("legend").innerHTML =
    `<b>${SHIP.name}</b> · IMO ${SHIP.imo}<br>`
    + `LOA ${SHIP.loa} · LPP ${SHIP.lpp} · B ${SHIP.beam} · D ${SHIP.depth} · T ${SHIP.draft} м<br>`
    + `<span class="hint">Stage 1 — схематический корпус по HULL (лофтинг, COARSE обводы). `
    + `Детализация — в следующих итерациях.</span>`;
  updateReadout();
}

function onResize() {
  const c = document.getElementById("viewport");
  camera.aspect = c.clientWidth / c.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(c.clientWidth, c.clientHeight);
}
