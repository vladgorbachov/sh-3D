/**
 * DXF exporter — orthographic 1:1 mm projection (no camera matrix).
 * Three views (front / side / top) in one file, separated along X.
 */

/* global THREE, MastViewer, MastBuilder, CONFIRMED, DRAFT_REGISTRY, UNITS, RENDER_CONFIG,
   COORDINATE_SYSTEM */

const DxfExporter = (() => {
  const MM_PER_SCENE_UNIT = UNITS.SCENE_TO_MM;
  const VIEW_GAP_MM = 1500;
  const TOLERANCE_MM = 1;
  const EXPECTED_COLUMN_DIA_MM = CONFIRMED.columnDiameter;
  const DRAFT_LAYER_COLOR = 4;
  const NOTES_LAYER_COLOR = 7;
  const STAMP_TEXT_HEIGHT = 250;
  const STAMP_LINE_SPACING = 320;

  const ALL_MODULE_LAYERS = [
    'BASE_CONE',
    'COLUMN',
    'LIGHT_TIERS',
    'CAGE_LADDER',
    'MAST_HOOPS',
    'CABLE_TRAY',
    'PLATFORM',
    'TOPMAST',
    'ANTENNA_SUPPORTS',
    'EQUIPMENT',
  ];

  const SUPPRESSED_LAYER_NAMES = new Set(
    MastBuilder.getSuppressedModules().map((name) => name.toUpperCase())
  );

  const MODULE_LAYERS = ALL_MODULE_LAYERS.filter((layer) => !SUPPRESSED_LAYER_NAMES.has(layer));

  const EXPORT_LAYERS = [
    ...MODULE_LAYERS.map((name, i) => ({ name, color: i + 1 })),
    ...MODULE_LAYERS.map((name) => ({ name: `${name}_DRAFT`, color: DRAFT_LAYER_COLOR })),
    { name: 'NOTES', color: NOTES_LAYER_COLOR },
  ];

  /**
   * @returns {number}
   */
  function countConfirmedDimensions() {
    return MastBuilder.getActiveModules().reduce(
      (sum, mod) => sum + (mod.meta?.confirmedCount || 0),
      0
    );
  }

  /**
   * @returns {number}
   */
  function countDraftDimensions() {
    return MastBuilder.getActiveModules().reduce(
      (sum, mod) => sum + (mod.meta?.draftCount || 0),
      0
    );
  }

  /**
   * @returns {string[]}
   */
  function buildNotesStampLines() {
    const lines = [
      'AS-BUILT MODEL — PARTIAL',
      `Confirmed dimensions: ${countConfirmedDimensions()}`,
      `Draft dimensions: ${countDraftDimensions()} — layers with _DRAFT suffix`,
      'Draft values are not measured. Do not use for fabrication.',
    ];
    const limit = RENDER_CONFIG.BUILD_ELEVATION_LIMIT_MM;
    if (limit != null && MastBuilder.getSuppressedModules().length > 0) {
      lines.push(`BUILD LIMITED TO ELEVATION ${limit} mm`);
      lines.push(
        `Suppressed: ${MastBuilder.getSuppressedModules().map((name) => name.toUpperCase()).join(', ')}`
      );
    }
    return lines;
  }

  /**
   * @param {THREE.Object3D} obj
   * @returns {boolean}
   */
  function isDraftObject(obj) {
    return obj.userData && obj.userData.source === 'draft';
  }

  /**
   * @param {THREE.Object3D} obj
   * @returns {boolean}
   */
  function isVisibleInHierarchy(obj) {
    let node = obj;
    while (node) {
      if (node.visible === false) {
        return false;
      }
      node = node.parent;
    }
    return true;
  }

  /**
   * @param {THREE.Object3D} obj
   * @returns {string}
   */
  function resolveModuleLayer(obj) {
    let node = obj;
    while (node) {
      if (MODULE_LAYERS.includes(node.name)) {
        return node.name;
      }
      node = node.parent;
    }
    return '0';
  }

  /**
   * @param {THREE.Object3D} obj
   * @returns {string}
   */
  function resolveExportLayer(obj) {
    const base = resolveModuleLayer(obj);
    if (base === '0') {
      return '0';
    }
    return isDraftObject(obj) ? `${base}_DRAFT` : base;
  }

  /**
   * @param {THREE.Vector3} v scene units
   * @returns {{x: number, y: number, z: number}}
   */
  function toMm(v) {
    const ship = COORDINATE_SYSTEM.threeMmToShipMm({
      x: v.x * MM_PER_SCENE_UNIT,
      y: v.y * MM_PER_SCENE_UNIT,
      z: v.z * MM_PER_SCENE_UNIT,
    });
    return ship;
  }

  /**
   * @param {THREE.Object3D} root
   * @returns {Array<{layer: string, ax: number, ay: number, bx: number, by: number}>}
   */
  function collectSegments(root) {
    /** @type {Array<{layer: string, ax: number, ay: number, az: number, bx: number, by: number, bz: number}>} */
    const segments = [];

    root.updateMatrixWorld(true);

    root.traverse((child) => {
      if (!isVisibleInHierarchy(child)) {
        return;
      }

      const layer = resolveExportLayer(child);

      if (child.isLine) {
        const pos = child.geometry.attributes.position;
        if (!pos) return;
        const matrix = child.matrixWorld;
        const step = 1;
        for (let i = 0; i < pos.count - 1; i += step) {
          const a = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(matrix);
          const b = new THREE.Vector3(pos.getX(i + 1), pos.getY(i + 1), pos.getZ(i + 1)).applyMatrix4(matrix);
          const am = toMm(a);
          const bm = toMm(b);
          segments.push({ layer, ax: am.x, ay: am.y, az: am.z, bx: bm.x, by: bm.y, bz: bm.z });
        }
        return;
      }

      if (child.isLineSegments) {
        const pos = child.geometry.attributes.position;
        if (!pos) return;
        const matrix = child.matrixWorld;
        for (let i = 0; i < pos.count - 1; i += 2) {
          const a = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(matrix);
          const b = new THREE.Vector3(pos.getX(i + 1), pos.getY(i + 1), pos.getZ(i + 1)).applyMatrix4(matrix);
          const am = toMm(a);
          const bm = toMm(b);
          segments.push({ layer, ax: am.x, ay: am.y, az: am.z, bx: bm.x, by: bm.y, bz: bm.z });
        }
        return;
      }

      if (child.isMesh && child.geometry) {
        const edges = new THREE.EdgesGeometry(child.geometry);
        const pos = edges.attributes.position;
        const matrix = child.matrixWorld;
        for (let i = 0; i < pos.count; i += 2) {
          const a = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(matrix);
          const b = new THREE.Vector3(pos.getX(i + 1), pos.getY(i + 1), pos.getZ(i + 1)).applyMatrix4(matrix);
          const am = toMm(a);
          const bm = toMm(b);
          segments.push({ layer, ax: am.x, ay: am.y, az: am.z, bx: bm.x, by: bm.y, bz: bm.z });
        }
        edges.dispose();
      }
    });

    return segments;
  }

  /**
   * @param {'front'|'side'|'top'} view
   * @param {{ax:number,ay:number,az:number,bx:number,by:number,bz:number}} seg mm
   * @returns {{ax:number,ay:number,bx:number,by:number}}
   */
  function projectSegment(view, seg) {
    switch (view) {
      /* Looking from the bow aft: starboard falls on the left of the sheet. */
      case 'front':
        return { ax: -seg.ay, ay: seg.az, bx: -seg.by, by: seg.bz };
      /* Looking from starboard: the bow points right. */
      case 'side':
        return { ax: seg.ax, ay: seg.az, bx: seg.bx, by: seg.bz };
      /* Plan: starboard to the right, bow up the sheet. */
      case 'top':
        return { ax: seg.ay, ay: seg.ax, bx: seg.by, by: seg.bx };
      default:
        return { ax: seg.ax, ay: seg.az, bx: seg.bx, by: seg.bz };
    }
  }

  /**
   * @param {Array<{ax:number,ay:number,bx:number,by:number}>} projected
   * @returns {{minX:number,maxX:number,minY:number,maxY:number}}
   */
  function bbox(projected) {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    projected.forEach((s) => {
      [s.ax, s.bx].forEach((x) => {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      });
      [s.ay, s.by].forEach((y) => {
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      });
    });
    return { minX, maxX, minY, maxY };
  }

  /**
   * @param {string} name
   * @param {number} color
   * @returns {string}
   */
  function dxfLayer(name, color) {
    return [
      '0', 'LAYER',
      '2', name,
      '70', '0',
      '62', String(color),
      '6', 'CONTINUOUS',
    ].join('\n') + '\n';
  }

  /**
   * @param {string} layer
   * @param {number} x1
   * @param {number} y1
   * @param {number} x2
   * @param {number} y2
   * @returns {string}
   */
  function dxfLine(layer, x1, y1, x2, y2) {
    const f = (n) => n.toFixed(6);
    return [
      '0', 'LINE',
      '8', layer,
      '10', f(x1), '20', f(y1), '30', '0.0',
      '11', f(x2), '21', f(y2), '31', '0.0',
    ].join('\n') + '\n';
  }

  /**
   * @param {string} layer
   * @param {string} text
   * @param {number} x
   * @param {number} y
   * @param {number} height
   * @returns {string}
   */
  function dxfText(layer, text, x, y, height) {
    const f = (n) => n.toFixed(6);
    return [
      '0', 'TEXT',
      '8', layer,
      '10', f(x), '20', f(y), '30', '0.0',
      '40', f(height),
      '1', text,
    ].join('\n') + '\n';
  }

  /**
   * @param {THREE.Object3D} mastGroup
   * @returns {string}
   */
  function generateFromGroup(mastGroup) {
    const raw = collectSegments(mastGroup);
    const views = ['front', 'side', 'top'];
    const offsets = { front: 0, side: 0, top: 0 };

    const projectedByView = {};
    views.forEach((view) => {
      projectedByView[view] = raw.map((seg) => ({
        layer: seg.layer,
        ...projectSegment(view, seg),
      }));
    });

    const frontBox = bbox(projectedByView.front);
    const sideBox = bbox(projectedByView.side);
    offsets.side = frontBox.maxX - frontBox.minX + VIEW_GAP_MM;
    offsets.top = offsets.side + (sideBox.maxX - sideBox.minX) + VIEW_GAP_MM;

    let entities = '';
    buildNotesStampLines().forEach((line, index) => {
      entities += dxfText(
        'NOTES',
        line,
        0,
        -index * STAMP_LINE_SPACING,
        STAMP_TEXT_HEIGHT
      );
    });

    views.forEach((view) => {
      const dx = offsets[view];
      projectedByView[view].forEach((s) => {
        entities += dxfLine(s.layer, s.ax + dx, s.ay, s.bx + dx, s.by);
      });
    });

    let layers = '';
    EXPORT_LAYERS.forEach(({ name, color }) => {
      layers += dxfLayer(name, color);
    });

    return [
      '0', 'SECTION', '2', 'HEADER',
      '9', '$ACADVER', '1', 'AC1009',
      '9', '$INSUNITS', '70', '4',
      '0', 'ENDSEC',
      '0', 'SECTION', '2', 'TABLES',
      '0', 'TABLE', '2', 'LAYER', '70', String(EXPORT_LAYERS.length),
      layers,
      '0', 'ENDTAB',
      '0', 'ENDSEC',
      '0', 'SECTION', '2', 'ENTITIES',
      entities,
      '0', 'ENDSEC',
      '0', 'EOF',
    ].join('\n') + '\n';
  }

  /**
   * @returns {string}
   */
  function generate() {
    const mastGroup = MastViewer.getMastGroup();
    if (!mastGroup) {
      throw new Error('Mast group not available — initialise viewer first');
    }
    return generateFromGroup(mastGroup);
  }

  function download() {
    const dxf = generate();
    const blob = new Blob([dxf], { type: 'application/dxf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'main_mast.dxf';
    a.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Measure COLUMN layer horizontal extent on front orthographic projection (mm).
   * @param {THREE.Object3D} mastGroup
   * @returns {{passed: boolean, measuredDiameter: number|null, expected: number, detail: string}}
   */
  function measureColumnFrontExtent(mastGroup) {
    const raw = collectSegments(mastGroup);
    const xs = [];
    raw.forEach((seg) => {
      if (seg.layer !== 'COLUMN') return;
      const p = projectSegment('front', seg);
      xs.push(p.ax, p.bx);
    });

    if (xs.length === 0) {
      return {
        passed: false,
        measuredDiameter: null,
        expected: EXPECTED_COLUMN_DIA_MM,
        detail: 'no COLUMN segments in scene',
      };
    }

    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const measured = maxX - minX;
    const passed = Math.abs(measured - EXPECTED_COLUMN_DIA_MM) <= TOLERANCE_MM;
    return {
      passed,
      measuredDiameter: measured,
      expected: EXPECTED_COLUMN_DIA_MM,
      detail: `front projection X=[${minX.toFixed(3)}, ${maxX.toFixed(3)}] mm from ${xs.length / 2} endpoint(s)`,
    };
  }

  /**
   * @param {string} dxfText
   * @param {number} sideViewOffsetX mm — X offset where side view begins
   * @returns {{passed: boolean, measuredDiameter: number|null, expected: number, detail: string}}
   */
  function verifyColumnDiameter(dxfText, sideViewOffsetX) {
    const lines = dxfText.split('\n');
    let minX = Infinity;
    let maxX = -Infinity;
    let count = 0;

    for (let i = 0; i < lines.length - 1; i++) {
      if (lines[i].trim() !== '0' || lines[i + 1].trim() !== 'LINE') continue;

      let layer = '';
      let x1 = null;
      let x2 = null;
      for (let j = i + 2; j < Math.min(i + 24, lines.length); j++) {
        const code = lines[j].trim();
        const val = lines[j + 1] ? lines[j + 1].trim() : '';
        if (code === '8') layer = val;
        if (code === '10') x1 = parseFloat(val);
        if (code === '11') x2 = parseFloat(val);
      }
      if (layer !== 'COLUMN') continue;
      if (x1 === null || x2 === null || Number.isNaN(x1) || Number.isNaN(x2)) continue;

      const maxCoord = Math.max(x1, x2);
      const minCoord = Math.min(x1, x2);
      if (maxCoord > sideViewOffsetX - VIEW_GAP_MM / 2) continue;

      [x1, x2].forEach((x) => {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      });
      count++;
    }

    if (count === 0 || !Number.isFinite(minX) || !Number.isFinite(maxX)) {
      return {
        passed: false,
        measuredDiameter: null,
        expected: EXPECTED_COLUMN_DIA_MM,
        detail: 'no COLUMN layer lines found on front view block in DXF',
      };
    }

    const measured = maxX - minX;
    const passed = Math.abs(measured - EXPECTED_COLUMN_DIA_MM) <= TOLERANCE_MM;
    return {
      passed,
      measuredDiameter: measured,
      expected: EXPECTED_COLUMN_DIA_MM,
      detail: `DXF front block: ${count} COLUMN edge(s), X=[${minX.toFixed(3)}, ${maxX.toFixed(3)}] mm`,
    };
  }

  /**
   * @returns {{passed: boolean, measuredDiameter: number|null, expected: number, detail: string, dxfDetail: string}}
   */
  function runVerification() {
    const mastGroup = MastViewer.getMastGroup();
    if (!mastGroup) {
      throw new Error('Mast group not available — initialise viewer first');
    }

    const geometry = measureColumnFrontExtent(mastGroup);
    const raw = collectSegments(mastGroup);
    const frontProjected = raw.map((seg) => projectSegment('front', seg));
    const frontBox = bbox(frontProjected);
    const sideOffset = frontBox.maxX - frontBox.minX + VIEW_GAP_MM;
    const dxf = generateFromGroup(mastGroup);
    const dxfCheck = verifyColumnDiameter(dxf, sideOffset);

    return {
      passed: geometry.passed && dxfCheck.passed,
      measuredDiameter: geometry.measuredDiameter,
      expected: EXPECTED_COLUMN_DIA_MM,
      detail: geometry.detail,
      dxfDetail: dxfCheck.detail,
      dxfPassed: dxfCheck.passed,
      dxfMeasured: dxfCheck.measuredDiameter,
    };
  }

  return {
    generate,
    generateFromGroup,
    download,
    verifyColumnDiameter,
    measureColumnFrontExtent,
    runVerification,
    buildNotesStampLines,
    countConfirmedDimensions,
    countDraftDimensions,
  };
})();
