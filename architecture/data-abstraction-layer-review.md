# Architecture Review: Data Abstraction Layer & PubChem Integration

**Feature:** CHEM: Data Abstraction Layer & PubChem Integration  
**Source Plan:** `local/plan-pubchem-data-layer.md`  
**Status:** ✅ Complete  
**Reviewed:** 2026-07-12

---

## Verdict

The repository layer is architecturally sound. Repository boundaries are clean, error propagation is correct and typed, and the cache decorator pattern is properly implemented. Four minor observations are noted below — none block UI wiring; all are acceptable for the current scope.

---

## Review Scope

| File | Role |
|------|------|
| `src/app/chemistry/models/element.js` | Domain model — Element |
| `src/app/chemistry/models/compound.js` | Domain model — Compound |
| `src/app/chemistry/models/searchResult.js` | Domain model — pagination wrapper |
| `src/app/chemistry/repositories/compoundRepository.js` | Abstract base class |
| `src/app/chemistry/repositories/errors/repositoryError.js` | Typed error |
| `src/app/chemistry/repositories/pubChemCompoundRepository.js` | PubChem implementation |
| `src/app/chemistry/repositories/cachedCompoundRepository.js` | Cache decorator |
| `src/app/chemistry/repositories/cachedCompoundRepository.stories.jsx` | Decorator story tests |
| `src/app/chemistry/repositories/pubChemCompoundRepository.stories.jsx` | PubChem story tests |

---

## Repository Boundaries

```mermaid
graph TB
    subgraph UI["UI Layer (Feature 2 ✅)"]
        PAGE[chemistry/page.js]
    end

    subgraph Repositories["Repository Layer"]
        CACHE[CachedCompoundRepository\ndecorator]
        PUBCHEM[PubChemCompoundRepository\nPubChem PUG REST]
        BASE[CompoundRepository\nabstract base]
    end

    subgraph Models["Domain Models"]
        COMPOUND[Compound]
        ELEMENT[Element]
        SEARCHRESULT[SearchResult]
        REPOERROR[RepositoryError]
    end

    subgraph External["External"]
        PUBCHEMAPI[PubChem PUG REST API]
    end

    PAGE --> CACHE
    CACHE --> PUBCHEM
    PUBCHEM --> BASE
    CACHE --> BASE
    Repositories --> Models
    PUBCHEM --> PUBCHEMAPI
```

**Assessment: ✅ Clean boundaries.**

- Models have zero dependency on PubChem shapes — they are pure domain objects.
- `PubChemCompoundRepository` extends `CompoundRepository` and maps API responses internally.
- `CachedCompoundRepository` decorates any `CompoundRepository` — it has no knowledge of PubChem.
- The UI only needs to hold a reference to a `CompoundRepository` instance; swapping PubChem for a static dataset requires no UI changes.

---

## Error Propagation

```mermaid
graph LR
    FETCH[fetch call] -->|network failure| NET["RepositoryError\nREPOSITORY_NETWORK_ERROR"]
    FETCH -->|non-2xx HTTP| API["RepositoryError\nREPOSITORY_API_ERROR\n(includes status + payload)"]
    FETCH -->|unparseable JSON| INV["RepositoryError\nREPOSITORY_INVALID_RESPONSE"]
    MAPPING[response mapping] -->|unexpected shape| MAP["RepositoryError\nREPOSITORY_MAPPING_ERROR"]
    CACHE[CachedCompoundRepository] -->|passthrough| UI["RepositoryError\nbubbles to caller"]
```

**Assessment: ✅ Correct and complete.**

- All three `fetch` failure modes are caught and re-thrown as typed `RepositoryError` instances.
- Response mapping failures (unexpected PubChem shape) are also typed — callers can distinguish API contract breaks from network failures.
- `RepositoryError` carries `isRepositoryError: true`, `code`, `status`, and `details` — the UI can inspect without `instanceof` checks.
- `CachedCompoundRepository` does not swallow errors from the inner repository; errors propagate naturally.
- Selective suppression (`suppressNotFound: true`) in `getById` and `searchByElement` fallback is localised, controlled, and documented in code.

