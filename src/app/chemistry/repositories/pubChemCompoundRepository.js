import { createCompound } from '../models/compound.js';
import { createSearchResult } from '../models/searchResult.js';
import { CompoundRepository } from './compoundRepository.js';
import { RepositoryError } from './errors/repositoryError.js';

const DEFAULT_BASE_URL = 'https://pubchem.ncbi.nlm.nih.gov/rest/pug';
const DEFAULT_MAX_RESULTS = 25;
const DEFAULT_YEAR_SCAN_LIMIT = 120;

function asTrimmedString(value, fieldName) {
    if (typeof value !== 'string' || value.trim() === '') {
        throw new Error(`"${fieldName}" must be a non-empty string.`);
    }

    return value.trim();
}

function asYear(value, fieldName) {
    if (!Number.isInteger(value)) {
        throw new Error(`"${fieldName}" must be an integer year.`);
    }

    return value;
}

function extractUniqueElements(formula) {
    if (!formula || typeof formula !== 'string') {
        return [];
    }

    const matches = formula.match(/[A-Z][a-z]?/g) ?? [];
    return [...new Set(matches)];
}

function parseFirstYearFromText(value) {
    if (typeof value !== 'string') {
        return null;
    }

    const match = value.match(/\b(1[5-9]\d{2}|20\d{2})\b/);
    if (!match) {
        return null;
    }

    return Number.parseInt(match[1], 10);
}

class PubChemCompoundRepository extends CompoundRepository {
    #fetchImpl;
    #baseUrl;
    #maxResults;
    #yearScanLimit;

    constructor({
        fetchImpl = globalThis.fetch,
        baseUrl = DEFAULT_BASE_URL,
        maxResults = DEFAULT_MAX_RESULTS,
        yearScanLimit = DEFAULT_YEAR_SCAN_LIMIT,
    } = {}) {
        super();

        if (typeof fetchImpl !== 'function') {
            throw new Error('PubChemCompoundRepository requires a fetch implementation.');
        }

        if (!Number.isInteger(maxResults) || maxResults < 1) {
            throw new Error('PubChemCompoundRepository requires "maxResults" to be a positive integer.');
        }

        if (!Number.isInteger(yearScanLimit) || yearScanLimit < 1) {
            throw new Error('PubChemCompoundRepository requires "yearScanLimit" to be a positive integer.');
        }

        this.#fetchImpl = fetchImpl;
        this.#baseUrl = baseUrl;
        this.#maxResults = maxResults;
        this.#yearScanLimit = yearScanLimit;
    }

    async searchByName(name) {
        const normalizedName = asTrimmedString(name, 'name');
        const cids = await this.#fetchCids(
            `/compound/name/${encodeURIComponent(normalizedName)}/cids/JSON`,
            `PubChem searchByName("${normalizedName}")`
        );

