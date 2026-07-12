import { expect } from 'storybook/test';

import { createSearchResult } from './searchResult.js';

const compound1 = { id: 'CID-962', name: 'Water', molecularFormula: 'H2O' };
const compound2 = { id: 'CID-280', name: 'Carbon Monoxide', molecularFormula: 'CO' };

const fullInput = {
    compounds: [compound1, compound2],
    totalCount: 2,
    nextPageToken: 'abc123',
};

const meta = {
    title: 'Chemistry/Models/SearchResult',
    tags: ['ai-generated'],
    render: () => null,
};

export default meta;

export const createSearchResult_AllFieldsProvided_ReturnsObjectWithAllProperties = {
    play: async () => {
        const result = createSearchResult(fullInput);

        await expect(result.compounds).toEqual([compound1, compound2]);
        await expect(result.totalCount).toBe(2);
        await expect(result.nextPageToken).toBe('abc123');
    },
};

export const createSearchResult_NoArgumentsPassed_AllFieldsDefaultCorrectly = {
    play: async () => {
        const result = createSearchResult({});

        await expect(result.compounds).toEqual([]);
        await expect(result.totalCount).toBe(0);
        await expect(result.nextPageToken).toBeNull();
    },
};

export const createSearchResult_CompoundsNull_DefaultsToEmptyArray = {
    play: async () => {
        const input = { compounds: null, totalCount: 5, nextPageToken: null };
        const result = createSearchResult(input);

        await expect(result.compounds).toEqual([]);
    },
};

export const createSearchResult_CompoundsUndefined_DefaultsToEmptyArray = {
    play: async () => {
        const input = { totalCount: 5 };
        const result = createSearchResult(input);

        await expect(result.compounds).toEqual([]);
    },
};

export const createSearchResult_CompoundsNotArray_ThrowsDescriptiveError = {
    play: async () => {
        const input = { compounds: { id: 'CID-962' } };

        await expect(() => createSearchResult(input)).toThrow(/compounds/);
        await expect(() => createSearchResult(input)).toThrow(/must be an array/);
    },
};

export const createSearchResult_CompoundsNotArray_StringValue_ThrowsError = {
    play: async () => {
        const input = { compounds: 'Water,Ethanol' };
        await expect(() => createSearchResult(input)).toThrow(/compounds/);
    },
};

export const createSearchResult_TotalCountNotProvided_DefaultsToZero = {
    play: async () => {
        const input = { compounds: [compound1] };
        const result = createSearchResult(input);

        await expect(result.totalCount).toBe(0);
    },
};

export const createSearchResult_TotalCountNull_DefaultsToZero = {
    play: async () => {
        const input = { compounds: [compound1], totalCount: null };
        const result = createSearchResult(input);

        await expect(result.totalCount).toBe(0);
    },
};

export const createSearchResult_TotalCountZero_StoredAsZero = {
    play: async () => {
        const input = { compounds: [], totalCount: 0 };
        const result = createSearchResult(input);

        await expect(result.totalCount).toBe(0);
    },
};

export const createSearchResult_NextPageTokenNotProvided_DefaultsToNull = {
    play: async () => {
        const input = { compounds: [compound1], totalCount: 1 };
        const result = createSearchResult(input);

        await expect(result.nextPageToken).toBeNull();
    },
};

export const createSearchResult_NextPageTokenProvided_StoredCorrectly = {
    play: async () => {
        const input = { compounds: [compound1], totalCount: 1, nextPageToken: 'page-token-xyz' };
        const result = createSearchResult(input);

        await expect(result.nextPageToken).toBe('page-token-xyz');
    },
};

export const createSearchResult_EmptyCompoundsArray_StoredAsEmptyArray = {
    play: async () => {
        const input = { compounds: [], totalCount: 0 };
        const result = createSearchResult(input);

        await expect(result.compounds).toEqual([]);
    },
};