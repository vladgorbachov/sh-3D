/**
 * Main Mast 3D Viewer — scene setup, camera, controls, rendering, view presets.
 */

/* global THREE, MastBuilder, DxfExporter, PdfExporter, MAST_DIM, CONFIRMED, DRAFT, DRAFT_REGISTRY, RENDER_CONFIG, PlatformModule, COORDINATE_SYSTEM */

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

  /* Green/red follow the starboard/port navigation-light convention, cyan marks
     the fore-aft centreline and grey the vertical. */
  const STARBOARD_COLOUR = 0x1faa4b;
  const PORT_COLOUR = 0xd83a3a;
  const FORE_AFT_COLOUR = 0x22c3dc;
  const VERTICAL_COLOUR = 0xB026FF;
  const DECK_MARKING_LIFT_MM = 8; // derived from marking clearance above the deck plate
  const DECK_MARKING_LABEL_LIFT_MM = 120; // derived from label clearance above the marking

  const SCENE_SCALE = MAST_DIM.sceneScale;
  const MAST_CENTER_Y = MAST_DIM.overall.totalHeight * SCENE_SCALE * 0.5;

  function mm(mmVal) {
    return mmVal * SCENE_SCALE;
  }

  /**
   * Unit vector in three.js scene space for a ship axis half.
   * @param {'x'|'y'|'z'} axis
   * @param {1|-1} sign
   * @returns {THREE.Vector3}
   */
  function shipAxisUnit(axis, sign) {
    const xMm = axis === 'x' ? sign : 0;
    const yMm = axis === 'y' ? sign : 0;
    const zMm = axis === 'z' ? sign : 0;
    const p = COORDINATE_SYSTEM.shipMmToThreeScene(xMm, yMm, zMm, 1);
    return new THREE.Vector3(p.x, p.y, p.z).normalize();
  }

  /**
   * Ship coordinates in mm → three.js scene position.
   * @param {number} xMm
   * @param {number} yMm
   * @param {number} zMm
   * @returns {THREE.Vector3}
   */
  function shipPointScene(xMm, yMm, zMm) {
    const p = COORDINATE_SYSTEM.shipMmToThreeScene(xMm, yMm, zMm, SCENE_SCALE);
    return new THREE.Vector3(p.x, p.y, p.z);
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
   * Axis rulers from coordinate-system.js. X = centreline (FWD/AFT), Y = athwartships (SB/PS),
   * Z = height upward only.
   *
   * @param {number} length scene units — ruler extent in each direction from origin
   * @param {number} step scene units — tick spacing
   * @returns {THREE.Group}
   */
  function buildAxisRulers(length, step) {
    const grp = new THREE.Group();
    grp.name = 'axisRulers';
    grp.userData.viewerOnly = true;
    grp.renderOrder = 999;

    const axes = [
      {
        dir: shipAxisUnit('x', 1),
        label: 'X',
        bidirectional: true,
        positiveColour: FORE_AFT_COLOUR,
        negativeColour: FORE_AFT_COLOUR,
        endLabel: { positive: 'FWD', negative: 'AFT' },
      },
      {
        dir: shipAxisUnit('y', 1),
        label: 'Y',
        bidirectional: true,
        positiveColour: STARBOARD_COLOUR,
        negativeColour: PORT_COLOUR,
        endLabel: { positive: 'SB', negative: 'PS' },
      },
      {
        dir: shipAxisUnit('z', 1),
        label: 'Z',
        bidirectional: false,
        positiveColour: VERTICAL_COLOUR,
        negativeColour: VERTICAL_COLOUR,
        endLabel: null,
      },
    ];

    axes.forEach(({ dir, label, bidirectional, positiveColour, negativeColour, endLabel }) => {
      const ortho = pickOrthogonalPair(dir);
      const tickHalf = 0.12;
      const halves = bidirectional
        ? [{ sign: 1, colour: positiveColour }, { sign: -1, colour: negativeColour }]
        : [{ sign: 1, colour: positiveColour }];

      halves.forEach(({ sign, colour }) => {
        const points = [
          new THREE.Vector3(0, 0, 0),
          dir.clone().multiplyScalar(sign * length),
        ];

        const tickMultiples = [];
        for (let m = step; m <= length + 1e-6; m += step) {
          tickMultiples.push(sign * m);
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
      });

      const nameSprite = makeLabelSprite(label, positiveColour, 0.42);
      nameSprite.position.copy(dir.clone().multiplyScalar(length + 0.5));
      grp.add(nameSprite);

      if (endLabel) {
        const posEnd = makeLabelSprite(endLabel.positive, positiveColour, 0.32);
        posEnd.position.copy(dir.clone().multiplyScalar(length + mm(650)));
        grp.add(posEnd);
        if (bidirectional) {
          const negEnd = makeLabelSprite(endLabel.negative, negativeColour, 0.32);
          negEnd.position.copy(dir.clone().multiplyScalar(-length - mm(650)));
          grp.add(negEnd);
        }
      }
    });

    return grp;
  }

  /**
   * Deck orientation labels at the ends of the athwartships and fore-aft rulers (viewer only).
   * @param {number} rulerLength scene units
   * @returns {THREE.Group}
   */
  function buildDeckSideLabels(rulerLength) {
    const grp = new THREE.Group();
    grp.name = 'deckSideLabels';
    grp.userData.viewerOnly = true;

    const labelOffsetMm = rulerLength / SCENE_SCALE + 1100;
    const labelSize = mm(900);

    const labels = [
      {
        text: 'FWD',
        colour: FORE_AFT_COLOUR,
        pos: shipPointScene(labelOffsetMm, 0, 0),
        faceNormal: shipAxisUnit('x', -1),
      },
      {
        text: 'AFT',
        colour: FORE_AFT_COLOUR,
        pos: shipPointScene(-labelOffsetMm, 0, 0),
        faceNormal: shipAxisUnit('x', 1),
      },
      {
        text: 'SB',
        colour: STARBOARD_COLOUR,
        pos: shipPointScene(0, labelOffsetMm, 0),
        faceNormal: shipAxisUnit('y', -1),
      },
      {
        text: 'PS',
        colour: PORT_COLOUR,
        pos: shipPointScene(0, -labelOffsetMm, 0),
        faceNormal: shipAxisUnit('y', 1),
      },
    ];

    labels.forEach(({ text, colour, pos, faceNormal }) => {
      const label = makeDeckLabelPlane(text, colour, labelSize, faceNormal);
      label.position.copy(pos);
      grp.add(label);
    });

    return grp;
  }

  /**
   * @param {string} text
   * @param {number} colour
   * @param {number} sizeScene
   * @param {THREE.Vector3} faceNormal unit vector toward the column axis
   * @returns {THREE.Mesh}
   */
  function makeDeckLabelPlane(text, colour, sizeScene, faceNormal) {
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
    const geometry = new THREE.PlaneGeometry(sizeScene, sizeScene);
    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshBasicMaterial({
        map: texture,
        depthTest: false,
        transparent: true,
        side: THREE.FrontSide,
      })
    );
    const defaultNormal = new THREE.Vector3(0, 0, 1);
    mesh.quaternion.setFromUnitVectors(defaultNormal, faceNormal.clone().normalize());
    mesh.position.y = sizeScene / 2;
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
  function platformDeckTopZmm() {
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
    const deckZmm = platformDeckTopZmm();
    if (deckZmm === null) return;

    const grp = new THREE.Group();
    grp.name = 'deckOrientation';
    grp.userData.viewerOnly = true;

    const plan = PlatformModule.planGeometry();
    if (plan === null) return;
    const halfAthwart = plan.wingTipY;
    const bowEdge = plan.xBowEdge;
    const sternEdge = plan.xSternEdge;
    const markingZmm = deckZmm + DECK_MARKING_LIFT_MM;
    const lineColour = 0x1a4a8a;
    const mat = new THREE.LineBasicMaterial({
      color: lineColour,
      depthTest: true,
      transparent: true,
      opacity: 0.92,
    });

    const centrelinePts = [
      shipPointScene(sternEdge, 0, markingZmm),
      shipPointScene(bowEdge, 0, markingZmm),
    ];
    grp.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(centrelinePts),
      mat
    ));

    const athwartPts = [
      shipPointScene(0, -halfAthwart, markingZmm),
      shipPointScene(0, halfAthwart, markingZmm),
    ];
    grp.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(athwartPts),
      mat
    ));

    const labelScale = 0.38;
    const labels = [
      { text: 'FWD', pos: shipPointScene(bowEdge, 0, markingZmm) },
      { text: 'AFT', pos: shipPointScene(sternEdge, 0, markingZmm) },
      { text: 'PS', pos: shipPointScene(0, -halfAthwart, markingZmm) },
      { text: 'SB', pos: shipPointScene(0, halfAthwart, markingZmm) },
    ];
    labels.forEach(({ text, pos }) => {
      const sprite = makeLabelSprite(text, lineColour, labelScale);
      sprite.position.copy(pos);
      sprite.position.y += mm(DECK_MARKING_LABEL_LIFT_MM);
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

    perspCamera.up.set(0, 1, 0);
    orthoCamera.up.set(0, 1, 0);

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
        {
          const cam = COORDINATE_SYSTEM.shipMmToThreeScene(
            dist / SCENE_SCALE, 0, MAST_CENTER_Y / SCENE_SCALE, SCENE_SCALE
          );
          orthoCamera.position.set(cam.x, cam.y, cam.z);
        }
        break;
      case 'side':
        activeCamera = orthoCamera;
        orthoCamera.zoom = 1;
        {
          const cam = COORDINATE_SYSTEM.shipMmToThreeScene(
            0, dist / SCENE_SCALE, MAST_CENTER_Y / SCENE_SCALE, SCENE_SCALE
          );
          orthoCamera.position.set(cam.x, cam.y, cam.z);
        }
        break;
      case 'top':
        activeCamera = orthoCamera;
        orthoCamera.zoom = 1.2;
        {
          const cam = COORDINATE_SYSTEM.shipMmToThreeScene(
            0, 0, dist / SCENE_SCALE + MAST_CENTER_Y / SCENE_SCALE, SCENE_SCALE
          );
          orthoCamera.position.set(cam.x, cam.y, cam.z);
          orthoCamera.up.copy(shipAxisUnit('x', 1));
        }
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
        cam.position.set(0, dist + MAST_CENTER_Y, 0);
        /* AFT at the top of the sheet, FWD at the bottom, as on the plan sketch. */
        cam.up.set(0, 0, -1);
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
