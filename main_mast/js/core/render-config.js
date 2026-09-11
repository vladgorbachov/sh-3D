/**
 * Three.js mesh quality parameters — not physical dimensions.
 * Excluded from validate-sources Rule 1.
 */
/* global CONFIRMED */
const RENDER_CONFIG = {
  BUILD_ELEVATION_LIMIT_MM: CONFIRMED.mastOverallHeight, // derived from mastOverallHeight — nothing is built above the mast
  CYLINDER_RADIAL_SEGMENTS: 16, // derived from standard cylinder mesh quality
  CYLINDER_LOW_SEGMENTS: 8, // derived from low-detail cylinder mesh quality
  SPHERE_WIDTH_SEGMENTS: 24, // derived from standard sphere mesh quality
  SPHERE_HEIGHT_SEGMENTS: 16, // derived from standard sphere mesh quality
  TUBE_PATH_SEGMENTS: 24, // derived from standard tube path segments
  TUBE_RADIAL_SEGMENTS: 8, // derived from standard tube radial segments
  PROTECTOR_CURVE_SEGMENTS: 32, // derived from protector cross bar curve tessellation along swept tube path
  HOOP_CURVE_SEGMENTS: 24, // derived from cage hoop curve tessellation
};
