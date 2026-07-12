# Feature: CHEM: CPK (Space-Filling) Visualization

**Description:** A new Three.js renderer that displays molecules as overlapping spheres sized and colored by element using standard CPK conventions.

**Priority:** High
**Tags:** Visualization, 3D, Chemistry
**Dependencies:** Feature 1, Feature 4 (renderer architecture pattern)

---

## PBI 1: Element CPK color and van der Waals radius map

**Description:** As a developer, I need a lookup table of standard CPK colors and van der Waals radii per element so that the CPK renderer can size and color atoms correctly.

**Acceptance Criteria:**
- Lookup table covers at minimum: H (white), C (dark gray/black), N (blue), O (red), S (yellow), plus a sensible default color for unmapped elements
- Van der Waals radius values included per element (standard published values)
- Table is exposed as part of the `Element` model or a companion constants module, reusable by other visualizations
- Unit test confirms known elements return expected color/radius pairs, and an unmapped element falls back to the default

**Priority:** Medium
**Story Points:** 2
**Tags:** Data, Visualization
**Dependencies:** Feature 1

---

## PBI 2: CPK sphere renderer

**Description:** As a user, I want to see a compound rendered as overlapping colored spheres (no sticks) so that I can view its space-filling model.

**Acceptance Criteria:**
- Three.js renderer places one sphere per atom at its 3D coordinate, sized per its van der Waals radius (scaled appropriately for viewport) and colored per the CPK map (PBI 1)
- No bond lines/cylinders rendered in this mode — only spheres, allowed to overlap
- Renderer accepts the same `Compound` model shape as the ball-and-stick renderer
- Tested against at least 3 real compounds with varying atom counts

**Priority:** High
**Story Points:** 5
**Tags:** Visualization, 3D
**Dependencies:** PBI 1, Feature 1

---

## PBI 3: Camera and lighting tuning

**Description:** As a user, I want the CPK model to be visually clear despite overlapping spheres so that I can distinguish individual atoms and depth.

**Acceptance Criteria:**
- Lighting setup (ambient + directional/point light) gives spheres visible shading to convey depth and curvature
- Default camera distance/angle frames the whole molecule without clipping for both small (diatomic) and larger (multi-atom) compounds
- Orbit controls (rotate/zoom) work smoothly on the CPK view, consistent with the ball-and-stick view's controls

**Priority:** Low
**Story Points:** 2
**Tags:** Visualization, Polish
**Dependencies:** PBI 2
