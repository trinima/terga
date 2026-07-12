# Feature: CHEM: Rename Spoke-and-Ball → 3D Ball-and-Stick

**Description:** Rename and refactor the existing Three.js renderer to align with standard chemistry nomenclature, and adapt it to accept PubChem 3D coordinate data.

**Priority:** Medium
**Tags:** Refactor, Visualization, 3D
**Dependencies:** Feature 1

---

## PBI 1: Rename `spokeAndBall.js` → `ballAndStick.js`

**Description:** As a developer, I want the renderer file and its exports renamed to match standard chemistry terminology so that the codebase is consistent and understandable.

**Acceptance Criteria:**
- `src/app/chemistry/visualizations/spokeAndBall.js` renamed to `ballAndStick.js`
- All imports across the codebase (e.g., `moleculeVisualizations.js`) updated to reference the new file/path
- Exported `Visualization` component (or renamed equivalent) works identically to before the rename
- No broken imports; existing molecule visualizations page still renders all 5 molecules correctly after rename

**Priority:** Medium
**Story Points:** 1
**Tags:** Refactor
**Dependencies:** None

---

## PBI 2: Adapt renderer to accept PubChem 3D atomic coordinates

**Description:** As a developer, I want the ball-and-stick renderer to accept real 3D coordinates from PubChem so that it can render any searched compound, not just the 5 hard-coded molecules.

**Acceptance Criteria:**
- Renderer accepts a `Compound` model (Feature 1 PBI 1) containing atom positions (x, y, z) and bond list, instead of the current manual bond-angle construction
- Existing bond-angle-based molecule construction (`logical.js` `Bond`/`Molecule`) either adapted or replaced with coordinate-based input without breaking the current 5-molecule showcase
- Bonds render as lines/cylinders between the correct atom coordinate pairs
- Atom spheres render at correct coordinates with correct element symbol labels
- Renderer tested against at least 3 real PubChem compounds with varying complexity (e.g., water, ethanol, benzene)

**Priority:** High
**Story Points:** 5
**Tags:** Refactor, Data Integration
**Dependencies:** PBI 1, Feature 1
