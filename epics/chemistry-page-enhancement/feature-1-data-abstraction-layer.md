# Feature: CHEM: Data Abstraction Layer & PubChem Integration

**Description:** Establish a provider-agnostic data service so that PubChem is the live backend now, but a static dataset can be swapped in later without touching the UI.

**Status:** ✅ Complete
**Priority:** High
**Tags:** Foundation, Data, Chemistry
**Dependencies:** None — this is the foundation

---

## Implementation Summary

All four PBIs are delivered. The data layer is fully implemented with plain JS factory functions for models, an abstract base class for the repository contract, a PubChem PUG REST implementation, and an in-memory TTL cache decorator.

Tests are implemented as Storybook `play` stories co-located with their source files (sibling pattern), not in a separate `tests/` folder.

**Delivered files:**
```
src/app/chemistry/
  models/
    element.js                                      ← Element model factory
    element.stories.jsx                             ← Model stories
    compound.js                                     ← Compound model factory
    compound.stories.jsx                            ← Model stories
    searchResult.js                                 ← SearchResult model factory
    searchResult.stories.jsx                        ← Model stories
  repositories/
    compoundRepository.js                           ← Abstract base class
    pubChemCompoundRepository.js                    ← PubChem implementation
    pubChemCompoundRepository.stories.jsx           ← Repository stories
    cachedCompoundRepository.js                     ← Cache decorator
    cachedCompoundRepository.stories.jsx            ← Cache stories
    errors/
      repositoryError.js                            ← Typed error class
```

---

## PBI 1: Define compound and element data models

**Status:** ✅ Complete

**Description:** As a developer, I need shared `Compound` and `Element` data models so that every layer of the app (repository, search UI, detail view, renderers) works against a single consistent shape, regardless of the data source.

**Acceptance Criteria:**
- ✅ `Compound` model includes: id, name, molecular formula, list of constituent elements, discovery year, and 3D atomic coordinates/bonds
- ✅ `Element` model includes: atomic number, name, symbol, CPK color, van der Waals radius
- ✅ `SearchResult` model wraps a list of compounds plus pagination metadata (total count, next page token/offset)
- ✅ Models are plain JS factory functions/classes with no dependency on PubChem-specific shapes
- ✅ Unit tests validate model construction with valid and missing optional fields

**Implementation Notes:**
- All three models are plain factory functions (`createElement`, `createCompound`, `createSearchResult`) that validate required fields at construction time and normalize optional array fields to `[]` and optional scalars to `null`.
- Story tests are implemented as Storybook `play` functions in sibling `.stories.jsx` files rather than a separate test folder.
- `Element` is intentionally separate from the existing `Atom` class in `logical.js`; `Atom` is a runtime rendering unit, `Element` is a domain data model.

**Priority:** High
**Story Points:** 2
**Tags:** Foundation, Data
**Dependencies:** None

---

## PBI 2: Build abstract `CompoundRepository` interface

**Status:** ✅ Complete

**Description:** As a developer, I need an abstract repository contract so that the UI can query compounds without knowing whether the data comes from PubChem or a future static dataset.

**Acceptance Criteria:**
- ✅ Interface (base class) defines: `searchByName(name)`, `searchByElement(elements)`, `searchByYearRange(fromYear, toYear)`, `getById(id)`
- ✅ Each method returns a `Promise<SearchResult>` (or `Promise<Compound>` for `getById`)
- ✅ Base class throws a clear "not implemented" error if a concrete repository doesn't override a method
- ✅ Documented with usage examples for future implementers (e.g., a future `StaticCompoundRepository`)

**Implementation Notes:**
- `CompoundRepository` is an ES class with private `#throwNotImplemented` helper and JSDoc usage examples at the top of the file.
- A companion typed error class (`RepositoryError`) was added in `errors/repositoryError.js` with static helpers for network, API, and invalid-response failure cases.

**Priority:** High
**Story Points:** 2
**Tags:** Foundation, Data, Architecture
**Dependencies:** PBI 1

---

## PBI 3: Implement `PubChemCompoundRepository`

**Status:** ✅ Complete

**Description:** As a user, I need the app to fetch real compound data from PubChem so that name, element, and year searches return accurate results.

**Acceptance Criteria:**
- ✅ Implements all four `CompoundRepository` methods against PubChem's REST API (PUG REST)
- ✅ `searchByName` uses PubChem's name-search endpoint and maps results to `Compound` models
- ✅ `searchByElement` uses PubChem's formula/element search and maps results to `Compound` models; falls back to `fastformula` endpoint on 400/404
- ✅ `searchByYearRange` filters results by discovery year (inclusive on both ends); compounds missing a discovery year are excluded
- ✅ `getById` fetches full compound detail including 3D coordinates and bonds for rendering (parallel fetch of property, 3D detail, and description endpoints)
- ✅ Network/API errors are caught and surfaced as `RepositoryError` with typed `code` field
- ✅ Mocked fetch stories confirm correct mapping from sample PubChem JSON to `Compound` model

**Implementation Notes:**
- Constructor accepts injectable `fetchImpl`, `baseUrl`, `maxResults`, and `yearScanLimit` for testability.
- `searchByElement` normalises symbols to title-case and de-duplicates before querying.
- `searchByYearRange` scans discovery-date annotation candidates up to `yearScanLimit` (default 120), then fetches description text for each CID and extracts the first 4-digit year with regex.
- `getById` issues three parallel requests via `Promise.all`; description 404s are suppressed so `discoveryYear` falls back to `null` without failing the call.
- 50 Storybook stories cover constructor validation, happy-path mapping, pagination, fallback, URL encoding, and all `RepositoryError` variants.

**Priority:** High
**Story Points:** 5
**Tags:** Data, Integration, PubChem
**Dependencies:** PBI 1, PBI 2

---

## PBI 4: Add result caching

**Status:** ✅ Complete

**Description:** As a user, I need repeated searches to feel fast so that browsing compounds doesn't hit PubChem's API on every click.

**Acceptance Criteria:**
- ✅ In-memory cache keyed by search type + parameters (e.g., `name:water`, `element:H,O`, `year:1770-1800`)
- ✅ Cache is checked before any repository call; cache hits skip the network request entirely
- ✅ Cache has a 15-minute TTL (configurable via `ttlMs`) to avoid staleness
- ✅ Cache is scoped per instance (browser session); not persisted to disk or `localStorage`
- ✅ Story tests confirm a second identical query does not trigger a second network call

**Implementation Notes:**
- `CachedCompoundRepository` is a decorator that wraps any `CompoundRepository` instance via constructor injection.
- Cache keys use method-specific prefixes: `name:`, `element:`, `year:`, `id:`.
- `searchByElement` sorts symbols before building the cache key so `['O','H']` and `['H','O']` resolve to the same entry.
- Errors from the inner repository are not cached; a failed call is retried on the next request.
- `nowFn` is injectable for deterministic TTL testing without real timers.
- 18 Storybook stories cover cache hit/miss, TTL expiry, cross-method key isolation, error non-caching, and instance independence.

**Priority:** Medium
**Story Points:** 3
**Tags:** Performance, Data
**Dependencies:** PBI 3
