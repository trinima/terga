'use client';

import { createContext, useContext } from "react";

const CompoundRepositoryContext = createContext(null);

function CompoundRepositoryProvider({ repository, children }) {
    return <CompoundRepositoryContext.Provider value={repository}>
        {children}
    </CompoundRepositoryContext.Provider>;
}

function useCompoundRepository() {
    const repository = useContext(CompoundRepositoryContext);

    if (!repository) {
        throw new Error("useCompoundRepository must be used within CompoundRepositoryProvider.");
    }

    return repository;
}

export { CompoundRepositoryContext, CompoundRepositoryProvider, useCompoundRepository };
