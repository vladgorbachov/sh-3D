# PROMPT 53 — Field measurements, 9 September 2026

Read this entire prompt before doing anything.

## ABSOLUTE RULES FOR THIS TASK

1. This task is DATA ENTRY plus the geometry changes that follow directly
   from the new data. Nothing else.
2. Work through the sections in order. Report after each section.
3. Do NOT invent any value. Every number here came from the field.
4. Where a new value replaces an old one, DELETE the old one. Do not keep
   both. Do not average them.
5. Where a value moves from draft.js to confirmed.js, remove it from
   DRAFT_REGISTRY so it stops appearing on the measurement list.
6. Do NOT change the test harness except where this prompt says to.
7. Do NOT change the validator.
8. Frozen elements — protector shape, lantern bracket shape, unused bracket
   shape — keep their SHAPE. Their DIMENSIONS change per this data. Do not
   redesign them, only resize them.
9. If anything is unclear, STOP and ask. Do not guess.

Commit before you start. Report the hash.

---

## SECTION 1 — COLUMN DIAMETER

Measured: column circumference = 1660 mm.

Store the circumference as the confirmed value and DERIVE the diameter from
it. The circumference is what was actually measured; the diameter is not.

  columnCircumference: 1660
    // src: field measurement 2026-09-09 — tape around the column

  columnDiameter = columnCircumference / PI     // derived, = 528.4 mm

Delete the old confirmed columnDiameter: 500.

This changes the column radius from 250 to 264.2 mm. Every element attached
to the column shifts outward accordingly. That is expected. Report which
modules moved.

---

## SECTION 2 — BASE GUSSETS

Measured:
  base along the deck        900   (unchanged, already confirmed)
  vertical height           1980
  diagonal (sloping edge)   2200   (unchanged, already confirmed)

The vertical height was previously DERIVED as sqrt(2200^2 - 900^2) = 2007.5.
It is now MEASURED as 1980. The measurement wins.

  gussetHeight: 1980
    // src: field measurement 2026-09-09 — vertical height at the column

Remove the sqrt derivation. Note in a comment that the derived value was
2007.5 and the measured value is 1980, a difference of 27.5 mm.

### New element — gusset top flange

Along the full length of the sloping diagonal edge of each gusset there is a
flat steel plate, 100 mm wide, forming a T in section with the gusset plate.

  gussetTopFlangeWidth: 100
    // src: field measurement 2026-09-09 — flange plate on the gusset
    //      sloping edge, full length, T section

Flange thickness goes in draft.js with a // DRAFT: comment.

Build it on all four gussets.

---

## SECTION 3 — BASE STEPS, BOW SECTOR

Measured:
  step width across          320
  reach from column          200
  downward bend at the end    30
  elevations above deck      340, 680, 1020, 1380

The spacing is NOT uniform: 340, 340, 360. Do not store a base elevation
plus a pitch. Store the four elevations explicitly as a list.

  baseStepElevations: [340, 680, 1020, 1380]
    // src: field measurement 2026-09-09 — above TOP DECK, bottom to top
  baseStepWidth: 320
    // src: field measurement 2026-09-09
  baseStepReach: 200
    // src: field measurement 2026-09-09 — column surface to the step
  baseStepEndDrop: 30
    // src: field measurement 2026-09-09 — downward bend at the free end

Delete baseStepLowestElevation, baseStepVerticalSpacing and the old
baseStepWidth and baseStepReach from draft.js.

baseStepBarDiameter stays in draft.js, still unmeasured.

---

## SECTION 4 — UNUSED BRACKET, PORT SIDE

All previous dimensions are superseded. The SHAPE is unchanged.

Tube diameters were measured as circumferences. Store the circumference,
derive the diameter.

  unusedBracketMainTubeCircumference: 260
    // src: field measurement 2026-09-09
    // derived diameter = 82.8 mm
  unusedBracketMainTubeLength: 650
    // src: field measurement 2026-09-09 — column wall to cross tube
  unusedBracketCrossTubeLength: 280
    // src: field measurement 2026-09-09 — vertical tube at the outboard end
  unusedBracketBraceLength: 460
    // src: field measurement 2026-09-09 — diagonal support tube
  unusedBracketBraceCircumference: 150
    // src: field measurement 2026-09-09
    // derived diameter = 47.7 mm
  unusedBracketDiscDiameter: 180
    // src: field measurement 2026-09-09 — steel disc at each cross tube end

Delete the superseded values: unusedBracketMainTubeDiameter 50,
unusedBracketMainTubeLength 1000, unusedBracketCrossTubeLength 300,
unusedBracketDiscDiameter 175 in draft.js, unusedBracketBraceTubeDiameter
in draft.js.

The brace length is now measured, so its angle is DERIVED from the geometry
rather than assumed at 45 degrees. Compute it and report it. If it comes out
far from 45, say so — do not force it.

---

## SECTION 5 — COLLAR RINGS

Measured: pin length between the column and the ring = 160 mm.

