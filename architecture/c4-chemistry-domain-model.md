# C4 — Code Diagram: Chemistry Domain Model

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
