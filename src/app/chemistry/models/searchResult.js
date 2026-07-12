function normalizeCompounds(compounds) {
    if (compounds === undefined || compounds === null) {
        return [];
    }

    if (!Array.isArray(compounds)) {
        throw new Error('SearchResult "compounds" must be an array.');
    }

    return compounds;
}

function createSearchResult({ compounds, totalCount, nextPageToken }) {
    return {
        compounds: normalizeCompounds(compounds),
        totalCount: totalCount ?? 0,
        nextPageToken: nextPageToken ?? null,
    };
}

export { createSearchResult };