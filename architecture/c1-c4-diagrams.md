# Terga — C1 to C4 Architecture Diagrams

> **Stack:** Next.js 16 · React 19 · MongoDB · Three.js · Tailwind CSS  
> **Pattern:** Next.js App Router with Server Actions for data access

---

## Index

| Level | Diagram | File |
|-------|---------|------|
| C1 | System Context | [c1-system-context.md](c1-system-context.md) |
| C2 | Container | [c2-container.md](c2-container.md) |
| C3 | App Shell | [c3-app-shell.md](c3-app-shell.md) |
| C3 | Chemistry Feature | [c3-chemistry-feature.md](c3-chemistry-feature.md) |
| C3 | Comments Feature | [c3-comments-feature.md](c3-comments-feature.md) |
| C4 | Chemistry Domain Model | [c4-chemistry-domain-model.md](c4-chemistry-domain-model.md) |
| C4 | Three.js Renderer Class Hierarchy | [c4-renderer-class-hierarchy.md](c4-renderer-class-hierarchy.md) |
| C4 | Comment Submission Data Flow | [c4-comment-submission-data-flow.md](c4-comment-submission-data-flow.md) |

---

## C1 — System Context

Who uses Terga and what external systems does it depend on?

```mermaid
graph TB
    User["👤 User\nBrowses the site via any\nmodern web browser"]
    Terga["🌐 Terga\nPersonal website with interactive\nchemistry visualizations and\na public comment board"]
    MongoDB[("MongoDB\nDocument database\nhosting the 'terga' database")]

    User -->|"HTTP — views pages,\nposts comments"| Terga
    Terga -->|"Reads and writes\ncomment documents"| MongoDB

    style User fill:#E8E8E8,color:black
    style Terga fill:#4A90E2,color:white
    style MongoDB fill:#7ED321,color:black
```

---

## C2 — Container Diagram

What deployable units make up Terga?

```mermaid
graph TB
    User["👤 User"]

    subgraph Terga ["Terga — Next.js Application (port 473)"]
        direction TB
        Browser["Browser Container\nReact client components\nThree.js 3D molecule rendering\nTailwind-styled UI"]
        Server["Next.js Server Container\nApp Router — SSR pages\nServer Actions (use server)\nMongoDB driver"]
    end

    MongoDB[("MongoDB\n'terga' database\n'comments' collection")]

    User -->|"HTTPS requests"| Browser
    Browser <-->|"Server Components / Server Actions\n(Next.js RPC over HTTP)"| Server
    Server -->|"MongoDB driver\nconnect → query → close"| MongoDB

    style User fill:#E8E8E8,color:black
    style Browser fill:#3498DB,color:white
    style Server fill:#9B59B6,color:white
    style MongoDB fill:#7ED321,color:black
```

---

## C3 — Component Diagrams

### App Shell

```mermaid
graph TB
    subgraph AppShell ["App Shell — layout.js"]
        RootLayout["RootLayout\nApplies Geist fonts, global CSS,\nand the page grid wrapper"]
        NavigationBar["NavigationBar\nResponsive nav bar\nHamburger menu on mobile\nLinks: Home · Chemistry · Comments · About"]
    end

    subgraph Pages ["Pages (App Router)"]
        Home["Home  /\nHosts Chemistry widget\n+ Comments widget side-by-side"]
        ChemistryPage["Chemistry  /chemistry\n(Under Construction)"]
        AboutPage["About  /about\n(Under Construction)"]
    end

    RootLayout --> NavigationBar
    RootLayout --> Pages

    style RootLayout fill:#4A90E2,color:white
    style NavigationBar fill:#3498DB,color:white
    style Home fill:#E8E8E8,color:black
    style ChemistryPage fill:#E8E8E8,color:black
    style AboutPage fill:#E8E8E8,color:black
```

---

### Chemistry Feature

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

---

### Comments Feature

