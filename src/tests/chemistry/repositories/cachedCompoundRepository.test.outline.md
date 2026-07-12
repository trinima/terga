# Test Outline: `CachedCompoundRepository`

**Source model:** `src/app/chemistry/repositories/cachedCompoundRepository.js` *(not yet implemented — task 12)*  
**Target stories file:** `src/app/chemistry/repositories/cachedCompoundRepository.stories.jsx`  
**Framework:** Storybook (`play` functions) / Vitest Storybook addon

---

## Assumed Interface (drives task 12 implementation)

```
class CachedCompoundRepository extends CompoundRepository {
    constructor({ inner, ttlMs = 900_000, nowFn = Date.now } = {})
    async searchByName(name)          → Promise<SearchResult>
    async searchByElement(elements)   → Promise<SearchResult>
    async searchByYearRange(from, to) → Promise<SearchResult>
    async getById(id)                 → Promise<Compound>
}
```

**Cache key format:**
- `name:{name}` — e.g., `name:water`
- `element:{sorted,joined}` — e.g., `element:H,O` (elements sorted to normalise order)
- `year:{from}-{to}` — e.g., `year:1770-1800`
- `id:{id}` — e.g., `id:962`

**Cache entry shape:** `{ value, expiresAt }` where `expiresAt = nowFn() + ttlMs`  
**Stale check:** `nowFn() >= expiresAt` → miss; call inner and refresh

---

## Setup/Fixtures

**`createMockInner(overrides)`**  
Returns a plain object implementing all four `CompoundRepository` methods plus a `.calls` array for spy tracking.  
`overrides` can supply a custom function per method to simulate errors or specific results.

**`stubSearchResult(label)`** — a minimal `SearchResult` with one compound  
**`stubCompound(id)`** — a minimal `Compound`  
**`emptySearchResult()`** — a `SearchResult` with empty compounds

**Dependencies to Mock:** Inner repository (plain object, not a real `CompoundRepository` subclass)

---

## Test Group 1: `searchByName` Cache Behaviour

### Test: `searchByName_FirstCall_DelegatesToInner`
**Scenario:** Fresh cache; first call for `'water'`  
**Expected Behavior:** Inner repository called exactly once with the correct argument

**Arrange:** `inner = createMockInner()`, `repo = new CachedCompoundRepository({ inner })`  
**Act:** `await repo.searchByName('water')`  
**Assert:**
- `inner.calls.length` equals `1`
- `inner.calls[0]` equals `['searchByName', 'water']`

---

### Test: `searchByName_SecondIdenticalCall_SkipsInner`
**Scenario:** Same name called twice; second call hits cache  
**Expected Behavior:** Inner called exactly once; both calls succeed

**Act:** `await repo.searchByName('water')` × 2  
**Assert:** `inner.calls.length` equals `1`

---

### Test: `searchByName_SecondIdenticalCall_ReturnsSameResult`
**Scenario:** Cache hit returns same data as original inner call  
**Expected Behavior:** Both results are deeply equal

**Act:** `first = await repo.searchByName('water')`, `second = await repo.searchByName('water')`  
**Assert:** `second` deep-equals `first`

---

### Test: `searchByName_DifferentNames_BothCallInner`
**Scenario:** Two different names → different cache keys  
**Expected Behavior:** Inner called twice

**Act:** `searchByName('water')`, `searchByName('ethanol')`  
**Assert:** `inner.calls.length` equals `2`

---

## Test Group 2: `searchByElement` Cache Behaviour

### Test: `searchByElement_SecondIdenticalCall_SkipsInner`
**Act:** `searchByElement(['H', 'O'])` × 2  
**Assert:** `inner.calls.length` equals `1`

---

### Test: `searchByElement_ElementOrderNormalized_SameCacheKey`
**Scenario:** `['O', 'H']` and `['H', 'O']` should resolve to the same sorted cache key  
**Expected Behavior:** Inner called only once across both calls

**Act:** `searchByElement(['O', 'H'])`, then `searchByElement(['H', 'O'])`  
**Assert:** `inner.calls.length` equals `1`

