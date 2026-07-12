const useCompoundSearchTestOutline = {
    target: "useCompoundSearch",
    goal: "Define unit test scenarios before implementation (Task 10).",
    setupNotes: [
        "Use fake timers to control debounce behavior deterministically.",
        "Use a hook renderer to observe current state and state transitions.",
        "Mock repository methods: searchByName and searchByElement.",
        "Treat repository response as: { compounds: [...] }.",
    ],
    cases: [
        {
            id: "debounce-name-search",
            requirement: "Debounce timing",
            title: "waits for debounce window before calling searchByName",
            arrange: [
                "Render hook with debounceMs = 300.",
                "Set name to a non-empty value.",
            ],
            act: [
                "Advance fake timers to 299ms.",
                "Advance 1ms more (300ms total).",
            ],
            assert: [
                "searchByName is not called before 300ms.",
                "searchByName is called once at/after 300ms with trimmed name.",
            ],
        },
        {
            id: "cache-miss-vs-hit",
            requirement: "Cache hit vs miss",
            title: "triggers backing repository on miss and skips duplicate network work on hit",
            arrange: [
                "Wrap a mocked backing repository with CachedCompoundRepository.",
                "Render hook using the cached repository.",
            ],
            act: [
                "Run first name query and let debounce + async resolve complete.",
                "Clear and reapply the same name query; let debounce + async resolve complete.",
            ],
            assert: [
                "First query increments backing repository call count (cache miss).",
                "Second identical query does not increment backing call count (cache hit).",
            ],
        },
        {
            id: "primary-filter-priority",
            requirement: "Primary-filter selection (name > element)",
            title: "prefers searchByName when both name and elements are present",
            arrange: [
                "Render hook and set elements to at least one symbol.",
                "Set name to a non-empty value.",
            ],
            act: [
                "Advance timers through debounce and wait for request completion.",
            ],
            assert: [
                "searchByName is called.",
                "searchByElement is not called while name is active.",
            ],
        },
        {
            id: "secondary-predicates",
            requirement: "Secondary predicate correctness",
            title: "applies element and year filters on top of primary result page",
            arrange: [
                "Mock primary search to return compounds with mixed elements and years.",
                "Use name as primary filter and set element + year secondary filters.",
            ],
            act: [
                "Complete debounce and request resolution.",
            ],
            assert: [
                "Only compounds matching all selected elements are retained.",
                "Only compounds inside inclusive year range are retained.",
                "Compounds missing discoveryYear are excluded when year filter is active.",
            ],
        },
        {
            id: "year-only-prompt-state",
            requirement: "Year-only prompt state",
            title: "marks no active filter and performs no repository call when only year is set",
            arrange: [
                "Render hook with empty name and empty elements.",
                "Set yearFrom and/or yearTo only.",
            ],
            act: [
                "Allow effects to settle.",
            ],
            assert: [
                "hasNoActiveFilter is true.",
                "results is empty.",
                "searchByName and searchByElement are not called.",
            ],
        },
        {
            id: "error-surfacing",
            requirement: "Error surfacing",
            title: "exposes repository errors and clears stale results",
            arrange: [
                "Mock active primary method to reject with an error.",
                "Optionally start from a prior successful query to ensure stale data can be observed.",
            ],
            act: [
                "Trigger search and wait for rejection path.",
            ],
            assert: [
                "error is set to the caught error instance.",
                "results is empty after failure.",
                "isLoading returns to false.",
            ],
        },
        {
            id: "loading-transitions",
            requirement: "Loading flag transitions",
            title: "toggles loading true during pending primary search and false on completion",
            arrange: [
                "Mock primary method with a deferred promise.",
                "Trigger an active primary query.",
            ],
            act: [
                "Observe state before promise resolve/reject, then settle the promise.",
            ],
            assert: [
                "isLoading is true while request is in flight.",
                "isLoading is false after completion.",
                "error is null for successful completion.",
            ],
        },
    ],
};

export { useCompoundSearchTestOutline };
