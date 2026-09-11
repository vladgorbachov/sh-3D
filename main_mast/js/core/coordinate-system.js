/**
 * The one and only coordinate system for the main mast model.
 * All side and axis decisions use this file — nowhere else.
 */
const COORDINATE_SYSTEM = (() => {
  const BOW_REFERENCE_POINT = Object.freeze({ x: 5, y: 0, z: 0 });
  const STERN_REFERENCE_POINT = Object.freeze({ x: -5, y: 0, z: 0 });
  const STARBOARD_REFERENCE_POINT = Object.freeze({ x: 0, y: 5, z: 0 });
  const PORT_REFERENCE_POINT = Object.freeze({ x: 0, y: -5, z: 0 });

  const AXIS_STATEMENT =
    'Axis X is the centreline of the ship (ДП): +X toward the bow (FWD), −X toward the stern (AFT). '
    + 'Axis Y is perpendicular to X: +Y is the right side of the ship (starboard), −Y is the left side (port). '
    + 'Axis Z is height: +Z is up; zero is at the intersection of X and Y; no geometry may have negative Z.';

  /**
   * @param {{ x: number, y: number, z: number }} point mm in ship coordinates
   * @returns {'bow'|'stern'}
   */
  function foreAftFromPoint(point) {
    if (point.x > 0) return 'bow';
    return 'stern';
  }

  /**
   * @param {{ x: number, y: number, z: number }} point mm in ship coordinates
   * @returns {'starboard'|'port'}
   */
  function athwartshipsFromPoint(point) {
    if (point.y > 0) return 'starboard';
    return 'port';
  }

  /**
   * @param {{ x: number, y: number, z: number }} point mm in ship coordinates
   * @returns {boolean}
   */
  function isZValid(point) {
    return point.z >= 0;
  }

  /**
   * Ship mm → three.js scene metres. Inverse of the mast-builder seam matrix.
   * @param {number} xMm
   * @param {number} yMm
   * @param {number} zMm
   * @param {number} mmToScene
   * @returns {{ x: number, y: number, z: number }}
   */
  function shipMmToThreeScene(xMm, yMm, zMm, mmToScene) {
    return {
      x: yMm * mmToScene,
      y: zMm * mmToScene,
      z: -xMm * mmToScene,
    };
  }

  /**
   * three.js scene mm → ship mm. Used by verification tools on world positions.
   * @param {{ x: number, y: number, z: number }} threeMm
   * @returns {{ x: number, y: number, z: number }}
   */
  function threeMmToShipMm(threeMm) {
    return {
      x: -threeMm.z,
      y: threeMm.x,
      z: threeMm.y,
    };
  }

  return {
    BOW_REFERENCE_POINT,
    STERN_REFERENCE_POINT,
    STARBOARD_REFERENCE_POINT,
    PORT_REFERENCE_POINT,
    AXIS_STATEMENT,
    foreAftFromPoint,
    athwartshipsFromPoint,
    isZValid,
    shipMmToThreeScene,
    threeMmToShipMm,
  };
})();
