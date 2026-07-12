'use client';

function getRepositoryErrorMessage(error) {
    if (!error) {
        return null;
    }

    if (error?.code === "REPOSITORY_NETWORK_ERROR") {
        return "Network issue while searching compounds. Check your connection and try again.";
    }

    if (error?.code === "REPOSITORY_API_ERROR") {
        if (error.status === 404) {
            return "Compound data was not found from the provider.";
        }

        if (typeof error.status === "number" && error.status >= 500) {
            return "Compound data service is temporarily unavailable. Please try again.";
        }

        return "Compound provider returned an unexpected response.";
    }

    if (error?.code === "REPOSITORY_INVALID_RESPONSE") {
        return "Compound provider returned malformed data.";
    }

    return "Unable to search compounds right now.";
}

function CompoundResultsList({
    results,
    isLoading,
    error,
    hasNoActiveFilter,
    hasOnlyYearFilter,
    onSelectCompound,
}) {
    const compounds = Array.isArray(results) ? results : [];
    const errorMessage = getRepositoryErrorMessage(error);

    return <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="mb-4 border-b border-gray-200 pb-3">
            <h2 className="text-xl font-semibold">Compound Results</h2>
            <p className="mt-1 text-sm text-gray-600">Reactive compound results for active filters.</p>
        </div>

        {errorMessage && <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {errorMessage}
        </div>}

        {!errorMessage && isLoading && <div className="flex min-h-64 items-center justify-center rounded-md border border-gray-200 bg-gray-50 p-6 text-sm text-gray-500">
            Searching compounds...
        </div>}

        {!errorMessage && !isLoading && hasOnlyYearFilter && <div className="flex min-h-64 items-center justify-center rounded-md border border-blue-200 bg-blue-50 p-6 text-sm text-blue-700">
            Year range is set. Enter a name or element to run a search.
        </div>}

        {!errorMessage && !isLoading && !hasOnlyYearFilter && hasNoActiveFilter && <div className="flex min-h-64 items-center justify-center rounded-md border border-gray-200 bg-gray-50 p-6 text-sm text-gray-500">
            Enter a name or element to search compounds.
        </div>}

        {!errorMessage && !isLoading && !hasNoActiveFilter && compounds.length === 0 && <div className="flex min-h-64 items-center justify-center rounded-md border border-yellow-200 bg-yellow-50 p-6 text-sm text-yellow-800">
            No compounds found.
        </div>}

        {!errorMessage && !isLoading && compounds.length > 0 && <ul className="divide-y divide-gray-200 rounded-md border border-gray-200">
            {compounds.map((compound) => (
                <li key={compound.id}>
                    <button
                        type="button"
                        className="w-full px-4 py-3 text-left hover:bg-gray-50"
                        onClick={() => onSelectCompound(compound.id)}
                    >
                        <p className="font-semibold text-gray-900">{compound.name}</p>
                        <p className="text-sm text-gray-600">Formula: {compound.molecularFormula}</p>
                        <p className="text-sm text-gray-600">
                            Discovery Year: {Number.isInteger(compound.discoveryYear) ? compound.discoveryYear : "Unknown"}
                        </p>
                    </button>
                </li>
            ))}
        </ul>}
    </section>;
}

export { CompoundResultsList, getRepositoryErrorMessage };
