/**
 * Base abstraction for compound data providers.
 *
 * @example
 * class MyCompoundRepository extends CompoundRepository {
 *     async searchByName(name) {
 *         return createSearchResult({ compounds: [], totalCount: 0, nextPageToken: null });
 *     }
 *
 *     async searchByElement(elements) {
 *         return createSearchResult({ compounds: [], totalCount: 0, nextPageToken: null });
 *     }
 *
 *     async searchByYearRange(fromYear, toYear) {
 *         return createSearchResult({ compounds: [], totalCount: 0, nextPageToken: null });
 *     }
 *
 *     async getById(id) {
 *         return createCompound({ id, name: 'Example', molecularFormula: 'H2O' });
 *     }
 * }
 */
class CompoundRepository {
    async searchByName(name) {
        this.#throwNotImplemented('searchByName(name)');
    }

    async searchByElement(elements) {
        this.#throwNotImplemented('searchByElement(elements)');
    }

    async searchByYearRange(fromYear, toYear) {
        this.#throwNotImplemented('searchByYearRange(fromYear, toYear)');
    }

    async getById(id) {
        this.#throwNotImplemented('getById(id)');
    }

    #throwNotImplemented(methodSignature) {
        throw new Error(
            `CompoundRepository.${methodSignature} is not implemented. ` +
            'Create a subclass and override this method.'
        );
    }
}

export { CompoundRepository };