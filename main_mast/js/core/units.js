/**
 * Single source for mm ↔ three.js scene unit conversion.
 * Model constants are millimetres; three.js scene coordinates are metres.
 */
const UNITS = {
  MM_TO_SCENE: 0.001, // derived from mm scene convention
  SCENE_TO_MM: 1000, // derived from mm scene convention
  GEOMETRY_EPSILON: 1e-9, // derived from zero-length geometry guard
};
