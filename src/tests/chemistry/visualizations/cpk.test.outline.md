# Test Outline: `cpk.js` — CPK (Space-Filling) Visualization

**Source file under test:**
- `src/app/chemistry/visualizations/cpk.js`

**Framework:** Storybook + vitest browser (Chromium) — Three.js requires a real canvas

---

## Setup / Fixtures

**Compound fixtures**
Reuse `waterCompound` (H₂O, 3 atoms), `ethanolCompound` (C₂H₆O, 9 atoms), and
`benzeneCompound` (C₆H₆, 12 atoms) from `ballAndStick.stories.jsx` or a shared fixtures module.

**`expectCanvasToRender(canvasElement)`**
Uses `waitFor` to poll until a `<canvas>` element appears inside `canvasElement`.
Three.js appends the canvas asynchronously inside `useEffect`, so synchronous assertions will fail.

**Three.js requirement**
`CpkVisualization` uses `THREE.WebGLRenderer`, which requires a real GPU/software-renderer canvas.
All render tests **must run in the Storybook + vitest browser environment** (Chromium), not jsdom.

---

## Test Group 1: Module export contract

### Test: `cpkModule_importsCpkVisualization_isFunction`

**Scenario:** Named export `CpkVisualization` is a callable function  
**Expected Behavior:** Export exists and is of type `'function'`

**Assert:**
- `typeof CpkVisualization` equals `'function'`

---

## Test Group 2: Empty / null compound (fallback state)

### Test: `NullCompound_ShowsFallback`

**Scenario:** `compound` prop is `null`  
**Expected Behavior:** Container renders a fallback div; no `<canvas>` is appended

**Arrange:** `compound = null`  
**Assert:**
- `canvasElement.querySelector('canvas')` is `null`

---

### Test: `EmptyCoordinates_ShowsFallback`

**Scenario:** `compound` has `coordinates: []`  
**Expected Behavior:** Container renders a fallback div; no `<canvas>` is appended

**Arrange:** `compound = { coordinates: [], bonds: [] }`  
**Assert:**
- `canvasElement.querySelector('canvas')` is `null`

---

## Test Group 3: Real compound rendering (≥3 compounds required by AC)

### Test: `Water_RendersWithoutError`

**Scenario:** Water (H₂O, 3 atoms) renders the Three.js canvas  
**Assert:** `waitFor` finds a `<canvas>` in the container; no error thrown

---

### Test: `Ethanol_RendersWithoutError`

**Scenario:** Ethanol (C₂H₆O, 9 atoms) renders the Three.js canvas  
**Assert:** `waitFor` finds a `<canvas>` in the container; no error thrown

---

### Test: `Benzene_RendersWithoutError`

**Scenario:** Benzene (C₆H₆, 12 atoms) renders the Three.js canvas  
**Assert:** `waitFor` finds a `<canvas>` in the container; no error thrown

---

## Test Group 4: Cleanup

### Test: Renderer disposed on unmount

**Scenario:** Component unmounts after rendering a compound  
**Expected Behavior:** The `useEffect` cleanup function removes the `<canvas>` from the container
and calls `renderer.dispose()` — no memory leaks  
**Note:** Covered implicitly by Storybook story navigation (component re-mounts between stories).
No explicit test story needed, but verify the `return () => { ... }` cleanup path in code review.