```mermaid
graph TB
    subgraph CommentsFeature ["Comments Feature (src/app/comments/)"]
        Widget["Widget\nHome-page tile entry point\nWraps everything in CommentProvider"]

        subgraph ClientLayer ["Client Layer (use client)"]
            CommentProvider["CommentProvider\nReact Context provider\nHolds: comments · isLoading\nExposes: create() · refresh()"]
            CreateForm["Create\nAuthor + content form\nCalls context.create() on submit"]
            ListAll["ListAll\nRenders comment list items\nShows LoadingOverlay while fetching"]
        end

        subgraph ServerLayer ["Server Actions (use server)"]
            CreateCmd["create command\nValidates content field\nStamps createdTimestamp\nDelegates to DataContext"]
            GetAllCmd["getAll command\nFetches all comments\nMaps _id → id string\nReturns plain objects"]
        end

        DataContext["DataContext\nMongoDB connection manager\nSafe open/query/close wrapper\nExposes: createComment · getAllComments"]
    end

    MongoDB[("MongoDB\ncomments collection")]

    Widget --> CommentProvider
    CommentProvider --> CreateForm
    CommentProvider --> ListAll
    CommentProvider -->|"on mount + after create"| GetAllCmd
    CreateForm -->|"on submit"| CreateCmd
    CreateCmd --> DataContext
    GetAllCmd --> DataContext
    DataContext --> MongoDB

    style Widget fill:#4A90E2,color:white
    style CommentProvider fill:#3498DB,color:white
    style CreateForm fill:#3498DB,color:white
    style ListAll fill:#3498DB,color:white
    style CreateCmd fill:#9B59B6,color:white
    style GetAllCmd fill:#9B59B6,color:white
    style DataContext fill:#F39C12,color:white
    style MongoDB fill:#7ED321,color:black
```

---

## C4 — Code Diagrams

### Chemistry Domain Model

```mermaid
classDiagram
    class Atom {
        -number atomicNumber
        -string name
        -string symbol
        +getAtomicNumber() number
        +getName() string
        +getSymbol() string
    }

    class Bond {
        -Atom anchor
        -object bondAngle
        -string bondType
        -Atom leaf
        +getAnchor() Atom
        +getBondAngle() object
        +getBondType() string
        +getLeaf() Atom
    }

    class Molecule {
        -Bond[] bonds
        +addBond(bond) void
        +getBonds() Bond[]
    }

    class AtomFactory {
        +byAtomicNumber(n) Atom
        +hydrogen() Atom
        +carbon() Atom
        +nitrogen() Atom
        +oxygen() Atom
        +helium() Atom
    }

    AtomFactory --> Atom : creates
    Bond --> Atom : anchor / leaf
    Molecule "1" --> "1..*" Bond : contains
```

---

### Three.js Renderer Class Hierarchy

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

---

### Comment Submission — Data Flow

```mermaid
sequenceDiagram
    participant U  as User
    participant CF as Create (client)
    participant CP as CommentProvider
    participant CC as create command
    participant GC as getAll command
    participant DC as DataContext
    participant DB as MongoDB

    U->>CF: Submit form (author, content)
    CF->>CP: context.create(comment)
    CP->>CP: setIsLoading(true)
    CP->>CC: create(comment)
    CC->>CC: validate + stamp createdTimestamp
    CC->>DC: dataContext.createComment(comment)
    DC->>DB: insertOne(comment)
    DB-->>DC: acknowledged
    DC-->>CC: void
    CC-->>CP: { success: true }
    CP->>GC: getAll()
    GC->>DC: dataContext.getAllComments()
    DC->>DB: find({}).sort({ createdTimestamp: -1 })
    DB-->>DC: raw documents
    DC-->>GC: raw documents
    GC-->>CP: mapped Comment[]
    CP->>CP: setComments(data) · setIsLoading(false)
    CP-->>CF: context updated — list re-renders
```
