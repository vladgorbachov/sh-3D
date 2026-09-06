/* ===========================================================================
 * Seahorse (IMO 8213744) - canonical vertical deck arrangement.
 * Bottom -> top, per the GA side view, with realistic deck-to-deck spacing
 * (~2.7-3.3 m). Frame: Z=0 baseline, +up. Units: metres.
 *
 * Ship-specific: the cargo holds sit ON the main deck (they are NOT inside the
 * hull). Structures (holds, FP tower, etc.) stand on the main deck.
 *
 * CONFIDENCE: EXACT from the anodes plan / moulded depth; COARSE for the
 * interior engine-room decks and the navigation deck.
 *
 * Top-level const (no ES modules; concatenated after hull-geometry.js).
 * ========================================================================= */

const DECKS = {
  lower_floor: 1.5,   // COARSE (tank top / engine-room floor; main engines stand here)
  second_deck: 5.2,   // COARSE (engine room, below the main deck)
  main:        9.0,   // EXACT  (moulded depth; continuous main deck)
  b:          12.3,   // EXACT  (forecastle + accommodation living, old & new)
  c:          14.8,   // EXACT  (old accom living; new accom roof = helideck "Winch only")
  bridge:     17.6,   // EXACT  (bridge / wheelhouse deck)
  navigation: 20.3    // COARSE (navigation deck = weather-deck roof of the bridge)
};
