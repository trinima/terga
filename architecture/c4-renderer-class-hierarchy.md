# C4 — Code Diagram: Three.js Renderer Class Hierarchy

```mermaid
classDiagram
    class Drawable {
        +addToScene(scene) void
        +update() void
    }

    class AtomRenderer {
        -Atom atom
        -Mesh sphereOfInfluence
        -Sprite label
        +getPosition() Vector3
        +addToScene(scene) void
        +update() void
    }

    class BondRenderer {
        -AtomRenderer startAtom
        -AtomRenderer endAtom
        -number color
        -Line cylinder
        +addToScene(scene) void
        +addToMesh(mesh) void
        +update() void
    }

    class Visualization {
        -Molecule molecule
        -WebGLRenderer renderer
        -Scene scene
        -PerspectiveCamera camera
        +animate() void
    }

    Drawable <|-- AtomRenderer
    Drawable <|-- BondRenderer
    Visualization --> AtomRenderer : one per Bond anchor + leaf
    Visualization --> BondRenderer : one per Bond
```

## Compound Search Visualization Components (visualizations/)

These React components are independent of the Drawable hierarchy — they are mount/unmount-based Three.js canvases or SVG renders driven by `Compound` data from the repository layer.

```mermaid
classDiagram
    class BallAndStickVisualization {
        <<React Component>>
        -Ref~HTMLElement~ containerRef
        +mount(compound) void
        +cleanup() void
    }

    class CpkVisualization {
        <<React Component>>
        -Ref~HTMLElement~ containerRef
        +mount(compound) void
        +cleanup() void
    }

    class LewisDotVisualization {
        <<React Component>>
        +render() SVGElement
    }

    class compoundVisualizationData {
        <<utility module>>
        +buildAtomCoordinates(compound) AtomCoord[]
        +buildBonds(compound) BondData[]
        +centerAtoms(atoms) AtomCoord[]
        +calculateFitScale(atoms, targetRadius) number
        +getCpkStyle(symbol) CpkStyle
        +getValenceElectrons(symbol) number
        +isSupportedLewisStructure(atoms, bonds) boolean
    }

    BallAndStickVisualization ..> compoundVisualizationData : uses
    CpkVisualization ..> compoundVisualizationData : uses
    LewisDotVisualization ..> compoundVisualizationData : uses
```
