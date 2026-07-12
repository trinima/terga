# C3 — Component Diagram: Chemistry Feature

```mermaid
graph TB
    subgraph ChemistryFeature ["Chemistry Feature (src/app/chemistry/)"]
        Widget["Widget\nHome-page tile entry point\nLabelled 'Molecule Visualizations'"]
        MoleculeViz["MoleculeVisualizations\nBuilds 5 molecule models on mount:\nH₂ · H₂O · NH₃ · CH₄ · O₃\nPasses each to a Visualization"]

        subgraph Domain ["Domain Model (logical.js)"]
            Atom["Atom\natomicNumber · name · symbol"]
            Bond["Bond\nanchor Atom · leaf Atom\nbondAngle · bondType"]
            Molecule["Molecule\nOrdered list of Bonds"]
        end

        AtomFactory["AtomFactory\nCreates named Atom instances\n(hydrogen, carbon, oxygen …)\nby atomic number lookup"]

        subgraph Renderer ["Three.js Renderer (visualizations/spokeAndBall.js)"]
            Visualization["Visualization\nWebGLRenderer · PerspectiveCamera\nAnimate loop with OrbitControls-style rotation"]
            AtomRenderer["AtomRenderer\nSphere mesh sized to element\nSymbol label via three-spritetext"]
            BondRenderer["BondRenderer\nLine geometry between\nanchor and leaf positions"]
        end
    end

    Widget --> MoleculeViz
    MoleculeViz --> AtomFactory
    MoleculeViz --> Domain
    MoleculeViz --> Visualization
    AtomFactory --> Atom
    Visualization --> AtomRenderer
    Visualization --> BondRenderer

    style Widget fill:#4A90E2,color:white
    style MoleculeViz fill:#3498DB,color:white
    style AtomFactory fill:#3498DB,color:white
    style Atom fill:#E8E8E8,color:black
    style Bond fill:#E8E8E8,color:black
    style Molecule fill:#E8E8E8,color:black
    style Visualization fill:#9B59B6,color:white
    style AtomRenderer fill:#9B59B6,color:white
    style BondRenderer fill:#9B59B6,color:white
```
