/**
 * Mast assembly — imports modules, calls build(), adds non-null groups to scene.
 * No geometry logic here.
 * Coordinates: X starboard+, Y up, Z forward+.
 * Origin: column centreline at COMP BR DECK.
 */

/* global THREE, CONFIRMED, UNITS, RENDER_CONFIG, BaseConeModule, ColumnModule, LightTiersModule,
   CageLadderModule, MastHoopsModule, PlatformModule, TopmastModule, AntennaSupportsModule, EquipmentModule */

const MastBuilder = (() => {
  /** Restore full mast: set to []. */
  const SUPPRESSED_MODULES = [
    'platform',
    'topmast',
    'antenna_supports',
    'equipment',
  ];

  const MODULES = [
    BaseConeModule,
    ColumnModule,
    LightTiersModule,
    CageLadderModule,
    MastHoopsModule,
    PlatformModule,
    TopmastModule,
    AntennaSupportsModule,
    EquipmentModule,
  ];

  /**
   * @param {{ name?: string }} mod
   * @returns {boolean}
   */
  function isSuppressed(mod) {
    return SUPPRESSED_MODULES.includes(mod.name);
  }

  /**
   * @returns {THREE.Group}
   */
  function build() {
    const mast = new THREE.Group();
    mast.name = 'MainMast';

    MODULES.forEach((mod) => {
      if (isSuppressed(mod)) return;
      const grp = mod.build();
      if (grp) {
        mast.add(grp);
      }
    });

    return mast;
  }

  /**
   * @returns {typeof MODULES}
   */
  function getModules() {
    return MODULES;
  }

  /**
   * @returns {string[]}
   */
  function getSuppressedModules() {
    return [...SUPPRESSED_MODULES];
  }

  /**
   * @returns {typeof MODULES}
   */
  function getActiveModules() {
    return MODULES.filter((mod) => !isSuppressed(mod));
  }

  return { build, getModules, getSuppressedModules, getActiveModules };
})();

/** Bridge for viewer — scene scale and overall height */
const MAST_DIM = {
  sceneScale: UNITS.MM_TO_SCENE,
  overall: {
    totalHeight: Math.min(CONFIRMED.mastOverallHeight, RENDER_CONFIG.BUILD_ELEVATION_LIMIT_MM),
  },
};
