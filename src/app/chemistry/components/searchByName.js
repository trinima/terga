'use client';

function SearchByName({ value, onChange, onClear, onCommit, isLoading = false, hasNoMatch = false, hasResults = false }) {
    function handleInputChange(event) {
        onChange(event.target.value);
    }

    function handleClearClick() {
        onClear();
    }

    function handleInputBlur() {
        if (typeof onCommit === "function") {
            onCommit();
        }
    }

    function handleInputKeyDown(event) {
        if (event.key !== "Enter") {
            return;
        }

        if (typeof onCommit === "function") {
            onCommit();
        }
    }

    return <div className="flex flex-col gap-2">
        <label htmlFor="compound-name-filter" className="text-sm font-medium text-gray-700">Name</label>
        <div className="flex items-center gap-2">
            <input
                id="compound-name-filter"
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                type="text"
                placeholder="Search compounds by name"
                value={value}
                onChange={handleInputChange}
                onBlur={handleInputBlur}
                onKeyDown={handleInputKeyDown}
            />
            <button
                type="button"
                className="rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-700 disabled:opacity-60"
                onClick={handleClearClick}
                disabled={value.trim() === ""}
            >
                Clear
            </button>
        </div>

        {isLoading && <p className="text-xs text-gray-500">Searching...</p>}
        {!isLoading && hasNoMatch && <p className="text-xs text-gray-500">No compounds found.</p>}
        {!isLoading && hasResults && <p className="text-xs text-gray-500">Compounds found.</p>}
    </div>;
}

export { SearchByName };