        return this.#buildSearchResultFromCids(cids);
    }

    async searchByElement(elements) {
        if (!Array.isArray(elements) || elements.length === 0) {
            throw new Error('"elements" must be a non-empty array of element symbols.');
        }

        const normalized = elements
            .map((element) => asTrimmedString(element, 'elements[]'))
            .map((element) => element[0].toUpperCase() + element.slice(1).toLowerCase());

        const deduplicated = [...new Set(normalized)];
        const cids = await this.#fetchElementCidsWithFallback(deduplicated);
        return this.#buildSearchResultFromCids(cids);
    }

    async searchByYearRange(fromYear, toYear) {
        const normalizedFrom = asYear(fromYear, 'fromYear');
        const normalizedTo = asYear(toYear, 'toYear');

        if (normalizedFrom > normalizedTo) {
            throw new Error('"fromYear" must be less than or equal to "toYear".');
        }

        const candidateCids = await this.#fetchDiscoveryDateCandidateCids();
        const yearByCid = new Map();
        const matchingCids = [];
        const scanList = candidateCids.slice(0, this.#yearScanLimit);

        for (const cid of scanList) {
            const discoveryYear = await this.#fetchDiscoveryYear(cid);
            if (discoveryYear === null) {
                continue;
            }

            if (discoveryYear < normalizedFrom || discoveryYear > normalizedTo) {
                continue;
            }

            yearByCid.set(cid, discoveryYear);
            matchingCids.push(cid);
        }

        const limitedMatches = matchingCids.slice(0, this.#maxResults);
        const compounds = await this.#fetchCompoundsForCids(limitedMatches, yearByCid);

        return createSearchResult({
            compounds,
            totalCount: matchingCids.length,
            nextPageToken: matchingCids.length > this.#maxResults ? `offset:${this.#maxResults}` : null,
        });
    }

    async getById(id) {
        if (id === undefined || id === null || id === '') {
            throw new Error('"id" must be a non-empty value.');
        }

        const normalizedId = asTrimmedString(String(id), 'id');
        const encodedId = encodeURIComponent(normalizedId);

        const [propertyPayload, detailPayload, discoveryYear] = await Promise.all([
            this.#requestJson(
                `/compound/cid/${encodedId}/property/Title,MolecularFormula/JSON`,
                `PubChem getById(${normalizedId}) property`
            ),
            this.#requestJson(
                `/compound/cid/${encodedId}/JSON?record_type=3d`,
                `PubChem getById(${normalizedId}) 3d detail`
            ),
            this.#fetchDiscoveryYear(normalizedId, { suppressNotFound: true }),
        ]);

        const property = this.#extractPropertyByCid(propertyPayload, normalizedId);
        const compoundRecord = this.#extractCompoundRecord(detailPayload, normalizedId);

        const molecularFormula = property.MolecularFormula ?? 'Unknown';
        const title = property.Title?.trim() || `CID ${normalizedId}`;

        return createCompound({
            id: String(normalizedId),
            name: title,
            molecularFormula,
            elements: extractUniqueElements(molecularFormula),
            discoveryYear,
            coordinates: this.#extractCoordinates(compoundRecord),
            bonds: this.#extractBonds(compoundRecord),
        });
    }

    async #buildSearchResultFromCids(cids) {
        const limitedCids = cids.slice(0, this.#maxResults);
        const compounds = await this.#fetchCompoundsForCids(limitedCids);

        return createSearchResult({
            compounds,
            totalCount: cids.length,
            nextPageToken: cids.length > this.#maxResults ? `offset:${this.#maxResults}` : null,
        });
    }

    async #fetchElementCidsWithFallback(elements) {
        const elementQuery = encodeURIComponent(elements.join(','));

        try {
            return await this.#fetchCids(
                `/compound/element/${elementQuery}/cids/JSON`,
                `PubChem searchByElement(${elements.join(',')})`
            );
        } catch (error) {
            const shouldFallback =
                error instanceof RepositoryError &&
                (error.status === 400 || error.status === 404);

            if (!shouldFallback) {
                throw error;
            }

            const formulaGuess = encodeURIComponent(elements.join(''));
            return this.#fetchCids(
                `/compound/fastformula/${formulaGuess}/cids/JSON`,
                `PubChem searchByElement fallback formula(${elements.join('')})`
            );
        }
    }

    async #fetchDiscoveryDateCandidateCids() {
        const payload = await this.#requestJson(
            '/compound/annotations/heading/Discovery%20Date/JSON',
            'PubChem searchByYearRange discovery-date candidates'
        );

        const discoveredCids = this.#collectCids(payload);
        return [...discoveredCids];
    }

    async #fetchDiscoveryYear(cid, { suppressNotFound = false } = {}) {
        try {
            const payload = await this.#requestJson(
                `/compound/cid/${encodeURIComponent(String(cid))}/description/JSON`,
                `PubChem discovery year lookup for CID ${cid}`
            );

            const strings = this.#collectStringValues(payload);
            for (const value of strings) {
                const year = parseFirstYearFromText(value);
                if (year !== null) {
                    return year;
                }
            }

            return null;
        } catch (error) {
            if (
                suppressNotFound &&
                error instanceof RepositoryError &&
                (error.status === 400 || error.status === 404)
            ) {
                return null;
            }

            throw error;
        }
    }

    async #fetchCompoundsForCids(cids, discoveryYearByCid = new Map()) {
        if (cids.length === 0) {
            return [];
        }

        const cidList = cids.map((cid) => String(cid)).join(',');
        const payload = await this.#requestJson(
            `/compound/cid/${encodeURIComponent(cidList)}/property/Title,MolecularFormula/JSON`,
            `PubChem property lookup for CIDs ${cidList}`
        );

        const properties = payload?.PropertyTable?.Properties;
        if (!Array.isArray(properties)) {
            throw new RepositoryError('PubChem property response did not include PropertyTable.Properties.', {
                code: 'REPOSITORY_MAPPING_ERROR',
                details: { payload },
            });
        }

        const propertiesByCid = new Map(properties.map((entry) => [String(entry.CID), entry]));

        return cids.map((cid) => {
            const property = propertiesByCid.get(String(cid));
            if (!property) {
                throw new RepositoryError(`PubChem property record missing for CID ${cid}.`, {
                    code: 'REPOSITORY_MAPPING_ERROR',
                    details: {
                        cid,
                        payload,
                    },
                });
            }

            const molecularFormula = property.MolecularFormula ?? 'Unknown';
            const name = property.Title?.trim() || `CID ${cid}`;

            return createCompound({
                id: String(cid),
                name,
                molecularFormula,
                elements: extractUniqueElements(molecularFormula),
                discoveryYear: discoveryYearByCid.get(String(cid)) ?? null,
                coordinates: [],
                bonds: [],
            });
        });
    }

    async #fetchCids(path, context) {
        const payload = await this.#requestJson(path, context);

        const cids = payload?.IdentifierList?.CID;
        if (Array.isArray(cids)) {
            return cids.map((cid) => String(cid));
        }

        const fallbackCids = this.#collectCids(payload);
        if (fallbackCids.size === 0) {
            return [];
        }

        return [...fallbackCids].map((cid) => String(cid));
    }

    async #requestJson(path, context) {
        const url = `${this.#baseUrl}${path}`;
        let response;

        try {
            response = await this.#fetchImpl(url, {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                },
            });
        } catch (cause) {
            throw RepositoryError.fromNetwork(context, url, cause);
        }

        let payload = {};

        try {
            payload = await response.json();
        } catch (cause) {
            throw RepositoryError.fromInvalidResponse(context, url, cause);
        }

        if (!response.ok) {
            throw RepositoryError.fromApi(context, url, response.status, payload);
        }

        return payload;
    }

    #extractPropertyByCid(payload, cid) {
        const properties = payload?.PropertyTable?.Properties;
        if (!Array.isArray(properties)) {
            throw new RepositoryError('PubChem property response did not include PropertyTable.Properties.', {
                code: 'REPOSITORY_MAPPING_ERROR',
                details: { payload },
            });
        }

        const found = properties.find((entry) => String(entry.CID) === String(cid));
        if (!found) {
            throw new RepositoryError(`PubChem property record missing for CID ${cid}.`, {
                code: 'REPOSITORY_MAPPING_ERROR',
                details: {
                    cid,
                    payload,
                },
            });
        }

        return found;
    }

    #extractCompoundRecord(payload, cid) {
        const compounds = payload?.PC_Compounds;
        if (!Array.isArray(compounds) || compounds.length === 0) {
            throw new RepositoryError(`PubChem 3d detail was missing PC_Compounds for CID ${cid}.`, {
                code: 'REPOSITORY_MAPPING_ERROR',
                details: { payload },
            });
        }

        const byCid = compounds.find((compound) => String(compound?.id?.id?.cid) === String(cid));
        return byCid ?? compounds[0];
    }

    #extractCoordinates(compoundRecord) {
        const atomIds = compoundRecord?.atoms?.aid;
        const conformer = compoundRecord?.coords?.[0]?.conformers?.[0];
        const xs = conformer?.x ?? [];
        const ys = conformer?.y ?? [];
        const zs = conformer?.z ?? [];

        if (!Array.isArray(atomIds) || atomIds.length === 0) {
            return [];
        }

        return atomIds.map((atomId, index) => ({
            atomId,
            x: xs[index] ?? 0,
            y: ys[index] ?? 0,
            z: zs[index] ?? 0,
        }));
    }

    #extractBonds(compoundRecord) {
        const bondData = compoundRecord?.bonds;
        if (!bondData) {
            return [];
        }

        const aid1 = bondData.aid1 ?? [];
        const aid2 = bondData.aid2 ?? [];
        const order = bondData.order ?? [];
        const count = Math.min(aid1.length, aid2.length);

        return Array.from({ length: count }, (_, index) => ({
            from: aid1[index],
            to: aid2[index],
            order: order[index] ?? null,
        }));
    }

    #collectCids(node, set = new Set()) {
        if (Array.isArray(node)) {
            for (const item of node) {
                this.#collectCids(item, set);
            }

            return set;
        }

        if (!node || typeof node !== 'object') {
            return set;
        }

        for (const [key, value] of Object.entries(node)) {
            if (key.toLowerCase() === 'cid') {
                if (Array.isArray(value)) {
                    for (const cid of value) {
                        if (cid !== undefined && cid !== null && cid !== '') {
                            set.add(String(cid));
                        }
                    }
                } else if (value !== undefined && value !== null && value !== '') {
                    set.add(String(value));
                }
            }

            this.#collectCids(value, set);
        }

        return set;
    }

    #collectStringValues(node, values = []) {
        if (typeof node === 'string') {
            values.push(node);
            return values;
        }

        if (Array.isArray(node)) {
            for (const item of node) {
                this.#collectStringValues(item, values);
            }

            return values;
        }

        if (!node || typeof node !== 'object') {
            return values;
        }

        for (const value of Object.values(node)) {
            this.#collectStringValues(value, values);
        }

        return values;
    }
}

export { PubChemCompoundRepository };