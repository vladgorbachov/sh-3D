/**
 * Main Mast 3D Viewer — scene setup, camera, controls, rendering, view presets.
 */

/* global THREE, MastBuilder, DxfExporter, PdfExporter, MAST_DIM, CONFIRMED, DRAFT, DRAFT_REGISTRY, RENDER_CONFIG */

const MastViewer = (() => {
  /** @type {THREE.WebGLRenderer} */
  let renderer;
  /** @type {THREE.Scene} */
  let scene;
  /** @type {THREE.PerspectiveCamera} */
  let perspCamera;
  /** @type {THREE.OrthographicCamera} */
  let orthoCamera;
  /** @type {THREE.Camera} */
  let activeCamera;
  /** @type {THREE.OrbitControls} */
  let controls;
  /** @type {THREE.Group} */
  let mastGroup;
  /** @type {boolean} */
  let useOrtho = false;

  /** @type {boolean} */
  let hideDraftVisible = false;

  const BACKGROUND = 0xf0f0f0;
  const SCENE_SCALE = MAST_DIM.sceneScale;
  const MAST_CENTER_Y = MAST_DIM.overall.totalHeight * SCENE_SCALE * 0.5;

  function mm(mmVal) {
    return mmVal * SCENE_SCALE;
  }

  function init() {
    const container = document.getElementById('viewport');

    renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    container.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    scene.background = new THREE.Color(BACKGROUND);
    scene.fog = new THREE.Fog(BACKGROUND, 40, 80);

    const aspect = container.clientWidth / container.clientHeight;
    perspCamera = new THREE.PerspectiveCamera(45, aspect, 0.1, 200);
    perspCamera.position.set(mm(12000), mm(8000), mm(12000));
    perspCamera.lookAt(0, MAST_CENTER_Y, 0);

    const frustumSize = 18;
    orthoCamera = new THREE.OrthographicCamera(
      -frustumSize * aspect / 2, frustumSize * aspect / 2,
      frustumSize / 2, -frustumSize / 2,
      0.1, 200
    );
    orthoCamera.position.set(mm(12000), mm(8000), mm(12000));
    orthoCamera.lookAt(0, MAST_CENTER_Y, 0);

    activeCamera = perspCamera;

    controls = new THREE.OrbitControls(activeCamera, renderer.domElement);
    controls.target.set(0, MAST_CENTER_Y, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.update();

    setupLighting();
    setupGrid();

    mastGroup = MastBuilder.build();
    mastGroup.updateMatrixWorld(true);
    scene.add(mastGroup);

    buildModuleStatusPanel();
    applyHideDraft();

    addDeckPlane();
    if (!MastBuilder.getSuppressedModules().includes('platform')) {
      addDeckOrientationMarkings();
    }

    window.addEventListener('resize', onResize);
    setView('mid');
    animate();
  }

  function setupLighting() {
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    scene.add(new THREE.HemisphereLight(0xc8d8e8, 0x8090a0, 0.4));

    const dir = new THREE.DirectionalLight(0xffffff, 0.8);
    dir.position.set(10, 20, 10);
    dir.castShadow = true;
    dir.shadow.mapSize.set(2048, 2048);
    dir.shadow.camera.left = -15;
    dir.shadow.camera.right = 15;
    dir.shadow.camera.top = 15;
    dir.shadow.camera.bottom = -15;
    scene.add(dir);

    const fill = new THREE.DirectionalLight(0xffffff, 0.3);
    fill.position.set(-8, 10, -8);
    scene.add(fill);
  }

  const GROUND_SIZE = mm(12000);
  const AXIS_LENGTH = MAST_DIM.overall.totalHeight * SCENE_SCALE;
  const AXIS_STEP = mm(1000);

  function setupGrid() {
    const grid = new THREE.GridHelper(GROUND_SIZE, GROUND_SIZE, 0xaaaaaa, 0xdddddd);
    grid.position.y = -0.01;
    scene.add(grid);
    const rulers = buildAxisRulers(AXIS_LENGTH, AXIS_STEP);
    rulers.add(buildDeckSideLabels(AXIS_LENGTH));
    scene.add(rulers);
  }

  /**
   * @param {number} length scene units — ruler extent in each direction from origin
   * @param {number} step scene units — tick spacing (unchanged from positive-only rulers)
   * @returns {THREE.Group}
   */
  function buildAxisRulers(length, step) {
    const grp = new THREE.Group();
    grp.name = 'axisRulers';
    grp.userData.viewerOnly = true;
    grp.renderOrder = 999;

    const axes = [
      { dir: new THREE.Vector3(1, 0, 0), colour: 0xd83a3a, label: 'X', bidirectional: true },
      { dir: new THREE.Vector3(0, 1, 0), colour: 0x3aa834, label: 'Y', bidirectional: false },
      { dir: new THREE.Vector3(0, 0, 1), colour: 0x2f7ad8, label: 'Z', bidirectional: true },
    ];

    axes.forEach(({ dir, colour, label, bidirectional }) => {
      const points = [];
      if (bidirectional) {
        points.push(dir.clone().multiplyScalar(-length));
        points.push(dir.clone().multiplyScalar(length));
      } else {
        points.push(new THREE.Vector3(0, 0, 0));
        points.push(dir.clone().multiplyScalar(length));
      }

      const ortho = pickOrthogonalPair(dir);
      const tickHalf = 0.12;
      const tickMultiples = [];
      for (let m = step; m <= length + 1e-6; m += step) {
        tickMultiples.push(m);
      }
      if (bidirectional) {
        for (let m = -step; m >= -length - 1e-6; m -= step) {
          tickMultiples.push(m);
        }
      }

      tickMultiples.forEach((m) => {
        const centre = dir.clone().multiplyScalar(m);
        [ortho.a, ortho.b].forEach((o) => {
          points.push(centre.clone().addScaledVector(o, -tickHalf));
          points.push(centre.clone().addScaledVector(o, tickHalf));
        });
      });

      const line = new THREE.LineSegments(
        new THREE.BufferGeometry().setFromPoints(points),
        new THREE.LineBasicMaterial({ color: colour, depthTest: false, transparent: true, opacity: 0.95 })
      );
      grp.add(line);

      tickMultiples.forEach((m) => {
        const centre = dir.clone().multiplyScalar(m);
        const offset = ortho.a.clone().multiplyScalar(mm(220));
        const labelText = m < 0 ? `-${Math.round(Math.abs(m))}` : `${Math.round(m)}`;
        const sprite = makeLabelSprite(labelText, colour);
        sprite.position.copy(centre).add(offset);
        grp.add(sprite);
      });

      const nameSprite = makeLabelSprite(label, colour, 0.42);
      nameSprite.position.copy(dir.clone().multiplyScalar(length + 0.5));
      grp.add(nameSprite);
    });

    return grp;
  }

  /**
   * Deck orientation labels at the outer ends of the X and Z rulers (viewer only).
   * @param {number} rulerLength scene units
   * @returns {THREE.Group}
   */
  function buildDeckSideLabels(rulerLength) {
    const grp = new THREE.Group();
    grp.name = 'deckSideLabels';
    grp.userData.viewerOnly = true;

    const deckY = mm(2);
    const labelOffset = rulerLength + mm(450);
    const sidewaysOffset = mm(RENDER_CONFIG.DECK_LABEL_RULER_SIDEWAYS_OFFSET_MM);
    const xColour = 0xd83a3a;
    const zColour = 0x2f7ad8;
    const labelSize = mm(900);

    const labels = [
      { text: 'FWD', colour: zColour, pos: new THREE.Vector3(sidewaysOffset, deckY, labelOffset) },
      { text: 'AFT', colour: zColour, pos: new THREE.Vector3(-sidewaysOffset, deckY, -labelOffset) },
      { text: 'SB', colour: xColour, pos: new THREE.Vector3(labelOffset, deckY, -sidewaysOffset) },
      { text: 'PS', colour: xColour, pos: new THREE.Vector3(-labelOffset, deckY, sidewaysOffset) },
    ];

    labels.forEach(({ text, colour, pos }) => {
      const label = makeDeckLabelPlane(text, colour, labelSize);
      label.position.copy(pos);
      grp.add(label);
    });

    return grp;
  }

  /**
   * @param {string} text
   * @param {number} colour
   * @param {number} sizeScene
   * @returns {THREE.Mesh}
   */
  function makeDeckLabelPlane(text, colour, sizeScene) {
    const canvasSize = 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvasSize;
    canvas.height = canvasSize;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvasSize, canvasSize);
    ctx.font = 'bold 120px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const hex = '#' + colour.toString(16).padStart(6, '0');
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.fillRect(0, 0, canvasSize, canvasSize);
    ctx.fillStyle = hex;
    ctx.fillText(text, canvasSize / 2, canvasSize / 2);

    const texture = new THREE.CanvasTexture(canvas);
    // flipY=false keeps canvas U aligned with world +X once the plane lies in XZ.
    texture.flipY = false;

    const geometry = new THREE.PlaneGeometry(sizeScene, sizeScene);
    const uv = geometry.attributes.uv;
    for (let i = 0; i < uv.count; i += 1) {
      uv.setY(i, 1 - uv.getY(i));
    }

    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshBasicMaterial({
        map: texture,
        depthTest: false,
        transparent: true,
        side: THREE.FrontSide,
      })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.renderOrder = 1000;
    mesh.userData.deckLabelText = text;
    return mesh;
  }

  /**
   * @param {THREE.Vector3} dir
   * @returns {{a: THREE.Vector3, b: THREE.Vector3}}
   */
  function pickOrthogonalPair(dir) {
    const abs = new THREE.Vector3(Math.abs(dir.x), Math.abs(dir.y), Math.abs(dir.z));
    const seed = abs.y < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const a = new THREE.Vector3().crossVectors(dir, seed).normalize();
    const b = new THREE.Vector3().crossVectors(dir, a).normalize();
    return { a, b };
  }

  /**
   * @param {string} text
   * @param {number} colour
   * @param {number} [scale]
   * @returns {THREE.Sprite}
   */
  function makeLabelSprite(text, colour, scale = 0.28) {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    ctx.font = 'bold 84px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const hex = '#' + colour.toString(16).padStart(6, '0');
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = hex;
    ctx.fillText(text, size / 2, size / 2);
    const texture = new THREE.CanvasTexture(canvas);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: texture, depthTest: false, transparent: true,
    }));
    sprite.scale.set(scale, scale, scale);
    sprite.renderOrder = 1000;
    return sprite;
  }

  /**
   * Apply draft visibility toggle to all tagged objects.
   */
  function applyHideDraft() {
    if (!mastGroup) return;
    mastGroup.traverse((child) => {
      if (child.userData && child.userData.source === 'draft') {
        child.visible = !hideDraftVisible;
      }
    });
  }

  /**
   * @returns {boolean}
   */
  function toggleHideDraft() {
    hideDraftVisible = !hideDraftVisible;
    applyHideDraft();
    return hideDraftVisible;
  }

  /**
   * Render always-visible module build status from module meta.
   */
  function buildModuleStatusPanel() {
    const list = document.getElementById('module-status-list');
    const summary = document.getElementById('module-status-summary-text');
    if (!list || !MastBuilder.getModules) return;

    list.innerHTML = '';

    const suppressed = MastBuilder.getSuppressedModules();
    const activeMods = MastBuilder.getActiveModules();
    const confirmedTotal = activeMods.reduce(
      (sum, mod) => sum + (mod.meta?.confirmedCount || 0),
      0
    );
    const draftTotal = activeMods.reduce(
      (sum, mod) => sum + (mod.meta?.draftCount || 0),
      0
    );

    if (summary) {
      summary.textContent = `confirmed: ${confirmedTotal} · draft: ${draftTotal}`;
    }

    MastBuilder.getModules().forEach((mod) => {
      const meta = mod.meta || {};
      const isSuppressed = suppressed.includes(mod.name);

      const li = document.createElement('li');
      li.className = isSuppressed ? 'status-suppressed' : `status-${meta.displayStatus || 'not_built'}`;

      const nameEl = document.createElement('span');
      nameEl.className = 'mod-name';
      nameEl.textContent = mod.name || 'unknown';

      const statusEl = document.createElement('span');
      statusEl.className = 'mod-status';
      statusEl.textContent = isSuppressed
        ? `suppressed (above ${RENDER_CONFIG.BUILD_ELEVATION_LIMIT_MM} mm limit)`
        : formatModuleStatus(meta);

      li.appendChild(nameEl);
      li.appendChild(statusEl);
      list.appendChild(li);
    });
  }

  /**
   * @returns {boolean}
   */
  function toggleModuleStatusPanel() {
    const panel = document.getElementById('module-status-panel');
    if (!panel) return false;
    panel.classList.toggle('expanded');
    return panel.classList.contains('expanded');
  }

  /**
   * @param {{displayStatus?: string, displayText?: string, status?: string, notBuilt?: string[], notBuiltReason?: string}} meta
   * @returns {string}
   */
  function formatModuleStatus(meta) {
    if (meta.displayText) {
      return meta.displayText;
    }
    if (meta.status === 'complete') {
      return 'complete';
    }
    if (meta.status === 'partial') {
      const parts = (meta.notBuilt || []).join(', ');
      return parts ? `partial — не построены: ${parts}` : 'partial';
    }
    if (meta.notBuiltReason) {
      return `not built — ${meta.notBuiltReason}`;
    }
    return 'not built';
  }

  function addDeckPlane() {
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(GROUND_SIZE, GROUND_SIZE),
      new THREE.MeshStandardMaterial({ color: 0xc0b8a8, roughness: 0.9, metalness: 0.1 })
    );
    plane.rotation.x = -Math.PI / 2;
    plane.receiveShadow = true;
    scene.add(plane);
  }

  /**
   * Platform TOP DECK elevation in mm above COMP BR DECK.
   * @returns {number|null}
   */
  function platformDeckTopYmm() {
    if (
      CONFIRMED.columnHeightToPlatform == null
      || DRAFT.platformSupportConeDropBelowDeck == null
      || DRAFT.platformDeckThickness == null
    ) {
      return null;
    }
    return CONFIRMED.columnHeightToPlatform
      + DRAFT.platformSupportConeDropBelowDeck
      + DRAFT.platformDeckThickness;
  }

  /**
   * Fore-aft and athwart orientation lines on platform deck (viewer only, not exported).
   */
  function addDeckOrientationMarkings() {
    const deckYmm = platformDeckTopYmm();
    if (deckYmm === null) return;

    const grp = new THREE.Group();
    grp.name = 'deckOrientation';
    grp.userData.viewerOnly = true;

    const halfX = CONFIRMED.platformWidthAthwart / 2;
    const halfZ = DRAFT.platformSpanForeAft / 2;
    const y = mm(deckYmm + 8);
    const lineColour = 0x1a4a8a;
    const mat = new THREE.LineBasicMaterial({
      color: lineColour,
      depthTest: true,
      transparent: true,
      opacity: 0.92,
    });

    const centrelinePts = [
      new THREE.Vector3(0, y, mm(-halfZ)),
      new THREE.Vector3(0, y, mm(halfZ)),
    ];
    grp.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(centrelinePts),
      mat
    ));

    const athwartPts = [
      new THREE.Vector3(mm(-halfX), y, 0),
      new THREE.Vector3(mm(halfX), y, 0),
    ];
    grp.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(athwartPts),
      mat
    ));

    const labelScale = 0.38;
    const labels = [
      { text: 'FWD', pos: new THREE.Vector3(0, y, mm(halfZ)) },
      { text: 'AFT', pos: new THREE.Vector3(0, y, mm(-halfZ)) },
      { text: 'PS', pos: new THREE.Vector3(mm(-halfX), y, 0) },
      { text: 'SB', pos: new THREE.Vector3(mm(halfX), y, 0) },
    ];
    labels.forEach(({ text, pos }) => {
      const sprite = makeLabelSprite(text, lineColour, labelScale);
      sprite.position.copy(pos);
      sprite.position.y += mm(120);
      grp.add(sprite);
    });

    scene.add(grp);
  }

  function onResize() {
    const container = document.getElementById('viewport');
    const w = container.clientWidth;
    const h = container.clientHeight;
    renderer.setSize(w, h);
    const aspect = w / h;
    perspCamera.aspect = aspect;
    perspCamera.updateProjectionMatrix();
    const frustumSize = 18;
    orthoCamera.left = -frustumSize * aspect / 2;
    orthoCamera.right = frustumSize * aspect / 2;
    orthoCamera.top = frustumSize / 2;
    orthoCamera.bottom = -frustumSize / 2;
    orthoCamera.updateProjectionMatrix();
  }

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, activeCamera);
  }

  /**
   * @param {'base'|'mid'|'stern'|'perspective'|'front'|'side'|'top'|'iso'} view
   */
  function setView(view) {
    let target = new THREE.Vector3(0, MAST_CENTER_Y, 0);
    const dist = 18;

    switch (view) {
      case 'base':
        activeCamera = perspCamera;
        perspCamera.position.set(mm(150), mm(950), mm(3600));
        target = new THREE.Vector3(0, mm(1050), mm(150));
        break;
      case 'mid':
        activeCamera = perspCamera;
        perspCamera.position.set(mm(2800), mm(4250), mm(2100));
        target = new THREE.Vector3(mm(550), mm(4250), 0);
        break;
      case 'stern':
        activeCamera = perspCamera;
        perspCamera.position.set(0, mm(1550), mm(-6400));
        target = new THREE.Vector3(0, mm(1800), 0);
        break;
      case 'front':
        activeCamera = orthoCamera;
        orthoCamera.zoom = 1;
        orthoCamera.position.set(0, MAST_CENTER_Y, dist);
        break;
      case 'side':
        activeCamera = orthoCamera;
        orthoCamera.zoom = 1;
        orthoCamera.position.set(dist, MAST_CENTER_Y, 0);
        break;
      case 'top':
        activeCamera = orthoCamera;
        orthoCamera.zoom = 1.2;
        orthoCamera.position.set(0, dist + MAST_CENTER_Y, 0.01);
        break;
      case 'iso':
        activeCamera = perspCamera;
        perspCamera.position.set(mm(12000), mm(10000), mm(12000));
        break;
      default:
        activeCamera = perspCamera;
        perspCamera.position.set(mm(12000), mm(8000), mm(12000));
        break;
    }

    activeCamera.lookAt(target);
    activeCamera.updateProjectionMatrix();
    controls.object = activeCamera;
    controls.target.copy(target);
    controls.update();
    useOrtho = (activeCamera === orthoCamera);
  }

  function toggleOrtho() {
    useOrtho = !useOrtho;
    if (useOrtho) {
      orthoCamera.position.copy(perspCamera.position);
      orthoCamera.quaternion.copy(perspCamera.quaternion);
      activeCamera = orthoCamera;
    } else {
      perspCamera.position.copy(orthoCamera.position);
      perspCamera.quaternion.copy(orthoCamera.quaternion);
      activeCamera = perspCamera;
    }
    controls.object = activeCamera;
    controls.update();
    return useOrtho;
  }

  /**
   * @param {'front'|'side'|'top'} view
   * @param {number} width
   * @param {number} height
   * @param {{excludeDraft?: boolean}} [options]
   * @returns {HTMLCanvasElement}
   */
  function renderViewToCanvas(view, width, height, options = {}) {
    const offRenderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    offRenderer.setSize(width, height);
    offRenderer.outputEncoding = THREE.sRGBEncoding;

    const aspect = width / height;
    const frustumSize = 16;
    const cam = new THREE.OrthographicCamera(
      -frustumSize * aspect / 2, frustumSize * aspect / 2,
      frustumSize / 2, -frustumSize / 2,
      0.1, 200
    );

    const target = new THREE.Vector3(0, MAST_CENTER_Y, 0);
    const dist = 30;

    switch (view) {
      case 'front':
        cam.position.set(0, MAST_CENTER_Y, dist);
        break;
      case 'side':
        cam.position.set(dist, MAST_CENTER_Y, 0);
        break;
      case 'top':
        cam.position.set(0, dist + MAST_CENTER_Y, 0.01);
        break;
    }

    cam.lookAt(target);
    cam.updateProjectionMatrix();

    const viewScene = new THREE.Scene();
    viewScene.background = new THREE.Color(0xffffff);
    viewScene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
    dirLight.position.set(10, 20, 10);
    viewScene.add(dirLight);
    const clonedMast = mastGroup.clone(true);
    if (options.excludeDraft) {
      clonedMast.traverse((child) => {
        if (child.userData && child.userData.source === 'draft') {
          child.visible = false;
        }
      });
    }
    viewScene.add(clonedMast);

    offRenderer.render(viewScene, cam);
    const canvas = offRenderer.domElement;
    offRenderer.dispose();
    return canvas;
  }

  function getRenderer() { return renderer; }
  function getScene() { return scene; }
  function getMastGroup() { return mastGroup; }

  /**
   * @param {string} name
   * @returns {boolean|null}
   */
  function toggleSceneObject(name) {
    const obj = scene.getObjectByName(name);
    if (!obj) return null;
    obj.visible = !obj.visible;
    return obj.visible;
  }

  /**
   * @param {string} layerName
   * @returns {boolean|null}
   */
  function toggleModule(layerName) {
    const mast = getMastGroup();
    if (!mast) return null;
    const child = mast.getObjectByName(layerName);
    if (!child) return null;
    child.visible = !child.visible;
    return child.visible;
  }

  return {
    init,
    setView,
    toggleOrtho,
    toggleHideDraft,
    toggleModuleStatusPanel,
    renderViewToCanvas,
    getRenderer,
    getScene,
    getMastGroup,
    toggleSceneObject,
    toggleModule,
  };
})();
