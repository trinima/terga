class RepositoryError extends Error {
    constructor(message, { code = 'REPOSITORY_ERROR', status = null, details = null, cause = null } = {}) {
        super(message, { cause });

        this.name = 'RepositoryError';
        this.code = code;
        this.status = status;
        this.details = details;
        this.isRepositoryError = true;
    }

    static fromNetwork(context, url, cause) {
        return new RepositoryError(`${context} failed due to a network error.`, {
            code: 'REPOSITORY_NETWORK_ERROR',
            details: { url },
            cause,
        });
    }

    static fromApi(context, url, status, payload) {
        return new RepositoryError(`${context} failed with HTTP ${status}.`, {
            code: 'REPOSITORY_API_ERROR',
            status,
            details: {
                url,
                payload,
            },
        });
    }

    static fromInvalidResponse(context, url, cause) {
        return new RepositoryError(`${context} returned invalid JSON.`, {
            code: 'REPOSITORY_INVALID_RESPONSE',
            details: { url },
            cause,
        });
    }
}

export { RepositoryError };