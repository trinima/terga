'use client';

import { SearchByName } from "./searchByName";
import { ElementPicker } from "./elementPicker";
import { YearRangeFilter } from "./yearRangeFilter";

function SearchFiltersPanel({
    name,
    onNameChange,
    onNameClear,
    onNameCommit,
    elements,
    onElementsChange,
    yearFrom,
    yearTo,
    onYearFromChange,
    onYearToChange,
    isLoading,
    hasNoMatch,
    hasResults,
}) {
    return <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <h2 className="text-xl font-semibold">Search & Filters</h2>
        <p className="mt-2 text-sm text-gray-600">Filter by name, element, and discovery year range.</p>

        <div className="mt-4 space-y-4">
            <SearchByName
                value={name}
                onChange={onNameChange}
                onClear={onNameClear}
                onCommit={onNameCommit}
                isLoading={isLoading}
                hasNoMatch={hasNoMatch}
                hasResults={hasResults}
            />

            <ElementPicker
                value={elements}
                onChange={onElementsChange}
            />

            <YearRangeFilter
                yearFrom={yearFrom}
                yearTo={yearTo}
                onYearFromChange={onYearFromChange}
                onYearToChange={onYearToChange}
            />
        </div>
    </section>;
}

export { SearchFiltersPanel };
