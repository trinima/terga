# Epic: BTX: Chemistry Page Enhancement

**Description:** Transform the chemistry page from a static molecule showcase into an interactive, searchable compound explorer with multiple visualization modes.

---

## Features

Full work item breakdowns (PBIs with acceptance criteria, priority, story points, tags, and dependencies) live in their own files:

1. [Feature 1: CHEM: Data Abstraction Layer & PubChem Integration](chemistry-page-enhancement/feature-1-data-abstraction-layer.md) — provider-agnostic data service; PubChem is the live backend now, static dataset swappable later
2. [Feature 2: CHEM: Compound Search & Filter UI](chemistry-page-enhancement/feature-2-search-filter-ui.md) — search/filter panel by name, element, and discovery year
3. [Feature 3: CHEM: Compound Detail View](chemistry-page-enhancement/feature-3-compound-detail-view.md) — click-through detail panel showing all three visualizations simultaneously
4. [Feature 4: CHEM: Rename Spoke-and-Ball → 3D Ball-and-Stick](chemistry-page-enhancement/feature-4-ball-and-stick-rename.md) — rename existing renderer and adapt it to PubChem coordinate data
5. [Feature 5: CHEM: CPK (Space-Filling) Visualization](chemistry-page-enhancement/feature-5-cpk-visualization.md) — new space-filling sphere renderer
6. [Feature 6: CHEM: Lewis Dot Structure Visualization](chemistry-page-enhancement/feature-6-lewis-dot-visualization.md) — new programmatic 2D SVG Lewis dot renderer

---

## Suggested Build Order

```mermaid
graph LR
    F1[Feature 1: Data Layer] --> F2[Feature 2: Search UI]
    F1 --> F4[Feature 4: Ball-and-Stick Rename]
    F1 --> F5[Feature 5: CPK Renderer]
    F1 --> F6[Feature 6: Lewis Dot]
    F4 --> F3[Feature 3: Detail View]
    F5 --> F3
    F6 --> F3
    F2 --> F3
```

Features 4, 5, and 6 can be built in parallel after Feature 1. The detail view (Feature 3) is the integration point for everything.
