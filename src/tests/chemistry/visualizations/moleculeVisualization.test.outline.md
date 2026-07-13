# Test Outline: `moleculeVisualization.js` rename + `moleculeVisualizations.js` import update

**Source files under test:**
- `src/app/chemistry/visualizations/moleculeVisualization.js` *(renamed from `spokeAndBall.js` — Task 3)*
- `src/app/chemistry/moleculeVisualizations.js` *(import updated — Task 3)*

**Framework:** Vitest (module-level tests); Storybook + vitest browser (render tests)

**Implementation agent:** `@dev-react`

---

## Setup / Fixtures

**`buildWaterMolecule()`**
Returns a `Molecule` instance for H₂O using `AtomFactory` + `Bond`, matching the construction
already in `moleculeVisualizations.js`. Used as a canonical valid molecule in render tests.

**Three.js mock**
The `MoleculeVisualization` component uses `THREE.WebGLRenderer`, which requires a real browser canvas.
All render tests **must run in the Storybook + vitest browser environment** (Chromium), not jsdom.

**DOM container requirement**
`MoleculeVisualization` reads `document.getElementById(\`threejs-container-\${id}\`)` inside
`useEffect`. Tests must mount the component into a real document before asserting Three.js setup.

---

## Test Group 1: Module export contract

*Verify the renamed module ships the right public API. These tests run in Vitest (no browser needed).*

---

### Test: `moleculeVisualizationModule_importsMoleculeVisualization_isFunction`

**Scenario:** Importing the new module resolves `MoleculeVisualization` as a callable  
**Expected Behavior:** Named export `MoleculeVisualization` exists and is a function

**Arrange:**
- Dynamically import `./visualizations/moleculeVisualization` (or use static import in test file)

**Act:**
- Destructure `{ MoleculeVisualization }` from the module

**Assert:**
- `MoleculeVisualization` is not `undefined`
- `typeof MoleculeVisualization` equals `'function'`

---

### Test: `moleculeVisualizationModule_doesNotExportVisualization_oldNameAbsent`

**Scenario:** Old export name `Visualization` must not be present after rename  
**Expected Behavior:** Destructuring `{ Visualization }` from the module yields `undefined`

**Arrange:**
- Dynamically import `./visualizations/moleculeVisualization`

**Act:**
- Destructure `{ Visualization }` from the module

**Assert:**
- `Visualization` is `undefined`

---

## Test Group 2: `MoleculeVisualization` component rendering

*Verify the renamed component renders identically to the original `Visualization`.*
*Run in Storybook browser environment (Chromium) — Three.js requires a real canvas.*

---

### Test: `MoleculeVisualization_withUndefinedMolecule_rendersContainerDiv`

**Scenario:** Component mounted without a `molecule` prop  
**Expected Behavior:** The outer container div is still present; Three.js is NOT initialised
(the `useEffect` guard returns early when `molecule` is falsy)

**Arrange:**
- Mount `<MoleculeVisualization id="test-no-molecule" />` (molecule prop omitted)

**Act:**
- Wait for initial render to settle (no async work expected)

**Assert:**
- A div with `id="threejs-container-test-no-molecule"` exists in the document
- No `<canvas>` element is present inside that div (Three.js not initialised)

---

### Test: `MoleculeVisualization_withValidMolecule_appendsCanvasInsideContainer`

**Scenario:** Component mounted with a valid `Molecule` instance  
**Expected Behavior:** Three.js renderer creates and appends a `<canvas>` to the container div

**Arrange:**
- Build a valid water molecule using `buildWaterMolecule()`
- Mount `<MoleculeVisualization id="test-water" molecule={waterMolecule} />`

**Act:**
- Wait for the `useEffect` to run (molecule state change triggers Three.js setup)

**Assert:**
- A div with `id="threejs-container-test-water"` exists in the document
- That div contains exactly one `<canvas>` element (appended by `THREE.WebGLRenderer`)

