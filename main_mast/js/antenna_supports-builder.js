/**
 * Module: antenna_supports — skeletal frame from drawing 20-000047-01.
 *
 * Local origin: foot of lattice (datum per drawing section E-E).
 * World placement uses antenna_supports.missing offsets when available;
 * until then the foot sits at column.heightToPlatform on the column axis.
 */

/* global THREE, MAST_DIM */

const AntennaSupportsBuilder = (() => {
  const D = MAST_DIM;

  /**
   * @param {number} mm
   * @returns {number}
   */
  function scene(mm) {
    return mm * D.sceneScale;
  }

  /**
   * @param {*} value
   * @returns {boolean}
   */
  function isMissing(value) {
    return value === D.MISSING || value === 'MISSING' || value == null;
  }

  /**
   * @param {THREE.Vector3} a
   * @param {THREE.Vector3} b
   * @param {number} radius scene units
   * @param {THREE.Material} mat
   * @returns {THREE.Mesh}
   */
  function pipeBetween(a, b, radius, mat) {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    if (len < 1e-9) {
      return new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 1e-6, 6), mat);
    }
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 8), mat);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return mesh;
  }

  /**
   * Equilateral triangle foot vertices in local XZ, Y = 0.
   * @param {number} sideMm
   * @returns {THREE.Vector3[]}
   */
  function footVertices(sideMm) {
    const h = Math.sqrt(3) / 2 * sideMm;
    return [
      new THREE.Vector3(0, 0, h * 2 / 3),
      new THREE.Vector3(-sideMm / 2, 0, -h / 3),
      new THREE.Vector3(sideMm / 2, 0, -h / 3),
    ];
  }

  /**
   * @param {THREE.Material} mat
   * @returns {THREE.Group}
   */
  function build(mat) {
    const grp = new THREE.Group();
    grp.name = 'antenna_supports';
    const A = D.antenna_supports;
    if (!A) {
      return grp;
    }

    const footElev = A.missing.footElevationAbovePlatformTop;
    const yFootMm = isMissing(footElev)
      ? D.column.heightToPlatform
      : D.column.heightToPlatform + footElev;

    const offX = isMissing(A.missing.footOffsetFromColumnAxisX) ? 0 : A.missing.footOffsetFromColumnAxisX;
    const offZ = isMissing(A.missing.footOffsetFromColumnAxisZ) ? 0 : A.missing.footOffsetFromColumnAxisZ;
    grp.position.set(scene(offX), scene(yFootMm), scene(offZ));

    const tubeR = scene(A.profile.width / 2);
    const side = A.footPlan.triangleSide;
    const feetLocal = footVertices(side).map((p) => new THREE.Vector3(scene(p.x), 0, scene(p.z)));

    const yTop = scene(A.heights.overall);
    const halfYard = A.upperYard.overallLength / 2;
    const yardEnds = [
      new THREE.Vector3(scene(-halfYard), yTop, 0),
      new THREE.Vector3(scene(halfYard), yTop, 0),
      new THREE.Vector3(0, yTop, feetLocal[0].z),
    ];

    feetLocal.forEach((foot, i) => {
      grp.add(pipeBetween(foot, yardEnds[i], tubeR, mat));
    });

    for (let i = 0; i < 3; i++) {
      grp.add(pipeBetween(feetLocal[i], feetLocal[(i + 1) % 3], tubeR, mat));
    }

    grp.add(pipeBetween(yardEnds[0], yardEnds[1], tubeR, mat));

    const yLower = scene(A.heights.toLowerNode);
    const tLower = A.heights.toLowerNode / A.heights.overall;
    const lowerRing = feetLocal.map((foot, i) => {
      return new THREE.Vector3().lerpVectors(foot, yardEnds[i], tLower);
    });
    lowerRing.forEach((p, i) => {
      grp.add(pipeBetween(p, lowerRing[(i + 1) % 3], tubeR, mat));
    });

    return grp;
  }

  return { build };
})();
