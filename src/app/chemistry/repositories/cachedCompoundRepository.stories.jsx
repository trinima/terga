import { expect } from 'storybook/test';

import { CachedCompoundRepository } from './cachedCompoundRepository.js';
import { RepositoryError } from './errors/repositoryError.js';

const meta = {
    title: 'Chemistry/Repositories/CachedCompoundRepository',
    tags: ['ai-generated'],
    render: () => null,
};

export default meta;

// --- Fixtures ---

function emptySearchResult() {
    return { compounds: [], totalCount: 0, nextPageToken: null };
}

function stubSearchResult(label = 'Water') {
    return {
        compounds: [
            {
                id: '962',
                name: label,
                molecularFormula: 'H2O',
                elements: ['H', 'O'],
                discoveryYear: null,
                coordinates: [],
                bonds: [],
            },
        ],
        totalCount: 1,
        nextPageToken: null,
    };
}

function stubCompound(id) {
    return {
        id: String(id),
        name: `Compound ${id}`,
        molecularFormula: 'H2O',
        elements: ['H', 'O'],
        discoveryYear: null,
        coordinates: [],
        bonds: [],
    };
}

// --- Mock inner repository ---

function createMockInner(overrides = {}) {
    const calls = [];

    return {
        async searchByName(name) {
            calls.push(['searchByName', name]);
            return overrides.searchByName ? overrides.searchByName(name) : stubSearchResult(name);
        },
        async searchByElement(elements) {
            calls.push(['searchByElement', elements]);
            return overrides.searchByElement ? overrides.searchByElement(elements) : emptySearchResult();
        },
        async searchByYearRange(fromYear, toYear) {
            calls.push(['searchByYearRange', fromYear, toYear]);
            return overrides.searchByYearRange
                ? overrides.searchByYearRange(fromYear, toYear)
                : emptySearchResult();
        },
        async getById(id) {
            calls.push(['getById', id]);
            return overrides.getById ? overrides.getById(id) : stubCompound(id);
        },
        calls,
    };
}

// =============================================================================
// searchByName — cache behaviour
// =============================================================================

export const searchByName_FirstCall_DelegatesToInner = {
    play: async () => {
        const inner = createMockInner();
        const repo = new CachedCompoundRepository({ inner });

        await repo.searchByName('water');

        await expect(inner.calls.length).toBe(1);
        await expect(inner.calls[0]).toEqual(['searchByName', 'water']);
    },
};

export const searchByName_SecondIdenticalCall_SkipsInner = {
    play: async () => {
        const inner = createMockInner();
        const repo = new CachedCompoundRepository({ inner });

        await repo.searchByName('water');
        await repo.searchByName('water');

        await expect(inner.calls.length).toBe(1);
    },
};

export const searchByName_SecondIdenticalCall_ReturnsSameResult = {
    play: async () => {
        const inner = createMockInner();
        const repo = new CachedCompoundRepository({ inner });

        const first = await repo.searchByName('water');
        const second = await repo.searchByName('water');

        await expect(second).toEqual(first);
    },
};

export const searchByName_DifferentNames_BothCallInner = {
    play: async () => {
        const inner = createMockInner();
        const repo = new CachedCompoundRepository({ inner });

        await repo.searchByName('water');
        await repo.searchByName('ethanol');

        await expect(inner.calls.length).toBe(2);
    },
};

// =============================================================================
// searchByElement — cache behaviour
// =============================================================================

export const searchByElement_SecondIdenticalCall_SkipsInner = {
    play: async () => {
        const inner = createMockInner();
        const repo = new CachedCompoundRepository({ inner });

        await repo.searchByElement(['H', 'O']);
        await repo.searchByElement(['H', 'O']);

        await expect(inner.calls.length).toBe(1);
    },
};

export const searchByElement_ElementOrderNormalized_SameCacheKey = {
    play: async () => {
        const inner = createMockInner();
        const repo = new CachedCompoundRepository({ inner });

        await repo.searchByElement(['O', 'H']);
        await repo.searchByElement(['H', 'O']);

        await expect(inner.calls.length).toBe(1);
    },
};

// =============================================================================
// searchByYearRange — cache behaviour
// =============================================================================

export const searchByYearRange_SecondIdenticalCall_SkipsInner = {
    play: async () => {
        const inner = createMockInner();
        const repo = new CachedCompoundRepository({ inner });

        await repo.searchByYearRange(1770, 1800);
        await repo.searchByYearRange(1770, 1800);

        await expect(inner.calls.length).toBe(1);
    },
};

export const searchByYearRange_DifferentRanges_BothCallInner = {
    play: async () => {
        const inner = createMockInner();
        const repo = new CachedCompoundRepository({ inner });

        await repo.searchByYearRange(1700, 1800);
        await repo.searchByYearRange(1800, 1900);

        await expect(inner.calls.length).toBe(2);
    },
};

// =============================================================================
// getById — cache behaviour
// =============================================================================

