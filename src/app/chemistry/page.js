'use client';

import { useCallback, useMemo } from "react";
import { SearchFiltersPanel } from "./components/searchFiltersPanel";
import { CompoundResultsList } from "./components/compoundResultsList";
import { useCompoundSearch } from "./hooks/useCompoundSearch";
import { CachedCompoundRepository } from "./repositories/cachedCompoundRepository.js";
import { PubChemCompoundRepository } from "./repositories/pubChemCompoundRepository.js";

export default function ChemistryPage() {
    const compoundRepository = useMemo(() => {
        return new CachedCompoundRepository({
            inner: new PubChemCompoundRepository()
        });
    }, []);

    const {
        name,
        setName,
        elements,
        setElements,
        yearFrom,
        setYearFrom,
        yearTo,
        setYearTo,
        results,
        isLoading,
        error,
        hasNoActiveFilter,
    } = useCompoundSearch(compoundRepository);

    const hasNoMatch = !isLoading && !error && name.trim() !== "" && results.length === 0;
    const hasResults = !isLoading && !error && results.length > 0;
    const hasYearFilter = yearFrom !== "" || yearTo !== "";
    const hasOnlyYearFilter = hasNoActiveFilter && hasYearFilter;

    const handleSelectCompound = useCallback((compoundId) => {
        // Feature 3 will replace this stub with detail-view navigation.
        console.info("Feature 3 detail view placeholder for compound", compoundId);
    }, []);

    return <div className="w-full px-4 py-6 md:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-6xl">
            <h1 className="mb-6 text-3xl font-bold">Chemistry Compound Search</h1>
            <div className="grid gap-6 lg:grid-cols-[minmax(280px,1fr)_minmax(0,2fr)]">
                <SearchFiltersPanel
                    name={name}
                    onNameChange={setName}
                    onNameClear={() => setName("")}
                    elements={elements}
                    onElementsChange={setElements}
                    yearFrom={yearFrom}
                    yearTo={yearTo}
                    onYearFromChange={setYearFrom}
                    onYearToChange={setYearTo}
                    isLoading={isLoading}
                    hasNoMatch={hasNoMatch}
                    hasResults={hasResults}
                />
                <CompoundResultsList
                    results={results}
                    isLoading={isLoading}
                    error={error}
                    hasNoActiveFilter={hasNoActiveFilter}
                    hasOnlyYearFilter={hasOnlyYearFilter}
                    onSelectCompound={handleSelectCompound}
                />
            </div>
        </div>
    </div>;
}