'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const DEFAULT_DEBOUNCE_MS = 300;

function normalizeName(value) {
    return typeof value === "string" ? value : "";
}

function normalizeElements(elements) {
    if (!Array.isArray(elements)) {
        return [];
    }

    return [...new Set(elements
        .map((element) => String(element).trim())
        .filter((element) => element !== ""))];
}

function normalizeYear(value) {
    if (value === "" || value === null || value === undefined) {
        return null;
    }

    const numeric = typeof value === "number" ? value : Number(value);

    if (!Number.isInteger(numeric)) {
        return null;
    }

    return numeric;
}

function matchesAllElements(compound, requiredElements) {
    if (requiredElements.length === 0) {
        return true;
    }

    const compoundElements = Array.isArray(compound?.elements)
        ? compound.elements.map((element) => String(element).toLowerCase())
        : [];

    return requiredElements.every((element) => compoundElements.includes(element.toLowerCase()));
}

function matchesYearRange(compound, fromYear, toYear) {
    if (fromYear === null && toYear === null) {
        return true;
    }

    const discoveryYear = compound?.discoveryYear;
    if (!Number.isInteger(discoveryYear)) {
        return false;
    }

    if (fromYear !== null && discoveryYear < fromYear) {
        return false;
    }

    if (toYear !== null && discoveryYear > toYear) {
        return false;
    }

    return true;
}

function useCompoundSearch(repository, { debounceMs = DEFAULT_DEBOUNCE_MS } = {}) {
    const [name, setName] = useState("");
    const [elements, setElements] = useState([]);
    const [yearFrom, setYearFrom] = useState("");
    const [yearTo, setYearTo] = useState("");

    const [debouncedName, setDebouncedName] = useState("");
    const [baseResults, setBaseResults] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const requestIdRef = useRef(0);

    const normalizedName = useMemo(() => normalizeName(name).trim(), [name]);
    const normalizedElements = useMemo(() => normalizeElements(elements), [elements]);

    const normalizedYearFrom = useMemo(() => normalizeYear(yearFrom), [yearFrom]);
    const normalizedYearTo = useMemo(() => normalizeYear(yearTo), [yearTo]);

    const commitNameSearch = useCallback(() => {
        setDebouncedName(normalizedName);
    }, [normalizedName]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            setDebouncedName(normalizedName);
        }, debounceMs);

        return () => {
            clearTimeout(timeoutId);
        };
    }, [normalizedName, debounceMs]);

    const primaryMode = useMemo(() => {
        if (normalizedName !== "") {
            return "name";
        }

        if (normalizedElements.length > 0) {
            return "element";
        }

        return "none";
    }, [normalizedName, normalizedElements]);

    const hasNoActiveFilter = primaryMode === "none";

    useEffect(() => {
        let isDisposed = false;
        const currentRequestId = requestIdRef.current + 1;
        requestIdRef.current = currentRequestId;

        if (primaryMode === "none") {
            setBaseResults([]);
            setIsLoading(false);
            setError(null);
            return undefined;
        }

        if (primaryMode === "name" && debouncedName !== normalizedName) {
            setIsLoading(true);
            setError(null);
            return undefined;
        }

        async function runPrimarySearch() {
            try {
                setIsLoading(true);
                setError(null);

                const searchResult = primaryMode === "name"
                    ? await repository.searchByName(debouncedName)
                    : await repository.searchByElement(normalizedElements);

                if (isDisposed || requestIdRef.current !== currentRequestId) {
                    return;
                }

                setBaseResults(Array.isArray(searchResult?.compounds) ? searchResult.compounds : []);
                setIsLoading(false);
            } catch (caughtError) {
                if (isDisposed || requestIdRef.current !== currentRequestId) {
                    return;
                }

                setBaseResults([]);
                setError(caughtError);
                setIsLoading(false);
            }
        }

        runPrimarySearch();

        return () => {
            isDisposed = true;
        };
    }, [repository, primaryMode, debouncedName, normalizedName, normalizedElements]);

    const results = useMemo(() => {
        return baseResults.filter((compound) => {
            const passesElements = primaryMode === "name"
                ? matchesAllElements(compound, normalizedElements)
                : true;

            if (!passesElements) {
                return false;
            }

            return matchesYearRange(compound, normalizedYearFrom, normalizedYearTo);
        });
    }, [baseResults, primaryMode, normalizedElements, normalizedYearFrom, normalizedYearTo]);

    return {
        name,
        elements,
        yearFrom,
        yearTo,
        setName,
        commitNameSearch,
        setElements,
        setYearFrom,
        setYearTo,
        results,
        isLoading,
        error,
        hasNoActiveFilter,
    };
}

export { DEFAULT_DEBOUNCE_MS, useCompoundSearch };
