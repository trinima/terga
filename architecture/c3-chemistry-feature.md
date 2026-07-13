# C3 — Component Diagram: Chemistry Feature

## Molecule Visualization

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

        subgraph Renderer ["Three.js Renderer (visualizations/moleculeVisualization.js)"]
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

## Compound Search

```mermaid
graph TB
    subgraph CompoundSearch ["Compound Search (/chemistry — page.js)"]
        ChemPage["ChemistryPage\nSearch + detail state\nConditional panel rendering"]

        subgraph Hook ["Search Hook (hooks/)"]
            UseSearch["useCompoundSearch\nDebounce 300 ms\nname › element primary precedence\nClient-side element + year post-filter"]
        end

        subgraph Panel ["Search Filters (components/)"]
            FiltersPanel["SearchFiltersPanel\nComposite filter panel"]
            SearchByName["SearchByName\nText input · loading · no-match states"]
            ElementPicker["ElementPicker\n118-element typeahead token picker"]
            YearRange["YearRangeFilter\nFrom / To year numeric inputs"]
        end

        ResultsList["CompoundResultsList\nResult cards\nError · loading · empty · year-only states"]
        DetailPanel["CompoundDetailPanel\nDetail view for selected compound\nBall-and-Stick · CPK · Lewis Dot\nEscape / close returns to results"]
        ErrorUtil["repositoryErrorMessage\nScope-aware error text\n(search | detail)"]

        CtxProvider["CompoundRepositoryProvider\nReact context — injectable repository\n(available for testing / future widgets)"]
    end

    subgraph Repos ["Repository Layer (repositories/)"]
        CachedRepo["CachedCompoundRepository\nCache decorator · 15-min TTL · session-scoped"]
        PubChemRepo["PubChemCompoundRepository\nMaps PubChem PUG REST → domain models"]
        BaseRepo["CompoundRepository\nAbstract base class"]
    end

    PubChemAPI["PubChem\nPUG REST API"]

    ChemPage --> UseSearch
    ChemPage --> FiltersPanel
    ChemPage -->|no selection| ResultsList
    ChemPage -->|compound selected| DetailPanel
    ChemPage -->|getById| CachedRepo
    FiltersPanel --> SearchByName
    FiltersPanel --> ElementPicker
    FiltersPanel --> YearRange
    UseSearch --> CachedRepo
    CachedRepo --> PubChemRepo
    PubChemRepo --> BaseRepo
    CachedRepo --> BaseRepo
    PubChemRepo --> PubChemAPI
    ResultsList --> ErrorUtil
    DetailPanel --> ErrorUtil

    style ChemPage fill:#4A90E2,color:white
    style UseSearch fill:#3498DB,color:white
    style FiltersPanel fill:#3498DB,color:white
    style SearchByName fill:#E8E8E8,color:black
    style ElementPicker fill:#E8E8E8,color:black
    style YearRange fill:#E8E8E8,color:black
    style ResultsList fill:#3498DB,color:white
    style DetailPanel fill:#3498DB,color:white
    style ErrorUtil fill:#E8E8E8,color:black
    style CtxProvider fill:#E8E8E8,color:black
    style CachedRepo fill:#9B59B6,color:white
    style PubChemRepo fill:#9B59B6,color:white
    style BaseRepo fill:#E8E8E8,color:black
    style PubChemAPI fill:#F39C12,color:white
```

## Compound Detail View

```mermaid
graph TB
    subgraph DetailView ["Compound Detail View (components/ · visualizations/)"]
        DetailPanel["CompoundDetailPanel\nOrchestrates detail rendering\nKeyboard: Escape to close\nFocus-on-mount: close button\n3-column visualization layout"]

        subgraph Visualizations ["Visualizations (visualizations/)"]
            BAS["BallAndStickVisualization\nThree.js · sphere atoms\nbond line geometry\nauto-rotate animation"]
            CPK["CpkVisualization\nThree.js · space-fill spheres only\nCPK color + VdW radius\nOrbitControls rotate/zoom + point light"]
            Lewis["LewisDotVisualization\nSVG · structural formula\nvalence dots · bond orders\ngraceful fallback for complex molecules"]
            VizData["compoundVisualizationData\nbuildAtomCoordinates · buildBonds\ngetCpkStyle · centerAtoms\ncalculateFitScale · getValenceElectrons\ncalculateLonePairs · isSupportedLewisStructure"]
        end

        subgraph Models ["Models (models/)"]
            CpkDataModel["cpkData\nCPK_STYLE_BY_SYMBOL · DEFAULT_CPK_STYLE\ngetCpkStyle(symbol)"]
        end
    end

    DetailPanel --> BAS
    DetailPanel --> CPK
    DetailPanel --> Lewis
    BAS --> VizData
    CPK --> VizData
    Lewis --> VizData
    VizData --> CpkDataModel

    style DetailPanel fill:#3498DB,color:white
    style BAS fill:#9B59B6,color:white
    style CPK fill:#9B59B6,color:white
    style Lewis fill:#9B59B6,color:white
    style VizData fill:#E8E8E8,color:black
    style CpkDataModel fill:#E8E8E8,color:black
```