> **Implementation note:** Cache key must sort elements before joining: `[...elements].sort().join(',')` 

---

## Test Group 3: `searchByYearRange` Cache Behaviour

### Test: `searchByYearRange_SecondIdenticalCall_SkipsInner`
**Act:** `searchByYearRange(1770, 1800)` × 2  
**Assert:** `inner.calls.length` equals `1`

### Test: `searchByYearRange_DifferentRanges_BothCallInner`
**Act:** `searchByYearRange(1700, 1800)`, `searchByYearRange(1800, 1900)`  
**Assert:** `inner.calls.length` equals `2`

---

## Test Group 4: `getById` Cache Behaviour

### Test: `getById_SecondIdenticalCall_SkipsInner`
**Act:** `getById('962')` × 2  
**Assert:** `inner.calls.length` equals `1`

### Test: `getById_DifferentIds_BothCallInner`
**Act:** `getById('962')`, `getById('3303')`  
**Assert:** `inner.calls.length` equals `2`

---

## Test Group 5: Cross-Method Key Isolation

### Test: `cache_DifferentMethodsSameParam_SeparateCacheKeys`
**Scenario:** `searchByName('water')` and `getById('water')` must NOT share a cache entry  
**Expected Behavior:** Inner called twice (different prefixes in key)

**Assert:**
- `inner.calls.length` equals `2`
- `inner.calls[0][0]` equals `'searchByName'`
- `inner.calls[1][0]` equals `'getById'`

---

### Test: `cache_AllFourMethodsAreCachedIndependently`
**Scenario:** Call all 4 methods once, then again with the same params  
**Expected Behavior:** Inner called exactly 4 times total (second round all cache hits)

**Assert:** `inner.calls.length` equals `4`

---

## Test Group 6: TTL Behaviour

Inject `nowFn: () => currentTime` (mutable let variable) to control perceived time.

### Test: `cache_WithinTtl_SecondCallSkipsInner`
**Scenario:** `currentTime` advances to `ttlMs - 1` before second call (not yet expired)  
**Expected Behavior:** Cache still valid; inner called once

**Assert:** `inner.calls.length` equals `1`

---

### Test: `cache_TtlExpired_CallsInnerAgain`
**Scenario:** `currentTime` advances past `ttlMs` before second call  
**Expected Behavior:** Cache stale; inner called twice

**Assert:** `inner.calls.length` equals `2`

---

### Test: `cache_TtlExpiresAndRefreshesCache`
**Scenario:** First call → cached at T=0. Second call at T=ttl+1 → expired, inner called (refreshes cache). Third call at T=ttl+2 → within new TTL → cache hit  
**Expected Behavior:** Inner called exactly twice (not three times)

**Assert:** `inner.calls.length` equals `2`

---

## Test Group 7: Error Handling

### Test: `cache_InnerThrows_ErrorPropagated`
**Scenario:** Inner's `searchByName` always throws `RepositoryError`  
**Expected Behavior:** Error propagates to caller; `CachedCompoundRepository` does not swallow it

**Assert:** `repo.searchByName('water')` rejects with `RepositoryError`

---

### Test: `cache_InnerThrows_ErrorNotCached_RetryCallsInner`
**Scenario:** Inner throws on first call, succeeds on second  
**Expected Behavior:** Error is NOT cached; second call reaches inner again and succeeds

**Assert:**
- First call rejects with `RepositoryError`
- Second call resolves with a valid `SearchResult`
- `callCount` equals `2` (inner called twice)

---

## Test Group 8: Instance Isolation

### Test: `cache_FreshInstance_DoesNotShareCacheWithOtherInstance`
**Scenario:** Two separate `CachedCompoundRepository` instances, each with their own inner  
**Expected Behavior:** Caches are independent; each inner called once

**Assert:**
- `inner1.calls.length` equals `1`
- `inner2.calls.length` equals `1`

---

**Next Steps:**
The actual stories are implemented in `src/app/chemistry/repositories/cachedCompoundRepository.stories.jsx`.  
Once `CachedCompoundRepository` is implemented (task 12), stories should run green.  
Pass task 12 to `@dev-react`.