export const getById_SecondIdenticalCall_SkipsInner = {
    play: async () => {
        const inner = createMockInner();
        const repo = new CachedCompoundRepository({ inner });

        await repo.getById('962');
        await repo.getById('962');

        await expect(inner.calls.length).toBe(1);
    },
};

export const getById_DifferentIds_BothCallInner = {
    play: async () => {
        const inner = createMockInner();
        const repo = new CachedCompoundRepository({ inner });

        await repo.getById('962');
        await repo.getById('3303');

        await expect(inner.calls.length).toBe(2);
    },
};

// =============================================================================
// Cross-method key isolation
// =============================================================================

export const cache_DifferentMethodsSameParam_SeparateCacheKeys = {
    play: async () => {
        const inner = createMockInner();
        const repo = new CachedCompoundRepository({ inner });

        await repo.searchByName('water');
        await repo.getById('water');

        await expect(inner.calls.length).toBe(2);
        await expect(inner.calls[0][0]).toBe('searchByName');
        await expect(inner.calls[1][0]).toBe('getById');
    },
};

export const cache_AllFourMethodsAreCachedIndependently = {
    play: async () => {
        const inner = createMockInner();
        const repo = new CachedCompoundRepository({ inner });

        await repo.searchByName('water');
        await repo.searchByElement(['H', 'O']);
        await repo.searchByYearRange(1700, 1800);
        await repo.getById('962');

        // Second round — all four should be cache hits
        await repo.searchByName('water');
        await repo.searchByElement(['H', 'O']);
        await repo.searchByYearRange(1700, 1800);
        await repo.getById('962');

        await expect(inner.calls.length).toBe(4);
    },
};

// =============================================================================
// TTL behaviour
// =============================================================================

export const cache_WithinTtl_SecondCallSkipsInner = {
    play: async () => {
        let currentTime = 0;
        const TTL = 1_000;
        const inner = createMockInner();
        const repo = new CachedCompoundRepository({ inner, ttlMs: TTL, nowFn: () => currentTime });

        await repo.searchByName('water');

        currentTime = TTL - 1;
        await repo.searchByName('water');

        await expect(inner.calls.length).toBe(1);
    },
};

export const cache_TtlExpired_CallsInnerAgain = {
    play: async () => {
        let currentTime = 0;
        const TTL = 1_000;
        const inner = createMockInner();
        const repo = new CachedCompoundRepository({ inner, ttlMs: TTL, nowFn: () => currentTime });

        await repo.searchByName('water');

        currentTime = TTL + 1;
        await repo.searchByName('water');

        await expect(inner.calls.length).toBe(2);
    },
};

export const cache_TtlExpiresAndRefreshesCache = {
    play: async () => {
        let currentTime = 0;
        const TTL = 1_000;
        const inner = createMockInner();
        const repo = new CachedCompoundRepository({ inner, ttlMs: TTL, nowFn: () => currentTime });

        await repo.searchByName('water'); // miss → inner call #1

        currentTime = TTL + 1;
        await repo.searchByName('water'); // expired → inner call #2, cache refreshed

        currentTime = TTL + 2;
        await repo.searchByName('water'); // within new TTL → cache hit, no inner call

        await expect(inner.calls.length).toBe(2);
    },
};

// =============================================================================
// Error handling
// =============================================================================

export const cache_InnerThrows_ErrorPropagated = {
    play: async () => {
        const inner = createMockInner({
            searchByName: () => {
                throw new RepositoryError('network error', { code: 'REPOSITORY_NETWORK_ERROR' });
            },
        });
        const repo = new CachedCompoundRepository({ inner });

        await expect(repo.searchByName('water')).rejects.toBeInstanceOf(RepositoryError);
    },
};

export const cache_InnerThrows_ErrorNotCached_RetryCallsInner = {
    play: async () => {
        let callCount = 0;
        const inner = createMockInner({
            searchByName: () => {
                callCount++;

                if (callCount === 1) {
                    throw new RepositoryError('temporary failure', { code: 'REPOSITORY_NETWORK_ERROR' });
                }

                return stubSearchResult();
            },
        });
        const repo = new CachedCompoundRepository({ inner });

        await expect(repo.searchByName('water')).rejects.toBeInstanceOf(RepositoryError);

        const result = await repo.searchByName('water');

        await expect(callCount).toBe(2);
        await expect(result.compounds).toHaveLength(1);
    },
};

// =============================================================================
// Instance isolation
// =============================================================================

export const cache_FreshInstance_DoesNotShareCacheWithOtherInstance = {
    play: async () => {
        const inner1 = createMockInner();
        const inner2 = createMockInner();
        const repo1 = new CachedCompoundRepository({ inner: inner1 });
        const repo2 = new CachedCompoundRepository({ inner: inner2 });

        await repo1.searchByName('water');
        await repo2.searchByName('water');

        await expect(inner1.calls.length).toBe(1);
        await expect(inner2.calls.length).toBe(1);
    },
};
