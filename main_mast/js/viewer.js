/**
 * Main Mast 3D Viewer — scene setup, camera, controls, rendering, view presets.
 */

/* global THREE, MastBuilder, DxfExporter, PdfExporter */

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

  const BACKGROUND = 0xf0f0f0;
  const MAST_CENTER_Y = 5.0;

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
    perspCamera.position.set(12, 8, 12);
    perspCamera.lookAt(0, MAST_CENTER_Y, 0);

    const frustumSize = 18;
    orthoCamera = new THREE.OrthographicCamera(
      -frustumSize * aspect / 2, frustumSize * aspect / 2,
      frustumSize / 2, -frustumSize / 2,
      0.1, 200
    );
    orthoCamera.position.set(12, 8, 12);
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

    addDeckPlane();

    window.addEventListener('resize', onResize);
    setView('mid');
    animate();
  }

  function setupLighting() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0xc8d8e8, 0x8090a0, 0.4);
    scene.add(hemi);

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

  /* Ground plane and grid: 12 × 12 m (previous 30 × 30 shrunk 2.5×). */
  const GROUND_SIZE = 12;
  /* Axis scale: rulers extend to the mast height with 1-metre tick marks. */
  const AXIS_LENGTH = 11;

  function setupGrid() {
    const grid = new THREE.GridHelper(
      GROUND_SIZE,
      GROUND_SIZE,
      0xaaaaaa,
      0xdddddd
    );
    grid.position.y = -0.01;
    scene.add(grid);

    scene.add(buildAxisRulers(AXIS_LENGTH, 1));
  }

  /**
   * Coordinate-axis rulers rooted at the origin.
   * Each axis is a coloured line (X red, Y green, Z blue) with a small
   * perpendicular tick every `step` metres and a sprite label per tick.
   * @param {number} length axis length in metres
   * @param {number} step tick spacing in metres
   * @returns {THREE.Group}
   */
  function buildAxisRulers(length, step) {
    const grp = new THREE.Group();
    grp.name = 'axisRulers';
    grp.renderOrder = 999;

    const axes = [
      { dir: new THREE.Vector3(1, 0, 0), colour: 0xd83a3a, label: 'X' },
      { dir: new THREE.Vector3(0, 1, 0), colour: 0x3aa834, label: 'Y' },
      { dir: new THREE.Vector3(0, 0, 1), colour: 0x2f7ad8, label: 'Z' },
    ];

    /* Axis lines and tick marks (LineSegments per axis). */
    axes.forEach(({ dir, colour, label }) => {
      const points = [];
      points.push(new THREE.Vector3(0, 0, 0));
      points.push(dir.clone().multiplyScalar(length));

      /* Ticks: two orthogonal short bars per metre. */
      const ortho = pickOrthogonalPair(dir);
      const tickHalf = 0.12;
      for (let m = step; m <= length + 1e-6; m += step) {
        const centre = dir.clone().multiplyScalar(m);
        [ortho.a, ortho.b].forEach((o) => {
          points.push(centre.clone().addScaledVector(o, -tickHalf));
          points.push(centre.clone().addScaledVector(o, tickHalf));
        });
      }

      const geo = new THREE.BufferGeometry().setFromPoints(points);
      const mat = new THREE.LineBasicMaterial({
        color: colour,
        depthTest: false,
        transparent: true,
        opacity: 0.95,
      });
      const line = new THREE.LineSegments(geo, mat);
      grp.add(line);

      /* Sprite labels every metre. */
      for (let m = step; m <= length + 1e-6; m += step) {
        const centre = dir.clone().multiplyScalar(m);
        const offset = ortho.a.clone().multiplyScalar(0.22);
        const sprite = makeLabelSprite(`${m}`, colour);
        sprite.position.copy(centre).add(offset);
        grp.add(sprite);
      }

      /* Axis name sprite at the far end. */
      const nameSprite = makeLabelSprite(label, colour, 0.42);
      nameSprite.position.copy(dir.clone().multiplyScalar(length + 0.5));
      grp.add(nameSprite);
    });

    return grp;
  }

  /**
   * Two unit vectors orthogonal to `dir`, used to place tick bars visibly.
   * @param {THREE.Vector3} dir
   * @returns {{a: THREE.Vector3, b: THREE.Vector3}}
   */
  function pickOrthogonalPair(dir) {
    const abs = new THREE.Vector3(Math.abs(dir.x), Math.abs(dir.y), Math.abs(dir.z));
    const seed = abs.y < 0.9
      ? new THREE.Vector3(0, 1, 0)
      : new THREE.Vector3(1, 0, 0);
    const a = new THREE.Vector3().crossVectors(dir, seed).normalize();
    const b = new THREE.Vector3().crossVectors(dir, a).normalize();
    return { a, b };
  }

  /**
   * Canvas-backed text sprite used for axis labels.
   * @param {string} text
   * @param {number} colour hex colour for the label
   * @param {number} [scale] world-space height of the sprite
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
    texture.needsUpdate = true;
    const material = new THREE.SpriteMaterial({
      map: texture,
      depthTest: false,
      transparent: true,
    });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(scale, scale, scale);
    sprite.renderOrder = 1000;
    return sprite;
  }

  function addDeckPlane() {
    const geo = new THREE.PlaneGeometry(GROUND_SIZE, GROUND_SIZE);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xc0b8a8,
      roughness: 0.9,
      metalness: 0.1,
    });
    const plane = new THREE.Mesh(geo, mat);
    plane.rotation.x = -Math.PI / 2;
    plane.receiveShadow = true;
    scene.add(plane);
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
        perspCamera.position.set(0.15, 0.95, 3.6);
        target = new THREE.Vector3(0, 1.05, 0.15);
        break;
      case 'mid':
        activeCamera = perspCamera;
        perspCamera.position.set(2.8, 4.25, 2.1);
        target = new THREE.Vector3(0.55, 4.25, 0);
        break;
      case 'stern':
        activeCamera = perspCamera;
        perspCamera.position.set(0, 1.55, -6.4);
        target = new THREE.Vector3(0, 1.8, 0);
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
        /* 8 m platform + margin fits in 15 m visible (frustum 18 / zoom 1.2). */
        orthoCamera.zoom = 1.2;
        orthoCamera.position.set(0, dist + MAST_CENTER_Y, 0.01);
        break;
      case 'iso':
        activeCamera = perspCamera;
        perspCamera.position.set(12, 10, 12);
        break;
      case 'perspective':
      default:
        activeCamera = perspCamera;
        perspCamera.position.set(12, 8, 12);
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
   * Render an orthographic view to an offscreen canvas.
   * @param {'front'|'side'|'top'} view
   * @param {number} width
   * @param {number} height
   * @returns {HTMLCanvasElement}
   */
  function renderViewToCanvas(view, width, height) {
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

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    viewScene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
    dirLight.position.set(10, 20, 10);
    viewScene.add(dirLight);

    const clonedMast = mastGroup.clone();
    viewScene.add(clonedMast);

    offRenderer.render(viewScene, cam);

    const canvas = offRenderer.domElement;
    offRenderer.dispose();

    return canvas;
  }

  /**
   * @param {'front'|'side'|'top'} view
   * @returns {{lines: Array<{x1:number,y1:number,x2:number,y2:number}>}}
   */
  function projectEdgesForView(view) {
    const target = new THREE.Vector3(0, MAST_CENTER_Y, 0);
    const dist = 30;
    const frustumSize = 16;

    const cam = new THREE.OrthographicCamera(-frustumSize / 2, frustumSize / 2, frustumSize / 2, -frustumSize / 2, 0.1, 200);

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
    cam.updateMatrixWorld();

    const viewProjectionMatrix = new THREE.Matrix4();
    viewProjectionMatrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);

    const lines = [];

    mastGroup.updateMatrixWorld(true);
    mastGroup.traverse((child) => {
      if (!child.isMesh) return;

      const edgeGeo = new THREE.EdgesGeometry(child.geometry, 15);
      const positions = edgeGeo.attributes.position;

      for (let i = 0; i < positions.count; i += 2) {
        const p1 = new THREE.Vector3(positions.getX(i), positions.getY(i), positions.getZ(i));
        const p2 = new THREE.Vector3(positions.getX(i + 1), positions.getY(i + 1), positions.getZ(i + 1));

        p1.applyMatrix4(child.matrixWorld);
        p2.applyMatrix4(child.matrixWorld);

        p1.applyMatrix4(viewProjectionMatrix);
        p2.applyMatrix4(viewProjectionMatrix);

        lines.push({
          x1: p1.x * 100,
          y1: p1.y * 100,
          x2: p2.x * 100,
          y2: p2.y * 100,
        });
      }
    });

    return { lines };
  }

  function getRenderer() { return renderer; }
  function getScene() { return scene; }
  function getMastGroup() { return mastGroup; }

  /**
   * Toggle visibility of a scene-level object by its `name` (e.g. axis rulers).
   * @param {string} name
   * @returns {boolean|null} new visibility, or null if the object was not found
   */
  function toggleSceneObject(name) {
    const obj = scene.getObjectByName(name);
    if (!obj) return null;
    obj.visible = !obj.visible;
    return obj.visible;
  }

  return {
    init,
    setView,
    toggleOrtho,
    renderViewToCanvas,
    projectEdgesForView,
    getRenderer,
    getScene,
    getMastGroup,
    toggleSceneObject,
  };
})();
