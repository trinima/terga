import { CompoundRepository } from './compoundRepository.js';

const DEFAULT_TTL_MS = 900_000;

function normalizeElementKeyPart(elements) {
    if (!Array.isArray(elements)) {
        return String(elements);
    }

    return [...elements].map((value) => String(value)).sort().join(',');
}

class CachedCompoundRepository extends CompoundRepository {
    #inner;
    #ttlMs;
    #nowFn;
    #cache = new Map();

    constructor({ inner, ttlMs = DEFAULT_TTL_MS, nowFn = Date.now } = {}) {
        super();

        if (!inner || typeof inner !== 'object') {
            throw new Error('CachedCompoundRepository requires an "inner" repository instance.');
        }

        const requiredMethods = ['searchByName', 'searchByElement', 'searchByYearRange', 'getById'];
        for (const methodName of requiredMethods) {
            if (typeof inner[methodName] !== 'function') {
                throw new Error(`CachedCompoundRepository inner repository is missing method "${methodName}".`);
            }
        }

        if (!Number.isInteger(ttlMs) || ttlMs < 1) {
            throw new Error('CachedCompoundRepository requires "ttlMs" to be a positive integer.');
        }

        if (typeof nowFn !== 'function') {
            throw new Error('CachedCompoundRepository requires "nowFn" to be a function.');
        }

        this.#inner = inner;
        this.#ttlMs = ttlMs;
        this.#nowFn = nowFn;
    }

    async searchByName(name) {
        return this.#getOrSet(`name:${name}`, () => this.#inner.searchByName(name));
    }

    async searchByElement(elements) {
        const keyPart = normalizeElementKeyPart(elements);
        return this.#getOrSet(`element:${keyPart}`, () => this.#inner.searchByElement(elements));
    }

    async searchByYearRange(fromYear, toYear) {
        return this.#getOrSet(`year:${fromYear}-${toYear}`, () => this.#inner.searchByYearRange(fromYear, toYear));
    }

    async getById(id) {
        return this.#getOrSet(`id:${id}`, () => this.#inner.getById(id));
    }

    async #getOrSet(cacheKey, loadValue) {
        const now = this.#nowFn();
        const existing = this.#cache.get(cacheKey);

        if (existing && now < existing.expiresAt) {
            return existing.value;
        }

        if (existing && now >= existing.expiresAt) {
            this.#cache.delete(cacheKey);
        }

        const value = await loadValue();

        this.#cache.set(cacheKey, {
            value,
            expiresAt: now + this.#ttlMs,
        });

        return value;
    }
}

export { CachedCompoundRepository };