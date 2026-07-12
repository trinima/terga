'use client';

import { useCallback, useMemo, useState } from "react";
import { SearchFiltersPanel } from "./components/searchFiltersPanel";
import { CompoundResultsList } from "./components/compoundResultsList";
import { CompoundDetailPanel } from "./components/compoundDetailPanel";
import { useCompoundSearch } from "./hooks/useCompoundSearch";
import { CachedCompoundRepository } from "./repositories/cachedCompoundRepository.js";
import { PubChemCompoundRepository } from "./repositories/pubChemCompoundRepository.js";

const PUBCHEM_PROXY_BASE_URL = '/api/pubchem';

export default function ChemistryPage() {
    const compoundRepository = useMemo(() => {
        const isBrowser = typeof window !== 'undefined' && typeof window.fetch === 'function';
        const resolvedBaseUrl = isBrowser
            ? `${window.location.origin}${PUBCHEM_PROXY_BASE_URL}`
            : PUBCHEM_PROXY_BASE_URL;

        return new CachedCompoundRepository({
            inner: new PubChemCompoundRepository({
                fetchImpl: isBrowser ? window.fetch.bind(window) : globalThis.fetch,
                baseUrl: resolvedBaseUrl,
            })
        });
    }, []);

    const {
        name,
        setName,
        commitNameSearch,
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
    const [selectedCompoundId, setSelectedCompoundId] = useState(null);
    const [detailCompound, setDetailCompound] = useState(null);
    const [detailIsLoading, setDetailIsLoading] = useState(false);
    const [detailError, setDetailError] = useState(null);

    const handleSelectCompound = useCallback(async (compoundId) => {
        setSelectedCompoundId(compoundId);
        setDetailCompound(null);
        setDetailError(null);
        setDetailIsLoading(true);

        try {
            const compound = await compoundRepository.getById(compoundId);
            setDetailCompound(compound);
        } catch (err) {
            setDetailError(err);
        } finally {
            setDetailIsLoading(false);
        }
    }, [compoundRepository]);

    const handleCloseDetail = useCallback(() => {
        setSelectedCompoundId(null);
        setDetailCompound(null);
        setDetailError(null);
        setDetailIsLoading(false);
    }, []);

    return <div className="w-full px-4 py-6 md:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-6xl">
            <h1 className="mb-6 text-3xl font-bold">Chemistry Compound Search</h1>
            <div className="grid gap-6 lg:grid-cols-[minmax(280px,1fr)_minmax(0,2fr)]">
                <SearchFiltersPanel
                    name={name}
                    onNameChange={setName}
                    onNameClear={() => setName("")}
                    onNameCommit={commitNameSearch}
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
                {selectedCompoundId ? <CompoundDetailPanel
                    compound={detailCompound}
                    isLoading={detailIsLoading}
                    error={detailError}
                    onClose={handleCloseDetail}
                /> : <CompoundResultsList
                    results={results}
                    isLoading={isLoading}
                    error={error}
                    hasNoActiveFilter={hasNoActiveFilter}
                    hasOnlyYearFilter={hasOnlyYearFilter}
                    onSelectCompound={handleSelectCompound}
                />}
            </div>
        </div>
    </div>;
}