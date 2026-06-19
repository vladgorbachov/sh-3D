"use strict";

// ---------------------------------------------------------------------------
// SEA HORSE - scaled 3D hull viewer (MVP iteration 1)
// Source of dimensions: ship particulars sheet "DP FPV SEAHORSE PCAP",
// IMO 8213744 (Deeprock C.V.). All metres are documented values.
// Coordinate frame (locked): origin at Aft Perpendicular (AP) x baseline (keel)
// x centreline (CL). Axes: X aft->fwd, Y CL->starboard, Z keel->up. 1 unit = 1 m.
// ---------------------------------------------------------------------------

// --- Documented principal dimensions (metres) ---
const SHIP = {
  name: "Seahorse",
  type: "DP Fall Pipe Vessel",
  imo: "8213744",
  loa: 162.0,    // length overall
  lpp: 153.2,    // length between perpendiculars
  beam: 38.0,    // breadth moulded
  depth: 9.0,    // depth moulded (baseline -> main deck at side)
  draft: 6.34    // summer draft above base
};
