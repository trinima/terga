import { expect } from 'storybook/test';

import { PubChemCompoundRepository } from './pubChemCompoundRepository.js';
import { RepositoryError } from './errors/repositoryError.js';

const CID_LIST_FIXTURE = { IdentifierList: { CID: [962, 3303] } };

const PROPERTY_FIXTURE = {
    PropertyTable: {
        Properties: [
            { CID: 962, Title: 'Water', MolecularFormula: 'H2O' },
            { CID: 3303, Title: 'Ethanol', MolecularFormula: 'C2H6O' },
        ],
    },
};

const DETAIL_3D_FIXTURE = {
    PC_Compounds: [
        {
            id: { id: { cid: 962 } },
            atoms: { aid: [1, 2, 3] },
            coords: [
                {
                    conformers: [
                        {
                            x: [0.0, 0.757, -0.757],
                            y: [0.0, 0.586, 0.586],
                            z: [0.0, 0.0, 0.0],
                        },
                    ],
                },
            ],
            bonds: { aid1: [1, 1], aid2: [2, 3], order: [1, 1] },
        },
    ],
};

const DESCRIPTION_FIXTURE = {
    InformationList: {
        Information: [{ CID: 962, Description: 'Water was first described in 1783 by...' }],
    },
};

const DISCOVERY_DATE_ANNOTATION_FIXTURE = {
    Annotations: {
        Annotation: [{ AnnotationValue: ['1783'], LinkedRecords: { CID: [962] } }],
    },
};

const meta = {
    title: 'Chemistry/Repositories/PubChemCompoundRepository',
    tags: ['ai-generated'],
    render: () => null,
};

export default meta;

function clone(value) {
    return JSON.parse(JSON.stringify(value));
}

function successResponse(payload) {
    return {
        ok: true,
        status: 200,
        json: async () => payload,
    };
}

function errorResponse(status, payload = {}) {
    return {
        ok: false,
        status,
        json: async () => payload,
    };
}

function createQueuedFetch(queue) {
    const calls = [];

    const mockFetch = async (...args) => {
        calls.push(args);

        if (queue.length === 0) {
            throw new Error('Mock fetch queue exhausted.');
        }

        const next = queue.shift();
        if (next instanceof Error) {
            throw next;
        }

        if (typeof next === 'function') {
            return next(...args);
        }

        return next;
    };

    mockFetch.calls = calls;
    return mockFetch;
}

function createGetByIdFetch({ propertyPayload, detailPayload, descriptionResponse } = {}) {
    const resolvedProperty = propertyPayload ?? clone(PROPERTY_FIXTURE);
    const resolvedDetail = detailPayload ?? clone(DETAIL_3D_FIXTURE);
    const resolvedDescription = descriptionResponse ?? successResponse(clone(DESCRIPTION_FIXTURE));

    return createQueuedFetch([
        (url) => {
            if (url.includes('/property/Title,MolecularFormula')) {
                return successResponse(resolvedProperty);
            }

            if (url.includes('/JSON?record_type=3d')) {
                return successResponse(resolvedDetail);
            }

            if (url.includes('/description/JSON')) {
                return resolvedDescription;
            }

            throw new Error(`Unexpected URL in mock fetch: ${url}`);
        },
        (url) => {
            if (url.includes('/property/Title,MolecularFormula')) {
                return successResponse(resolvedProperty);
            }

            if (url.includes('/JSON?record_type=3d')) {
                return successResponse(resolvedDetail);
            }

            if (url.includes('/description/JSON')) {
                return resolvedDescription;
            }

            throw new Error(`Unexpected URL in mock fetch: ${url}`);
        },
        (url) => {
            if (url.includes('/property/Title,MolecularFormula')) {
                return successResponse(resolvedProperty);
            }

            if (url.includes('/JSON?record_type=3d')) {
                return successResponse(resolvedDetail);
            }

            if (url.includes('/description/JSON')) {
                return resolvedDescription;
            }

            throw new Error(`Unexpected URL in mock fetch: ${url}`);
        },
    ]);
}

