import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useCompoundSearch } from '../../../app/chemistry/hooks/useCompoundSearch.js';
import { CachedCompoundRepository } from '../../../app/chemistry/repositories/cachedCompoundRepository.js';

const mountedHarnesses = [];

function createDeferred() {
    let resolve;
    let reject;

    const promise = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
    });

    return { promise, resolve, reject };
}

function createRepository({ searchByName, searchByElement } = {}) {
    return {
        searchByName: searchByName ?? vi.fn().mockResolvedValue({ compounds: [] }),
        searchByElement: searchByElement ?? vi.fn().mockResolvedValue({ compounds: [] }),
    };
}

function renderUseCompoundSearch(repository, options = {}) {
    const result = { current: null };
    const container = document.createElement('div');
    document.body.appendChild(container);

    const root = createRoot(container);

    function HookProbe() {
        result.current = useCompoundSearch(repository, options);
        return null;
    }

    act(() => {
        root.render(createElement(HookProbe));
    });

    const harness = {
        result,
        unmount() {
            act(() => {
                root.unmount();
            });
            container.remove();
        },
    };

    mountedHarnesses.push(harness);
    return harness;
}

async function advance(ms) {
    await act(async () => {
        vi.advanceTimersByTime(ms);
        await Promise.resolve();
    });
}

async function settle() {
    await act(async () => {
        await Promise.resolve();
    });
}

afterEach(() => {
    while (mountedHarnesses.length > 0) {
        const harness = mountedHarnesses.pop();
        harness.unmount();
    }

    vi.useRealTimers();
    vi.clearAllMocks();
});

describe('useCompoundSearch', () => {
    it('waits for debounce window before calling searchByName', async () => {
        vi.useFakeTimers();

        const repository = createRepository();
        const harness = renderUseCompoundSearch(repository, { debounceMs: 300 });

        act(() => {
            harness.result.current.setName('  water  ');
        });

        await advance(299);
        expect(repository.searchByName).not.toHaveBeenCalled();

        await advance(1);
        expect(repository.searchByName).toHaveBeenCalledTimes(1);
        expect(repository.searchByName).toHaveBeenCalledWith('water');
    });

    it('triggers backing repository on miss and skips duplicate network work on hit', async () => {
        vi.useFakeTimers();

        const backingRepository = {
            searchByName: vi.fn().mockResolvedValue({ compounds: [] }),
            searchByElement: vi.fn().mockResolvedValue({ compounds: [] }),
            searchByYearRange: vi.fn().mockResolvedValue({ compounds: [] }),
            getById: vi.fn().mockResolvedValue({ id: '1', name: 'x', molecularFormula: 'H2O' }),
        };

        const cachedRepository = new CachedCompoundRepository({ inner: backingRepository });
        const harness = renderUseCompoundSearch(cachedRepository, { debounceMs: 300 });

        act(() => {
            harness.result.current.setName('water');
        });
        await advance(300);
        await settle();
        expect(backingRepository.searchByName).toHaveBeenCalledTimes(1);

        act(() => {
            harness.result.current.setName('');
        });

        act(() => {
            harness.result.current.setName('water');
        });
        await advance(300);
        await settle();

        expect(backingRepository.searchByName).toHaveBeenCalledTimes(1);
    });

    it('prefers searchByName when both name and elements are present', async () => {
        vi.useFakeTimers();

        const repository = createRepository();
        const harness = renderUseCompoundSearch(repository, { debounceMs: 300 });

        act(() => {
            harness.result.current.setElements(['H']);
            harness.result.current.setName('water');
        });

        await advance(300);
        await settle();

        expect(repository.searchByName).toHaveBeenCalledTimes(1);
        expect(repository.searchByElement).not.toHaveBeenCalled();
    });

    it('applies element and year filters on top of primary result page', async () => {
        vi.useFakeTimers();

        const compounds = [
            {
                id: 'a',
                name: 'Water',
                molecularFormula: 'H2O',
                elements: ['H', 'O'],
                discoveryYear: 1783,
            },
            {
                id: 'b',
                name: 'Hydrogen',
                molecularFormula: 'H2',
                elements: ['H'],
                discoveryYear: 1766,
            },
            {
                id: 'c',
                name: 'Unknown Compound',
                molecularFormula: 'H2O',
                elements: ['H', 'O'],
                discoveryYear: null,
            },
            {
                id: 'd',
                name: 'Future Compound',
                molecularFormula: 'H2O',
                elements: ['H', 'O'],
                discoveryYear: 2005,
            },
        ];

        const repository = createRepository({
            searchByName: vi.fn().mockResolvedValue({ compounds }),
        });

        const harness = renderUseCompoundSearch(repository, { debounceMs: 300 });

        act(() => {
            harness.result.current.setElements(['H', 'O']);
            harness.result.current.setYearFrom('1700');
            harness.result.current.setYearTo('1900');
            harness.result.current.setName('water');
        });

        await advance(300);
        await settle();

        expect(harness.result.current.results.map((compound) => compound.id)).toEqual(['a']);
    });

    it('marks no active filter and performs no repository call when only year is set', async () => {
        vi.useFakeTimers();

        const repository = createRepository();
        const harness = renderUseCompoundSearch(repository, { debounceMs: 300 });

        act(() => {
            harness.result.current.setYearFrom('1900');
            harness.result.current.setYearTo('2000');
        });

        await settle();

        expect(harness.result.current.hasNoActiveFilter).toBe(true);
        expect(harness.result.current.results).toEqual([]);
        expect(repository.searchByName).not.toHaveBeenCalled();
        expect(repository.searchByElement).not.toHaveBeenCalled();
    });

    it('exposes repository errors and clears stale results', async () => {
        vi.useFakeTimers();

        const repositoryError = new Error('repository offline');
        const repository = createRepository({
            searchByName: vi
                .fn()
                .mockResolvedValueOnce({
                    compounds: [
                        {
                            id: '962',
                            name: 'Water',
                            molecularFormula: 'H2O',
                            elements: ['H', 'O'],
                            discoveryYear: 1783,
                        },
                    ],
                })
                .mockRejectedValueOnce(repositoryError),
        });

        const harness = renderUseCompoundSearch(repository, { debounceMs: 300 });

        act(() => {
            harness.result.current.setName('water');
        });
        await advance(300);
        await settle();

        expect(harness.result.current.results).toHaveLength(1);
        expect(harness.result.current.error).toBeNull();

        act(() => {
            harness.result.current.setName('ethanol');
        });
        await advance(300);
        await settle();

        expect(harness.result.current.error).toBe(repositoryError);
        expect(harness.result.current.results).toEqual([]);
        expect(harness.result.current.isLoading).toBe(false);
    });

    it('toggles loading true during pending primary search and false on completion', async () => {
        vi.useFakeTimers();

        const deferred = createDeferred();
        const repository = createRepository({
            searchByName: vi.fn(() => deferred.promise),
        });

        const harness = renderUseCompoundSearch(repository, { debounceMs: 300 });

        act(() => {
            harness.result.current.setName('water');
        });

        await advance(300);

        expect(harness.result.current.isLoading).toBe(true);
        expect(harness.result.current.error).toBeNull();

        await act(async () => {
            deferred.resolve({
                compounds: [
                    {
                        id: '962',
                        name: 'Water',
                        molecularFormula: 'H2O',
                        elements: ['H', 'O'],
                        discoveryYear: 1783,
                    },
                ],
            });
            await Promise.resolve();
        });

        expect(harness.result.current.isLoading).toBe(false);
        expect(harness.result.current.error).toBeNull();
    });
});
