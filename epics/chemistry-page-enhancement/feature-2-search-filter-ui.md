# Feature: CHEM: Compound Search & Filter UI

**Description:** A search/filter panel on the chemistry page that lets users find compounds by name, element, or discovery year.

**Priority:** High
**Tags:** UI, Search, Chemistry
**Dependencies:** Feature 1 (Data Abstraction Layer)

---

## PBI 1: Search by name

**Description:** As a user, I want to type a compound name and see matching results so that I can quickly find a specific chemical.

**Acceptance Criteria:**
- Text input triggers search via `CompoundRepository.searchByName()`
- Input is debounced (e.g., 300ms) to avoid firing a request on every keystroke
- Loading state is shown while a search is in flight
- Empty/no-match state shows a clear "no compounds found" message
- Clearing the input clears the results

**Priority:** High
**Story Points:** 3
**Tags:** UI, Search
**Dependencies:** Feature 1

---

## PBI 2: Search by element

**Description:** As a user, I want to filter or search by one or more elements so that I can find all compounds containing that element, or view the element itself.

**Acceptance Criteria:**
- Element picker allows single or multi-select (e.g., a searchable dropdown or tag input of element symbols/names)
- Selecting element(s) calls `CompoundRepository.searchByElement()` and returns compounds containing all selected elements
- Selecting a single element also offers a way to view that element as a standalone entry (name, atomic number, symbol, etc.) separate from compound results
- Multi-element selection is combinable with name search and year range (AND logic)
- Loading and empty states match PBI 1 behavior

**Priority:** High
**Story Points:** 5
**Tags:** UI, Search
**Dependencies:** Feature 1

---

## PBI 3: Filter by discovery year range

**Description:** As a user, I want to filter compounds by a "from" and "to" discovery year so that I can explore chemistry history by era.

**Acceptance Criteria:**
- Two numeric inputs: "From Year" and "To Year"
- Filtering is inclusive on both ends (a compound discovered exactly in the "From" or "To" year is included)
- Validation: "From Year" cannot exceed "To Year"; only numeric input accepted; no decimal or non-numeric characters
- Leaving both fields blank returns unfiltered results (year filter is optional)
- Combinable with name search and element filter (AND logic)

**Priority:** Medium
**Story Points:** 3
**Tags:** UI, Search
**Dependencies:** Feature 1

---

## PBI 4: Compound results list

**Description:** As a user, I want to see a list of matching compounds with key details so that I can pick the one I want to explore.

**Acceptance Criteria:**
- Each result row displays: compound name, molecular formula, discovery year
- Clicking a result opens the Compound Detail View (Feature 3) for that compound
- List supports pagination or "load more" if the API returns more results than fit on one page
- Results update reactively as any of the three filters (name, element, year) change
- Results list has a visually distinct empty/error state

**Priority:** High
**Story Points:** 3
**Tags:** UI, Search
**Dependencies:** PBI 1, PBI 2, PBI 3
