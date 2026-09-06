/**
 * Module: antenna_supports — antenna yard frame from drawing 20-000047-01.
 * Built exclusively from nodes + members tables. No gabarit geometry.
 * Local origin: centre of triangular foot (per drawing section E-E).
 */

/* global THREE, CONFIRMED, UNITS, DimResolve, GeomBuild, ModuleMeta */

const AntennaSupportsModule = (() => {
  const dProfileW = DimResolve.resolve(CONFIRMED.latticeProfileWidth, null);
  const dProfileD = DimResolve.resolve(CONFIRMED.latticeProfileDepth, null);
  const dYardH = DimResolve.resolve(CONFIRMED.antennaYardOverallHeight, null);
  const dLowerH = DimResolve.resolve(CONFIRMED.antennaYardLowerNodeHeight, null);
  const dYardLen = DimResolve.resolve(CONFIRMED.antennaYardLength, null);
  const dFootSide = DimResolve.resolve(CONFIRMED.antennaYardFootTriangleSide, null);

  /**
   * Node table — fill from drawing 20-000047-01.
   * @type {Array<{id: string, x: number|null, y: number|null, z: number|null, src: string}>}
   */
  const nodes = [
    // { id: 'A1', x: null, y: null, z: null, src: '20-000047-01, section F-F' },
  ];

  /**
   * Member table — fill from drawing 20-000047-01.
   * @type {Array<{from: string, to: string, pos?: number, profile?: string, src: string}>}
   */
  const members = [
    // { from: 'A1', to: 'B1', pos: 3, profile: 'SHS60x60x4', src: '20-000047-01, section E-E' },
  ];

  const dimMap = {
    latticeProfileWidth: dProfileW,
    latticeProfileDepth: dProfileD,
    antennaYardOverallHeight: dYardH,
    antennaYardLowerNodeHeight: dLowerH,
    antennaYardLength: dYardLen,
    antennaYardFootTriangleSide: dFootSide,
  };

  const meta = {
    ...ModuleMeta.fromDimMap(dimMap),
    usedConstants: Object.keys(dimMap),
    notBuiltReason: nodes.length === 0 || members.length === 0
      ? 'nodes/members tables empty — awaiting coordinates from 20-000047-01'
      : undefined,
    displayStatus: nodes.length === 0 || members.length === 0 ? 'not_built' : undefined,
    displayText: nodes.length === 0 || members.length === 0
      ? 'not built — nodes/members tables empty'
      : undefined,
  };

  /**
   * @param {number} mm
   * @returns {number}
   */
  function scene(mm) {
    return mm * UNITS.MM_TO_SCENE;
  }

  /**
   * @returns {THREE.Group|null}
   */
  function build() {
    if (dProfileW.value === null) return null;
    if (!nodes.length || !members.length) return null;

    const grp = new THREE.Group();
    grp.name = 'ANTENNA_SUPPORTS';
    const tubeR = scene(dProfileW.value / 2);
    const nodeMap = new Map();

    nodes.forEach((n) => {
      if (n.x === null || n.y === null || n.z === null) return;
      nodeMap.set(n.id, new THREE.Vector3(scene(n.x), scene(n.y), scene(n.z)));
    });

    members.forEach((m) => {
      const a = nodeMap.get(m.from);
      const b = nodeMap.get(m.to);
      if (!a || !b) return;
      grp.add(GeomBuild.pipe(a, b, tubeR, ['confirmed']));
    });

    return grp.children.length > 0 ? grp : null;
  }

  return {
    name: 'antenna_supports',
    build,
    meta,
    partsList: [],
  };
})();