---

### Test: `MoleculeVisualization_moleculePropChanges_reinitializesScene`

**Scenario:** `molecule` prop changes from `undefined` → a valid molecule after initial render  
**Expected Behavior:** Three.js scene initialises on the second render (prop change triggers useEffect)

**Arrange:**
- Mount `<MoleculeVisualization id="test-update" />` with no molecule
- Confirm no canvas is present
- Build a valid water molecule using `buildWaterMolecule()`

**Act:**
- Re-render the component with `molecule={waterMolecule}` (simulate React state update)
- Wait for the updated `useEffect` to run

**Assert:**
- A `<canvas>` element now exists inside `#threejs-container-test-update`

---

## Test Group 3: `MoleculeVisualizations` widget

*Verify the consumer of the renamed component still renders all five molecules correctly.*
*Run in Storybook browser environment (Chromium).*

---

### Test: `MoleculeVisualizations_renders_allFiveContainerDivs`

**Scenario:** The widget mounts and its `useEffect` builds all five molecules  
**Expected Behavior:** Five `threejs-container-*` divs appear in the DOM

**Arrange:**
- Mount `<MoleculeVisualizations />`
- Wait for the `useEffect` to complete (all five `set*` state setters fire)

**Act:**
- Query the document for all elements matching `.threejs-container`

**Assert:**
- Exactly 5 elements with class `threejs-container` are found
- IDs present: `threejs-container-diatomic-hydrogen`, `threejs-container-water`,
  `threejs-container-ozone`, `threejs-container-ammonia`, `threejs-container-methane`

---

### Test: `MoleculeVisualizations_renders_allFiveMoleculeHeadings`

**Scenario:** Each molecule section includes a labelled heading  
**Expected Behavior:** Headings for all five molecules are visible

**Arrange:**
- Mount `<MoleculeVisualizations />`

**Act:**
- Query all `<h2>` elements within the rendered output

**Assert:**
- Five `<h2>` elements are found
- Text content includes (case-insensitive): `"Diatomic Hydrogen"`, `"Water"`, `"Ozone"`,
  `"Ammonia"`, `"Methane"`

---

### Test: `MoleculeVisualizations_afterMoleculesLoad_allContainersHaveCanvas`

**Scenario:** After state updates propagate, all five molecule containers show a Three.js canvas  
**Expected Behavior:** Each `threejs-container-*` div contains a `<canvas>`

**Arrange:**
- Mount `<MoleculeVisualizations />`
- Wait for all five state setters (`setAmmonia`, `setDiatomicHydrogen`, `setMethane`, `setOzone`, `setWater`) to fire and re-renders to settle

**Act:**
- Query all `.threejs-container canvas` elements

**Assert:**
- Exactly 5 `<canvas>` elements are found (one per molecule container)

---

## Mocking Strategy

| Dependency | Mock approach | Reason |
|---|---|---|
| `THREE.WebGLRenderer` | None — use real browser | Canvas requires real GPU context; Storybook/Chromium provides it |
| `AtomFactory` / `Bond` / `Molecule` | None — use real classes | Pure JS domain logic, no I/O |
| `SpriteText` | None — use real package | Loaded in browser environment |

---

## Confidence / Implementation Notes

- Three.js `setAnimationLoop` runs continuously; tests should unmount the component after assertions
  to stop the animation loop and avoid leaking renderer state between tests.
- The `useEffect` cleanup in `MoleculeVisualization` does **not** currently dispose the renderer or
  stop the animation loop — Task 3's implementer should be aware this may cause flickering in tests
  if not handled. Flag for `@dev-react` to add a cleanup return to the `useEffect`.
- Module export tests (Group 1) are safe to co-locate in a standard Vitest test file
  (`moleculeVisualization.module.test.js`), separate from the browser-based render tests.

---

## Next Steps

Pass this outline to `@dev-react` (Task 3) to implement the rename, import update, and corresponding tests.
