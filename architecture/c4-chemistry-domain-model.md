# C4 — Code Diagram: Chemistry Domain Models

## Visualization Domain (logical.js · atomFactory.js)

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

## Compound Search Domain (models/ · repositories/)

```mermaid
classDiagram
    class Compound {
        +string id
        +string name
        +string molecularFormula
        +string[] elements
        +number|null discoveryYear
        +object[] coordinates
        +object[] bonds
    }

    class Element {
        +number atomicNumber
        +string name
        +string symbol
        +string cpkColor
        +number vanDerWaalsRadius
    }

    class SearchResult {
        +Compound[] compounds
        +number totalCount
        +string|null nextPageToken
    }

    class CompoundRepository {
        +searchByName(name) SearchResult
        +searchByElement(elements) SearchResult
        +searchByYearRange(from, to) SearchResult
        +getById(id) Compound
    }

    class PubChemCompoundRepository {
        +searchByName(name) SearchResult
        +searchByElement(elements) SearchResult
        +searchByYearRange(from, to) SearchResult
        +getById(id) Compound
    }

    class CachedCompoundRepository {
        -CompoundRepository inner
        -Map cache
        -number ttlMs
        +searchByName(name) SearchResult
        +searchByElement(elements) SearchResult
        +searchByYearRange(from, to) SearchResult
        +getById(id) Compound
    }

    class RepositoryError {
        +string code
        +boolean isRepositoryError
        +number|null status
        +any details
    }

    PubChemCompoundRepository --|> CompoundRepository : extends
    CachedCompoundRepository --|> CompoundRepository : extends
    CachedCompoundRepository --> CompoundRepository : decorates inner
    SearchResult "1" --> "0..*" Compound : contains
    CompoundRepository ..> SearchResult : returns
    CompoundRepository ..> Compound : returns
    PubChemCompoundRepository ..> RepositoryError : throws
    CachedCompoundRepository ..> RepositoryError : propagates
```