---

## Cache Decorator Pattern

```mermaid
graph LR
    CALLER[UI caller] -->|searchByName('water')| CACHE
    CACHE -->|cache miss| INNER[inner repo]
    INNER -->|SearchResult| CACHE
    CACHE -->|stores under 'name:water'\nTTL = 15 min| MAP[(Map)]
    CACHE -->|returns result| CALLER
    CALLER -->|searchByName('water')| CACHE2[CachedCompoundRepository]
    CACHE2 -->|cache hit → skips inner| CALLER
```

**Assessment: ✅ Sound.**

- Keys are prefixed by method (`name:`, `element:`, `year:`, `id:`) — cross-method key collisions are impossible.
- Element keys are sorted before joining (`normalizeElementKeyPart`) — `['O','H']` and `['H','O']` produce the same cache key. ✅
- TTL is injectable via `nowFn` — TTL edge cases are fully exercised in story tests (`cache_TtlExpired_*`).
- Constructor validates that the inner repository exposes all four required methods (duck-type guard, not `instanceof`) — this is intentional and enables test mocks without subclassing.

---

## Observations & Risks

| # | Observation | Risk | Recommendation |
|---|-------------|------|----------------|
| 1 | `searchByName` cache key uses raw input — `'Water'` and `'water'` produce different keys | Low — PubChem is case-insensitive, so both will return equivalent results; the second just causes an extra network call | Acceptable. Add lowercase normalisation in a future pass if duplicate entries become observable. |
| 2 | `searchByYearRange` issues **O(yearScanLimit)** sequential HTTP requests (default 120) | Medium — first load will be slow; the UI must show a loading state | Expected given PubChem API limitations. `yearScanLimit` is configurable. Wire UI loading state before exposing this search mode. |
| 3 | Cache is an **unbounded `Map`** — no eviction by size | Low — browser sessions are short-lived; typical usage well under any practical limit | Acceptable for current scope. Add LRU eviction if cache hits exceed ~1 000 entries in a session. |
| 4 | **Thundering herd** — two concurrent identical requests both miss the cache and both call the inner repo | Low — browser UI is single-threaded at the component level; concurrent calls are unlikely in practice | Acceptable. Add in-flight request de-duplication (promise coalescing) if concurrent search widgets are introduced. |

---

## Acceptance Criteria Validation

| AC | Status |
|----|--------|
| `Compound` model: id, name, molecularFormula, elements[], discoveryYear, coordinates[], bonds[] | ✅ |
| `Element` model: atomicNumber, name, symbol, cpkColor, vanDerWaalsRadius | ✅ |
| `SearchResult` wraps compounds[] + totalCount + nextPageToken | ✅ |
| Models are plain JS with no PubChem dependency | ✅ |
| `CompoundRepository` defines all four methods, throws "not implemented" | ✅ |
| `PubChemCompoundRepository` implements all four methods against PubChem PUG REST | ✅ |
| Network/API errors surfaced as typed `RepositoryError` | ✅ |
| Cache keyed by `type:params`, checked before network | ✅ |
| Cache has 15-min TTL, session-scoped | ✅ |
| Second identical query does not trigger a second network call | ✅ |

---

## Clearance

All three clearance items are complete. The data abstraction layer is wired and in production on the `/chemistry` page.

1. ✅ **Feature 2 — Search & Filter UI** — `CachedCompoundRepository(new PubChemCompoundRepository())` is instantiated in `page.js` and passed to `useCompoundSearch`.
2. ✅ **Loading state** — `CompoundResultsList` shows a spinner while `isLoading` is true; `useCompoundSearch` sets `isLoading` eagerly on debounce initiation.
3. ✅ **`RepositoryError` surfaced** — `CompoundResultsList.getRepositoryErrorMessage()` maps all four `RepositoryError` codes (`REPOSITORY_NETWORK_ERROR`, `REPOSITORY_API_ERROR`, `REPOSITORY_INVALID_RESPONSE`, generic fallback) to user-friendly messages.