async function expectRepositoryError(promise, expectedCode) {
    try {
        await promise;
        throw new Error('Expected operation to throw a RepositoryError.');
    } catch (error) {
        await expect(error).toBeInstanceOf(RepositoryError);
        await expect(error.code).toBe(expectedCode);
        return error;
    }
}

export const constructor_DefaultOptions_UsesGlobalFetch = {
    play: async () => {
        const originalFetch = globalThis.fetch;
        const globalFetchSpy = async () => ({ ok: true, status: 200, json: async () => ({}) });

        try {
            globalThis.fetch = globalFetchSpy;
            await expect(() => new PubChemCompoundRepository()).not.toThrow();
        } finally {
            globalThis.fetch = originalFetch;
        }
    },
};

export const constructor_CustomFetchImpl_Accepted = {
    play: async () => {
        const mockFetch = createQueuedFetch([]);
        await expect(() => new PubChemCompoundRepository({ fetchImpl: mockFetch })).not.toThrow();
    },
};

export const constructor_NonFunctionFetchImpl_Throws = {
    play: async () => {
        await expect(() => new PubChemCompoundRepository({ fetchImpl: 'https://example.com' })).toThrow(/fetch/i);
    },
};

export const constructor_MaxResultsZero_Throws = {
    play: async () => {
        await expect(() => new PubChemCompoundRepository({ fetchImpl: async () => ({}), maxResults: 0 })).toThrow(/maxResults/);
    },
};

export const constructor_MaxResultsNonInteger_Throws = {
    play: async () => {
        await expect(() => new PubChemCompoundRepository({ fetchImpl: async () => ({}), maxResults: 2.5 })).toThrow(/maxResults/);
    },
};

export const constructor_YearScanLimitZero_Throws = {
    play: async () => {
        await expect(() => new PubChemCompoundRepository({ fetchImpl: async () => ({}), yearScanLimit: 0 })).toThrow(/yearScanLimit/);
    },
};

