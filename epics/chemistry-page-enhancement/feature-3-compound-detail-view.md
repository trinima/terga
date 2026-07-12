# Feature: CHEM: Compound Detail View

**Description:** When a user clicks a compound, a detail panel opens showing metadata and all three visualizations rendered simultaneously.

**Priority:** High
**Tags:** UI, Visualization, Chemistry
**Dependencies:** Feature 1, Feature 4, Feature 5, Feature 6

---

## PBI 1: Detail panel/modal scaffold

**Description:** As a user, I want a detail view to open when I click a compound so that I can see its full information in one place.

**Acceptance Criteria:**
- Clicking a compound result opens a modal/panel showing: compound name, molecular formula, discovery year, and list of constituent elements (name + symbol)
- Panel has a clear close action (button and/or overlay click and/or Escape key)
- Panel shows a loading state while fetching full compound detail (`getById`) if not already cached
- Panel layout reserves space for three visualization components, arranged simultaneously (side-by-side on desktop, stacked on mobile)

**Priority:** High
**Story Points:** 3
**Tags:** UI, Modal
**Dependencies:** Feature 1

---

## PBI 2: Integrate 3D Ball-and-Stick into detail view

**Description:** As a user, I want to see the compound's 3D ball-and-stick model in the detail view so that I can understand its 3D geometry.

**Acceptance Criteria:**
- Renamed ball-and-stick renderer (Feature 4) receives the compound's atom/bond data and renders inside the detail panel
- Renders correctly for compounds with varying atom counts (diatomic through complex molecules)
- Renderer initializes/cleans up correctly when the panel opens/closes (no memory leaks or duplicate WebGL contexts)

**Priority:** High
**Story Points:** 3
**Tags:** UI, Visualization, 3D
**Dependencies:** Feature 4

---

## PBI 3: Integrate CPK renderer into detail view

**Description:** As a user, I want to see the compound's CPK (space-filling) model alongside the ball-and-stick model so that I can compare visualization styles.

**Acceptance Criteria:**
- CPK renderer (Feature 5) receives the same compound data and renders side-by-side with the ball-and-stick view
- Colors and relative atom sizes follow standard CPK convention
- Renderer initializes/cleans up correctly when the panel opens/closes

**Priority:** High
**Story Points:** 2
**Tags:** UI, Visualization, 3D
**Dependencies:** Feature 5

---

## PBI 4: Integrate Lewis Dot renderer into detail view

**Description:** As a user, I want to see the compound's Lewis dot structure alongside the other two models so that I can understand its bonding and lone pairs.

**Acceptance Criteria:**
- Lewis Dot SVG component (Feature 6) receives the same compound data and renders alongside the other two visualizations
- Displays correctly for simple compounds (e.g., water, ammonia, methane) with accurate bond lines and lone pair dots
- Renders gracefully (with a fallback message) for compounds too complex to auto-layout in early phase

**Priority:** High
**Story Points:** 2
**Tags:** UI, Visualization, 2D
**Dependencies:** Feature 6
