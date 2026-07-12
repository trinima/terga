# Feature: CHEM: Lewis Dot Structure Visualization

**Description:** A programmatic SVG renderer that draws 2D Lewis dot structures — atomic symbols, bonds as lines, and lone pair electrons as dots.

**Priority:** High
**Tags:** Visualization, 2D, Chemistry
**Dependencies:** Feature 1

---

## PBI 1: Valence electron calculator

**Description:** As a developer, I need to calculate valence electrons and lone pairs per atom so that the Lewis dot renderer knows how many dots to draw.

**Acceptance Criteria:**
- Given an element's atomic number, function returns its valence electron count (main-group elements needed for early-phase molecules: H, C, N, O at minimum)
- Given an atom's valence electrons and its bonds (from the `Compound`/`Bond` model), function calculates remaining lone pairs
- Unit tests cover water, ammonia, and methane, matching known correct lone pair counts (e.g., oxygen in water has 2 lone pairs)

**Priority:** High
**Story Points:** 3
**Tags:** Data, Chemistry Logic
**Dependencies:** Feature 1

---

## PBI 2: 2D layout algorithm

**Description:** As a developer, I need a layout algorithm that positions atoms in 2D so that the Lewis structure resembles standard chemistry notation.

**Acceptance Criteria:**
- Algorithm positions a central atom and arranges bonded atoms around it based on bond count (2 = linear/bent, 3 = trigonal, 4 = tetrahedral-projected-to-2D)
- Positions are deterministic (same compound always lays out the same way)
- Layout output is a set of 2D (x, y) coordinates per atom, consumable by the SVG renderer
- Tested against water (bent), ammonia (trigonal pyramidal projected), and methane (tetrahedral projected)

**Priority:** High
**Story Points:** 5
**Tags:** Visualization, Algorithm
**Dependencies:** Feature 1

---

## PBI 3: SVG bond renderer

**Description:** As a user, I want to see bonds drawn as lines between atoms so that I can see how atoms are connected.

**Acceptance Criteria:**
- Single bonds render as one line between atom symbols
- Double bonds render as two parallel lines; triple bonds render as three parallel lines
- Bond lines connect to the edge of each atom's symbol/label, not its center point, so text isn't obscured
- Component accepts the 2D layout (PBI 2) and bond list, and renders correctly for single, double, and triple bond compounds

**Priority:** Medium
**Story Points:** 3
**Tags:** Visualization, SVG
**Dependencies:** PBI 2

---

## PBI 4: SVG lone pair renderer

**Description:** As a user, I want to see lone pair electrons drawn as dot pairs around an atom so that the full Lewis structure is accurate.

**Acceptance Criteria:**
- Each lone pair (from PBI 1's calculation) renders as two dots positioned near the atom, on the side(s) not occupied by a bond
- Dot pair placement avoids overlapping bond lines or other lone pairs
- Renders correctly for oxygen (2 lone pairs in water) and nitrogen (1 lone pair in ammonia)

**Priority:** Medium
**Story Points:** 3
**Tags:** Visualization, SVG
**Dependencies:** PBI 1, PBI 2

---

## PBI 5: Compose full Lewis dot SVG component

**Description:** As a user, I want a single component that shows the complete Lewis dot structure so that it can be dropped into the compound detail view.

**Acceptance Criteria:**
- Combines layout (PBI 2), bond renderer (PBI 3), and lone pair renderer (PBI 4) into one React component accepting a `Compound` model as its only required prop
- Renders correctly end-to-end for water, ammonia, and methane
- Shows a graceful fallback message for compounds whose layout isn't yet supported (e.g., rings, highly branched structures) rather than crashing or rendering incorrectly

**Priority:** High
**Story Points:** 2
**Tags:** Visualization, SVG
**Dependencies:** PBI 3, PBI 4