Derive the ring diameter:

  collarRingDiameter = columnDiameter + 2 * collarPinLength

With columnDiameter 528.4, that gives 848.4 mm.

  collarPinLength: 160
    // src: field measurement 2026-09-09 — column surface to collar ring

Delete cageCollarRingDiameter 774 and cageCollarSpokeLength 137 from
draft.js. Both are now derived.

Report the derived ring diameter.

---

## SECTION 6 — PROTECTORS

Shape frozen. Dimensions replaced.

  protectorCentreStayLength: 600
    // src: field measurement 2026-09-09 — column to the cross bar,
    //      pointing forward
  protectorOverallWidth: 1150
    // src: field measurement 2026-09-09 — across the widest points
  protectorOuterBarLength: 2600
    // src: field measurement 2026-09-09 — total length of the outer bar
  protectorWeldSpacing: 400
    // src: field measurement 2026-09-09 — chord between the two weld
    //      points on the column

Delete protectorCentreStayLength 300 and protectorCurveControlDistance from
draft.js.

### Derive the weld azimuth

The two weld points sit 400 mm apart, measured as a chord on the column.
Compute their angular position from the bow direction:

  halfAngle = asin( (protectorWeldSpacing / 2) / columnRadius )

With radius 264.2 that gives about 49.2 degrees each side of the bow.

Delete protectorWeldAzimuthDeg if it exists. It is now derived.

### Fit the curve to the measured bar length

The outer bar is 2600 mm long in total. That is a hard constraint on the
curve shape, and it replaces guessing at a control distance.

Adjust the curve so the total swept path length of the outer bar comes to
2600 mm, within 20 mm, while:
  - the overall width stays 1150
  - the curve remains smooth, no corners
  - both ends land on the derived weld points

Report the achieved bar length and the achieved overall width.

### Possible conflict

protectorCrossBarStraightLength is confirmed at 700 mm. The new overall
width is 1150 mm. These can coexist: a 700 mm straight portion with the
curves flaring out to 1150 mm overall.

Check whether they do coexist in the built geometry. If the 700 mm straight
portion cannot be reconciled with a 1150 mm overall width and a 2600 mm bar
length, STOP and report the numbers. Do not silently drop one of them.

---

## SECTION 7 — CAGE

  cageDiameter: 710
    // src: field measurement 2026-09-09
  cageHoopStrapLength: 170
    // src: field measurement 2026-09-09 — horizontal strap from the hoop
    //      arc end forward to the ladder stile
  cageStripSpacings: [320, 210, 210, 210, 210, 320]
    // src: field measurement 2026-09-09 — arc gaps between vertical
    //      strips, measured from one arc end to the other; the 320 mm
    //      gaps are the ones adjacent to the ladder

Replace cageHoopStrapLength 100 with 170. Replace cageHoopArcRadius 479
with a value derived from cageDiameter. Delete cageDiameter equivalents
from draft.js.

Position the five vertical strips using the spacing list, not by even
division of the arc.

### Consistency check — report the numbers

The spacings sum to 1480 mm of arc. A 710 mm diameter circle has a
circumference of 2231 mm. That leaves 751 mm for the gap at the ladder.

The ladder is 400 mm wide plus two 170 mm straps, which is 740 mm.

751 against 740 is an 11 mm discrepancy. Report both computed values. If
they differ by more than 30 mm after the change, something is wrong and you
should stop and say so.

---

## SECTION 8 — NEW MODULE: CABLE TRAY

There is a cable tray running up the PORT side of the column that is not in
the model at all. Create a new module js/modules/cable-tray.js.

  cableTrayBottomElevation: 900
    // src: field measurement 2026-09-09 — deck to the bottom of the tray
  cableTrayWidth: 250
    // src: field measurement 2026-09-09
  cableTrayBracket1Length: 180
    // src: field measurement 2026-09-09 — points straight to port,
    //      horizontal
  cableTrayBracket2Length: 200
    // src: field measurement 2026-09-09 — rotated about 30 degrees aft
    //      of bracket 1
  cableTrayBracket2AngleAft: 30
    // src: field measurement 2026-09-09 — degrees aft from athwartships
  cableTrayTopReference: 'platform'
    // src: field measurement 2026-09-09 — the tray runs all the way up to
    //      the platform

The tray runs from 900 mm above the deck up to the platform. It is clipped
at BUILD_ELEVATION_LIMIT_MM like everything else.

Bracket spacing up the column, tray depth and material thickness are not
measured. Put them in draft.js with // DRAFT: comments.

Register the module in mast-builder.js, in the status panel, in the DXF
layer list and in solo.html.

---

## SECTION 9 — LANTERN BRACKETS

