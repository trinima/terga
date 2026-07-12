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
