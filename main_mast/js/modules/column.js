/**
 * Module: column — cylindrical mast trunk.
 */

/* global THREE, CONFIRMED, UNITS, DimResolve, GeomBuild, ModuleMeta */

const ColumnModule = (() => {
  const dDiameter = DimResolve.resolve(CONFIRMED.columnDiameter, null);
  const dHeight = DimResolve.resolve(CONFIRMED.columnHeightToPlatform, null);
  const RADIAL_SEGMENTS = 48; // derived from cylinder mesh quality

  const dimMap = {
    columnDiameter: dDiameter,
    columnHeightToPlatform: dHeight,
  };

  const meta = {
    ...ModuleMeta.fromDimMap(dimMap),
    usedConstants: ['columnDiameter', 'columnHeightToPlatform'],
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
    if (dDiameter.value === null || dHeight.value === null) return null;

    const grp = new THREE.Group();
    grp.name = 'COLUMN';
    const sources = [dDiameter.source, dHeight.source];
    const h = scene(GeomBuild.clipTopElevationMm(dHeight.value));
    const r = scene(dDiameter.value / 2);
    const mesh = GeomBuild.mesh(new THREE.CylinderGeometry(r, r, h, RADIAL_SEGMENTS), sources);
    /* CylinderGeometry runs along its own Y; the column axis is vertical, along ship Z. */
    mesh.rotation.x = Math.PI / 2;
    mesh.position.z = h / 2;
    grp.add(mesh);
    return grp;
  }

  return { name: 'column', build, meta };
})();