export const searchByName_EmptyString_ThrowsBeforeFetch = {
    play: async () => {
        const mockFetch = createQueuedFetch([]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await expect(repo.searchByName('')).rejects.toThrow();
        await expect(mockFetch.calls.length).toBe(0);
    },
};

export const searchByName_WhitespaceOnly_ThrowsBeforeFetch = {
    play: async () => {
        const mockFetch = createQueuedFetch([]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await expect(repo.searchByName('   ')).rejects.toThrow();
        await expect(mockFetch.calls.length).toBe(0);
    },
};

export const searchByName_NonString_ThrowsBeforeFetch = {
    play: async () => {
        const mockFetch = createQueuedFetch([]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await expect(repo.searchByName(null)).rejects.toThrow();
        await expect(mockFetch.calls.length).toBe(0);
    },
};

export const searchByName_ValidName_FetchesCidsThenProperties = {
    play: async () => {
        const mockFetch = createQueuedFetch([
            successResponse(clone(CID_LIST_FIXTURE)),
            successResponse(clone(PROPERTY_FIXTURE)),
        ]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch, maxResults: 25 });

        const result = await repo.searchByName('water');

        await expect(mockFetch.calls.length).toBe(2);
        await expect(mockFetch.calls[0][0]).toContain('/compound/name/water/cids/JSON');
        await expect(mockFetch.calls[1][0]).toContain('/compound/cid/');
        await expect(result.compounds).toHaveLength(2);
        await expect(result.totalCount).toBe(2);
        await expect(result.nextPageToken).toBeNull();
    },
};

export const searchByName_ValidName_MapsFirstCompoundCorrectly = {
    play: async () => {
        const mockFetch = createQueuedFetch([
            successResponse(clone(CID_LIST_FIXTURE)),
            successResponse(clone(PROPERTY_FIXTURE)),
        ]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        const result = await repo.searchByName('water');
        const first = result.compounds[0];

        await expect(first.id).toBe('962');
        await expect(first.name).toBe('Water');
        await expect(first.molecularFormula).toBe('H2O');
        await expect(first.elements).toEqual(expect.arrayContaining(['H', 'O']));
        await expect(first.discoveryYear).toBeNull();
        await expect(first.coordinates).toEqual([]);
        await expect(first.bonds).toEqual([]);
    },
};

export const searchByName_NameWithSpaces_UrlEncodesName = {
    play: async () => {
        const mockFetch = createQueuedFetch([successResponse({ IdentifierList: { CID: [] } })]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await repo.searchByName('carbon monoxide');

        const url = mockFetch.calls[0][0];
        await expect(url).not.toContain(' ');
        await expect(url).toMatch(/carbon(%20|\+)monoxide/);
    },
};

export const searchByName_NameWithLeadingWhitespace_TrimsBeforeFetch = {
    play: async () => {
        const mockFetch = createQueuedFetch([successResponse({ IdentifierList: { CID: [] } })]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await repo.searchByName('  water  ');

        const url = mockFetch.calls[0][0];
        await expect(url).toContain('/compound/name/water/cids/JSON');
        await expect(url).not.toContain('%20water%20');
    },
};

export const searchByName_CidsExceedMaxResults_CapsResultsAndSetsToken = {
    play: async () => {
        const thirtyCids = Array.from({ length: 30 }, (_, index) => index + 1);
        const firstFiveProperties = {
            PropertyTable: {
                Properties: thirtyCids.slice(0, 5).map((cid) => ({
                    CID: cid,
                    Title: `Compound ${cid}`,
                    MolecularFormula: 'H2O',
                })),
            },
        };

        const mockFetch = createQueuedFetch([
            successResponse({ IdentifierList: { CID: thirtyCids } }),
            successResponse(firstFiveProperties),
        ]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch, maxResults: 5 });

        const result = await repo.searchByName('common');

        await expect(result.compounds).toHaveLength(5);
        await expect(result.totalCount).toBe(30);
        await expect(result.nextPageToken).toBe('offset:5');
    },
};

export const searchByName_CidsEqualToMaxResults_NextPageTokenIsNull = {
    play: async () => {
        const cids = [1, 2, 3, 4, 5];
        const properties = {
            PropertyTable: {
                Properties: cids.map((cid) => ({ CID: cid, Title: `C${cid}`, MolecularFormula: 'H2O' })),
            },
        };

        const mockFetch = createQueuedFetch([
            successResponse({ IdentifierList: { CID: cids } }),
            successResponse(properties),
        ]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch, maxResults: 5 });

        const result = await repo.searchByName('oxygen');
        await expect(result.nextPageToken).toBeNull();
    },
};

export const searchByName_NoCidsReturned_ReturnsEmptySearchResult = {
    play: async () => {
        const mockFetch = createQueuedFetch([successResponse({ IdentifierList: { CID: [] } })]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        const result = await repo.searchByName('xyzzy');

        await expect(mockFetch.calls.length).toBe(1);
        await expect(result.compounds).toEqual([]);
        await expect(result.totalCount).toBe(0);
        await expect(result.nextPageToken).toBeNull();
    },
};

export const searchByName_NetworkFailure_ThrowsRepositoryNetworkError = {
    play: async () => {
        const cause = new TypeError('Failed to fetch');
        const mockFetch = createQueuedFetch([cause]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        const error = await expectRepositoryError(repo.searchByName('water'), 'REPOSITORY_NETWORK_ERROR');
        await expect(error.isRepositoryError).toBe(true);
        await expect(error.cause).toBe(cause);
    },
};

export const searchByName_HttpErrorResponse_ThrowsRepositoryApiError = {
    play: async () => {
        const mockFetch = createQueuedFetch([errorResponse(404, { Fault: { Code: 'PUGREST.NotFound' } })]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        const error = await expectRepositoryError(repo.searchByName('nonexistent'), 'REPOSITORY_API_ERROR');
        await expect(error.status).toBe(404);
    },
};

export const searchByName_InvalidJsonResponse_ThrowsRepositoryInvalidResponseError = {
    play: async () => {
        const mockFetch = createQueuedFetch([
            {
                ok: true,
                status: 200,
                json: async () => {
                    throw new SyntaxError('Unexpected token');
                },
            },
        ]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await expectRepositoryError(repo.searchByName('water'), 'REPOSITORY_INVALID_RESPONSE');
    },
};

export const searchByElement_EmptyArray_ThrowsBeforeFetch = {
    play: async () => {
        const mockFetch = createQueuedFetch([]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await expect(repo.searchByElement([])).rejects.toThrow();
        await expect(mockFetch.calls.length).toBe(0);
    },
};

export const searchByElement_NotAnArray_ThrowsBeforeFetch = {
    play: async () => {
        const mockFetch = createQueuedFetch([]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await expect(repo.searchByElement('H,O')).rejects.toThrow();
        await expect(mockFetch.calls.length).toBe(0);
    },
};

export const searchByElement_NullArg_ThrowsBeforeFetch = {
    play: async () => {
        const mockFetch = createQueuedFetch([]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await expect(repo.searchByElement(null)).rejects.toThrow();
        await expect(mockFetch.calls.length).toBe(0);
    },
};

export const searchByElement_LowercaseSymbols_NormalizedToTitleCase = {
    play: async () => {
        const mockFetch = createQueuedFetch([successResponse({ IdentifierList: { CID: [] } })]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await repo.searchByElement(['h', 'o']);

        const decodedUrl = decodeURIComponent(mockFetch.calls[0][0]);
        await expect(decodedUrl).toContain('/compound/element/H,O/cids/JSON');
    },
};

export const searchByElement_DuplicateSymbols_DeduplicatedInUrl = {
    play: async () => {
        const mockFetch = createQueuedFetch([successResponse({ IdentifierList: { CID: [] } })]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await repo.searchByElement(['O', 'H', 'O']);

        const decodedUrl = decodeURIComponent(mockFetch.calls[0][0]);
        await expect(decodedUrl).toContain('/compound/element/O,H/cids/JSON');
        await expect(decodedUrl).not.toContain('/compound/element/O,H,O/cids/JSON');
    },
};

export const searchByElement_ElementEndpoint404_FallsBackToFastformula = {
    play: async () => {
        const mockFetch = createQueuedFetch([
            errorResponse(404, {}),
            successResponse(clone(CID_LIST_FIXTURE)),
            successResponse(clone(PROPERTY_FIXTURE)),
        ]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        const result = await repo.searchByElement(['H', 'O']);

        await expect(mockFetch.calls.length).toBe(3);
        await expect(mockFetch.calls[1][0]).toContain('/compound/fastformula/');
        await expect(result.compounds).toHaveLength(2);
    },
};

export const searchByElement_ElementEndpoint400_FallsBackToFastformula = {
    play: async () => {
        const mockFetch = createQueuedFetch([
            errorResponse(400, {}),
            successResponse({ IdentifierList: { CID: [] } }),
        ]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        const result = await repo.searchByElement(['C']);

        await expect(mockFetch.calls[1][0]).toContain('/compound/fastformula/');
        await expect(result.compounds).toEqual([]);
    },
};

export const searchByElement_ElementEndpoint500_DoesNotFallback_Rethrows = {
    play: async () => {
        const mockFetch = createQueuedFetch([errorResponse(500, {})]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        const error = await expectRepositoryError(repo.searchByElement(['H']), 'REPOSITORY_API_ERROR');
        await expect(error.status).toBe(500);
        await expect(mockFetch.calls.length).toBe(1);
    },
};

export const searchByYearRange_NonIntegerFromYear_Throws = {
    play: async () => {
        const mockFetch = createQueuedFetch([]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await expect(repo.searchByYearRange(1800.5, 1900)).rejects.toThrow();
        await expect(mockFetch.calls.length).toBe(0);
    },
};

export const searchByYearRange_NonIntegerToYear_Throws = {
    play: async () => {
        const mockFetch = createQueuedFetch([]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await expect(repo.searchByYearRange(1800, 1900.5)).rejects.toThrow();
        await expect(mockFetch.calls.length).toBe(0);
    },
};

export const searchByYearRange_FromYearGreaterThanToYear_Throws = {
    play: async () => {
        const mockFetch = createQueuedFetch([]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await expect(repo.searchByYearRange(1900, 1800)).rejects.toThrow(/fromYear|toYear/);
        await expect(mockFetch.calls.length).toBe(0);
    },
};

export const searchByYearRange_EqualYears_DoesNotThrow = {
    play: async () => {
        const mockFetch = createQueuedFetch([
            successResponse(clone(DISCOVERY_DATE_ANNOTATION_FIXTURE)),
            successResponse(clone(DESCRIPTION_FIXTURE)),
        ]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await expect(repo.searchByYearRange(1800, 1800)).resolves.toBeDefined();
    },
};

export const searchByYearRange_CompoundInRange_Included = {
    play: async () => {
        const propertyPayload = {
            PropertyTable: {
                Properties: [{ CID: 962, Title: 'Water', MolecularFormula: 'H2O' }],
            },
        };

        const mockFetch = createQueuedFetch([
            successResponse(clone(DISCOVERY_DATE_ANNOTATION_FIXTURE)),
            successResponse(clone(DESCRIPTION_FIXTURE)),
            successResponse(propertyPayload),
        ]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch, maxResults: 25, yearScanLimit: 10 });

        const result = await repo.searchByYearRange(1770, 1800);

        await expect(result.compounds).toHaveLength(1);
        await expect(result.compounds[0].id).toBe('962');
        await expect(result.compounds[0].discoveryYear).toBe(1783);
        await expect(result.totalCount).toBe(1);
    },
};

export const searchByYearRange_CompoundOutsideRange_Excluded = {
    play: async () => {
        const mockFetch = createQueuedFetch([
            successResponse(clone(DISCOVERY_DATE_ANNOTATION_FIXTURE)),
            successResponse(clone(DESCRIPTION_FIXTURE)),
        ]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        const result = await repo.searchByYearRange(1800, 1900);

        await expect(result.compounds).toEqual([]);
        await expect(result.totalCount).toBe(0);
    },
};

export const searchByYearRange_CompoundWithNoYearText_Excluded = {
    play: async () => {
        const annotationFixture = {
            Annotations: {
                Annotation: [{ LinkedRecords: { CID: [100] } }],
            },
        };
        const descriptionWithoutYear = {
            InformationList: {
                Information: [{ CID: 100, Description: 'A compound with no date information.' }],
            },
        };

        const mockFetch = createQueuedFetch([
            successResponse(annotationFixture),
            successResponse(descriptionWithoutYear),
        ]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        const result = await repo.searchByYearRange(1700, 1900);
        await expect(result.compounds.find((compound) => compound.id === '100')).toBeUndefined();
    },
};

export const searchByYearRange_MatchesExceedMaxResults_SetsNextPageToken = {
    play: async () => {
        const candidateCids = Array.from({ length: 10 }, (_, index) => 100 + index);
        const annotationPayload = {
            Annotations: {
                Annotation: candidateCids.map((cid) => ({
                    LinkedRecords: { CID: [cid] },
                    AnnotationValue: ['1783'],
                })),
            },
        };
        const propertyPayload = {
            PropertyTable: {
                Properties: candidateCids.slice(0, 5).map((cid) => ({
                    CID: cid,
                    Title: `Compound ${cid}`,
                    MolecularFormula: 'H2O',
                })),
            },
        };

        const mockFetch = createQueuedFetch([
            successResponse(annotationPayload),
            ...candidateCids.map(() =>
                successResponse({
                    InformationList: {
                        Information: [{ Description: 'Documented in 1783.' }],
                    },
                })
            ),
            successResponse(propertyPayload),
        ]);

        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch, maxResults: 5, yearScanLimit: 100 });
        const result = await repo.searchByYearRange(1700, 2000);

        await expect(result.compounds).toHaveLength(5);
        await expect(result.totalCount).toBe(10);
        await expect(result.nextPageToken).toBe('offset:5');
    },
};

export const getById_NullId_Throws = {
    play: async () => {
        const mockFetch = createQueuedFetch([]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await expect(repo.getById(null)).rejects.toThrow();
        await expect(mockFetch.calls.length).toBe(0);
    },
};

export const getById_EmptyStringId_Throws = {
    play: async () => {
        const mockFetch = createQueuedFetch([]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await expect(repo.getById('')).rejects.toThrow();
        await expect(mockFetch.calls.length).toBe(0);
    },
};

export const getById_UndefinedId_Throws = {
    play: async () => {
        const mockFetch = createQueuedFetch([]);
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await expect(repo.getById(undefined)).rejects.toThrow();
        await expect(mockFetch.calls.length).toBe(0);
    },
};

export const getById_ValidId_MakesThreeParallelFetchCalls = {
    play: async () => {
        const mockFetch = createGetByIdFetch();
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await repo.getById('962');

        await expect(mockFetch.calls.length).toBe(3);
        const urls = mockFetch.calls.map((call) => call[0]);
        await expect(urls.some((url) => url.includes('property/Title,MolecularFormula'))).toBe(true);
        await expect(urls.some((url) => url.includes('record_type=3d'))).toBe(true);
        await expect(urls.some((url) => url.includes('description/JSON'))).toBe(true);
    },
};

export const getById_ValidId_MapsAllFieldsToCompound = {
    play: async () => {
        const mockFetch = createGetByIdFetch();
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        const result = await repo.getById('962');

        await expect(result.id).toBe('962');
        await expect(result.name).toBe('Water');
        await expect(result.molecularFormula).toBe('H2O');
        await expect(result.elements).toEqual(expect.arrayContaining(['H', 'O']));
        await expect(result.discoveryYear).toBe(1783);
        await expect(result.coordinates).toHaveLength(3);
        await expect(result.bonds).toHaveLength(2);
    },
};

export const getById_ValidId_MapsCoordinatesCorrectly = {
    play: async () => {
        const mockFetch = createGetByIdFetch();
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        const result = await repo.getById('962');

        await expect(result.coordinates[0]).toEqual({ atomId: 1, x: 0.0, y: 0.0, z: 0.0 });
        await expect(result.coordinates[1]).toEqual({ atomId: 2, x: 0.757, y: 0.586, z: 0.0 });
        await expect(result.coordinates[2]).toEqual({ atomId: 3, x: -0.757, y: 0.586, z: 0.0 });
    },
};

export const getById_ValidId_MapsBondsCorrectly = {
    play: async () => {
        const mockFetch = createGetByIdFetch();
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        const result = await repo.getById('962');

        await expect(result.bonds[0]).toEqual({ from: 1, to: 2, order: 1 });
        await expect(result.bonds[1]).toEqual({ from: 1, to: 3, order: 1 });
    },
};

export const getById_TitleWithWhitespace_Trimmed = {
    play: async () => {
        const propertyPayload = {
            PropertyTable: {
                Properties: [{ CID: 962, Title: '  Water  ', MolecularFormula: 'H2O' }],
            },
        };
        const mockFetch = createGetByIdFetch({ propertyPayload });
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        const result = await repo.getById('962');
        await expect(result.name).toBe('Water');
    },
};

export const getById_EmptyTitle_FallsBackToCidLabel = {
    play: async () => {
        const propertyPayload = {
            PropertyTable: {
                Properties: [{ CID: 962, Title: '', MolecularFormula: 'H2O' }],
            },
        };
        const mockFetch = createGetByIdFetch({ propertyPayload });
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        const result = await repo.getById('962');
        await expect(result.name).toBe('CID 962');
    },
};

export const getById_NoAtoms_CoordinatesIsEmptyArray = {
    play: async () => {
        const detailPayload = clone(DETAIL_3D_FIXTURE);
        detailPayload.PC_Compounds[0].atoms = { aid: [] };

        const mockFetch = createGetByIdFetch({ detailPayload });
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        const result = await repo.getById('962');
        await expect(result.coordinates).toEqual([]);
    },
};

export const getById_NoBonds_BondsIsEmptyArray = {
    play: async () => {
        const detailPayload = clone(DETAIL_3D_FIXTURE);
        delete detailPayload.PC_Compounds[0].bonds;

        const mockFetch = createGetByIdFetch({ detailPayload });
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        const result = await repo.getById('962');
        await expect(result.bonds).toEqual([]);
    },
};

export const getById_DiscoveryYearFetch404_SuppressedAndYearIsNull = {
    play: async () => {
        const mockFetch = createGetByIdFetch({ descriptionResponse: errorResponse(404, {}) });
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        const result = await repo.getById('962');

        await expect(result.discoveryYear).toBeNull();
        await expect(result.name).toBe('Water');
    },
};

export const getById_PropertyResponseMissingPropertyTable_ThrowsMappingError = {
    play: async () => {
        const mockFetch = createGetByIdFetch({ propertyPayload: { unexpected: 'shape' } });
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await expectRepositoryError(repo.getById('962'), 'REPOSITORY_MAPPING_ERROR');
    },
};

export const getById_3dDetailMissingPCCompounds_ThrowsMappingError = {
    play: async () => {
        const mockFetch = createGetByIdFetch({ detailPayload: { PC_Compounds: [] } });
        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });

        await expectRepositoryError(repo.getById('962'), 'REPOSITORY_MAPPING_ERROR');
    },
};

export const getById_NetworkFailureOnPropertyFetch_ThrowsNetworkError = {
    play: async () => {
        const mockFetch = createQueuedFetch([
            (url) => {
                if (url.includes('/property/Title,MolecularFormula')) {
                    throw new TypeError('Failed to fetch');
                }

                if (url.includes('/JSON?record_type=3d')) {
                    return successResponse(clone(DETAIL_3D_FIXTURE));
                }

                if (url.includes('/description/JSON')) {
                    return successResponse(clone(DESCRIPTION_FIXTURE));
                }

                throw new Error(`Unexpected URL in mock fetch: ${url}`);
            },
            (url) => {
                if (url.includes('/property/Title,MolecularFormula')) {
                    throw new TypeError('Failed to fetch');
                }

                if (url.includes('/JSON?record_type=3d')) {
                    return successResponse(clone(DETAIL_3D_FIXTURE));
                }

                if (url.includes('/description/JSON')) {
                    return successResponse(clone(DESCRIPTION_FIXTURE));
                }

                throw new Error(`Unexpected URL in mock fetch: ${url}`);
            },
            (url) => {
                if (url.includes('/property/Title,MolecularFormula')) {
                    throw new TypeError('Failed to fetch');
                }

                if (url.includes('/JSON?record_type=3d')) {
                    return successResponse(clone(DETAIL_3D_FIXTURE));
                }

                if (url.includes('/description/JSON')) {
                    return successResponse(clone(DESCRIPTION_FIXTURE));
                }

                throw new Error(`Unexpected URL in mock fetch: ${url}`);
            },
        ]);

        const repo = new PubChemCompoundRepository({ fetchImpl: mockFetch });
        await expectRepositoryError(repo.getById('962'), 'REPOSITORY_NETWORK_ERROR');
    },
};