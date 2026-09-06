/**
 * Geometry builders with confirmed/draft source tagging.
 * Rendering uses one steel material; userData.source drives export and UI.
 */
/* global THREE, DimResolve, RENDER_CONFIG */

const GeomBuild = (() => {
  const STEEL_COLOR = 0xf2eee6; // derived from viewer steel palette
  const STEEL_ROUGHNESS = 0.55; // derived from viewer steel palette
  const STEEL_METALNESS = 0.45; // derived from viewer steel palette
  const WIRE_COLOR = 0x888888; // derived from viewer wireframe palette

  const steelMaterial = new THREE.MeshStandardMaterial({
    color: STEEL_COLOR,
    roughness: STEEL_ROUGHNESS,
    metalness: STEEL_METALNESS,
  });

  const lineMaterial = new THREE.LineBasicMaterial({ color: WIRE_COLOR });

  /**
   * @param {THREE.BufferGeometry} geometry
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @returns {THREE.Mesh}
   */
  function mesh(geometry, sources) {
    const source = DimResolve.mergeSource(sources);
    const obj = new THREE.Mesh(geometry, steelMaterial.clone());
    obj.userData.source = source;
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  /**
   * @param {THREE.BufferGeometry} geometry
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @returns {THREE.Line|THREE.LineSegments}
   */
  function line(geometry, sources) {
    const source = DimResolve.mergeSource(sources);
    const obj = new THREE.Line(geometry, lineMaterial.clone());
    obj.userData.source = source;
    return obj;
  }

  /**
   * @param {THREE.Object3D} obj
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @returns {THREE.Object3D}
   */
  function tag(obj, sources) {
    obj.userData.source = DimResolve.mergeSource(sources);
    return obj;
  }

  /**
   * @param {THREE.Vector3} a scene units
   * @param {THREE.Vector3} b scene units
   * @param {number} radius scene units
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @returns {THREE.Mesh}
   */
  function pipe(a, b, radius, sources) {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const tubeSegments = 8; // derived from pipe mesh quality
    const minLen = 1e-9; // derived from zero-length guard
    const midFactor = 0.5; // derived from midpoint factor

    const cyl = mesh(
      new THREE.CylinderGeometry(radius, radius, Math.max(len, minLen), tubeSegments),
      sources
    );
    if (len < minLen) {
      cyl.position.copy(a);
      return cyl;
    }
    cyl.position.copy(a).add(b).multiplyScalar(midFactor);
    cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return cyl;
  }

  /**
   * @returns {number|null}
   */
  function buildElevationLimitMm() {
    return RENDER_CONFIG.BUILD_ELEVATION_LIMIT_MM ?? null;
  }

  /**
   * Skip elements whose base elevation sits at or above the build limit.
   * @param {number} baseElevationMm
   * @returns {boolean}
   */
  function skipAboveLimitMm(baseElevationMm) {
    const limit = buildElevationLimitMm();
    if (limit == null) return false;
    return baseElevationMm >= limit;
  }

  /**
   * Clip a top elevation to the build limit without changing source constants.
   * @param {number} elevationMm
   * @returns {number}
   */
  function clipTopElevationMm(elevationMm) {
    const limit = buildElevationLimitMm();
    if (limit == null) return elevationMm;
    return Math.min(elevationMm, limit);
  }

  return {
    mesh,
    line,
    tag,
    pipe,
    steelMaterial,
    buildElevationLimitMm,
    skipAboveLimitMm,
    clipTopElevationMm,
  };
})();
