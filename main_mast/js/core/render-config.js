/**
 * Three.js mesh quality parameters — not physical dimensions.
 * Excluded from validate-sources Rule 1.
 */
const RENDER_CONFIG = {
  BUILD_ELEVATION_LIMIT_MM: 7000, // derived from columnHeightToPlatform — work limit below platform
  CYLINDER_RADIAL_SEGMENTS: 16, // derived from standard cylinder mesh quality
  CYLINDER_LOW_SEGMENTS: 8, // derived from low-detail cylinder mesh quality
  SPHERE_WIDTH_SEGMENTS: 24, // derived from standard sphere mesh quality
  SPHERE_HEIGHT_SEGMENTS: 16, // derived from standard sphere mesh quality
  TUBE_PATH_SEGMENTS: 24, // derived from standard tube path segments
  TUBE_RADIAL_SEGMENTS: 8, // derived from standard tube radial segments
  PROTECTOR_CURVE_SEGMENTS: 32, // derived from protector cross bar curve tessellation along swept tube path
  HOOP_CURVE_SEGMENTS: 24, // derived from cage hoop curve tessellation
  DECK_LABEL_RULER_SIDEWAYS_OFFSET_MM: 2200, // derived from deck FWD/AFT/SB/PS label clearance from axis rulers
};