Shape frozen. Dimensions replaced.

  bracketAngleLength: 380
    // src: field measurement 2026-09-09 — column to the vertical strap
  bracketMainTubeCircumference: 260
    // src: field measurement 2026-09-09
    // derived diameter = 82.8 mm
  bracketBraceLength: 450
    // src: field measurement 2026-09-09 — diagonal tube from the column
  bracketBraceCircumference: 150
    // src: field measurement 2026-09-09
    // derived diameter = 47.7 mm
  bracketStrapTotalHeight: 520
    // src: field measurement 2026-09-09 — full vertical height of the
    //      flat strap
  bracketStrapAboveTube: 210
    // src: field measurement 2026-09-09 — strap height above the
    //      horizontal tube
  bracketStrapBelowTube: 230
    // src: field measurement 2026-09-09 — strap height below the
    //      horizontal tube
  bracketStrapWidth: 60
    // src: field measurement 2026-09-09
  bracketStrapThickness: 15
    // src: field measurement 2026-09-09
  bracketStrapReturnLength: 140
    // src: field measurement 2026-09-09 — horizontal return at each end
  bracketPlateSize: 160
    // src: field measurement 2026-09-09 — square lantern plate side

IMPORTANT — the horizontal member is a ROUND TUBE, not an angle profile.
Earlier descriptions called it an angle section. The measured circumference
confirms it is round. Change the cross-section and delete
bracketAngleLegSize and bracketAngleThickness from draft.js.

Delete the superseded values: bracketStrapWidth 35, bracketPlateSize 100,
bracketStrapHeight 700, bracketStrapReturnLength 230, bracketStrapThickness
6, bracketBraceTubeDiameter.

### Reconciliation to verify

210 above plus 230 below is 440, but the strap total is 520. The difference
of 80 mm is close to the tube diameter of 82.8 mm.

So the 210 and 230 are measured from the tube SURFACE, not from its axis:
210 + 82.8 + 230 = 522.8, against the measured 520.

Build it that way and report the computed total. If it does not land within
10 mm of 520, stop and report.

---

## SECTION 10 — ELEVATION CHAIN, REPLACED

The entire attachment elevation chain from prompt 30 is superseded. Delete
every gap constant from it: protector1AboveGussetTop, collar1AboveProtector1,
collar2AboveUnusedBracket, protector2AboveCollar2, collar3AboveBracketPair1,
protector3AboveCollar3, collar4AboveBracketPair2, and the unused and light
bracket gaps.

Store absolute elevations above TOP DECK instead. They were measured
directly.

  protectorElevations: [2000, 3200, 4200]
    // src: field measurement 2026-09-09 — above TOP DECK
  collarRingElevations: [2200, 3200, 4100, 5100]
    // src: field measurement 2026-09-09 — above TOP DECK

### New element — combined collar and protector at 3200

At 3200 mm the collar ring and a protector are ONE COMBINED assembly, not
two separate elements at the same height. See the field photograph.

  combinedCollarProtectorElevation: 3200
    // src: field measurement 2026-09-09 — collar ring and protector form
    //      a single combined assembly at this elevation

Build it as one assembly. Update the check that forbids a collar ring and a
protector sharing an elevation, so it permits this one case and only this
one.

### Cross-check that already passes

The topmost collar ring was given two ways: 1000 mm above the collar ring at
4100, and 900 mm above the protector at 4200. Both give 5100. Report that
this reconciles.

### Still missing

The lantern bracket pair elevations and the unused bracket elevation are NOT
in this measurement set. Keep them as they are and add an entry to
missing.js:

  "Measure the elevation above TOP DECK of: lantern bracket pair 1,
   lantern bracket pair 2, and the unused port bracket."

---

## SECTION 11 — PLATFORM UNDERSIDE

The platform is suppressed, but these were measured. Record them now so they
are not lost.

  platformOctagonDiagonalEdge: 2600
    // src: field measurement 2026-09-09 — sloping edge of the octagon,
    //      each side
  platformOctagonBowFlat: 300
    // src: field measurement 2026-09-09 — short flat edge at the bow
  platformWingProjection: 1000
    // src: field measurement 2026-09-09 — outboard wing extension

Do not build anything. The platform stays suppressed.

---

## SECTION 12 — UPDATE THE TESTS

Add or update these tests in the harness:

  D9: base step count is 4, at the measured elevations.
  D10: cable tray module exists and is built.
  B6: the combined collar and protector assembly exists at exactly one
      elevation, 3200 mm.
  E6: no element attached to the column overlaps the column body after the
      diameter change.
  G1: derived column diameter is within 1 mm of circumference divided by PI.
  G2: derived collar ring diameter equals column diameter plus twice the
      pin length.
  G3: protector outer bar swept length is within 20 mm of 2600.
  G4: cage arc gap is within 30 mm of ladder width plus two strap lengths.

All existing tests must still pass.

---

## FINAL REPORT

1. Commit hash before starting.
2. Section by section: what you added, what you deleted, what you derived.
3. All derived values, with their numbers:
   column diameter, collar ring diameter, tube diameters, protector weld
   azimuth, protector bar length, cage arc gap, bracket strap total.
4. Any conflict you hit, with both numbers, unresolved.
5. Full geometry test output.
6. Validator exit code.
7. The new confirmed and draft counts per module.
8. How many entries were removed from the measurement list.
