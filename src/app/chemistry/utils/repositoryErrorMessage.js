function getRepositoryErrorMessage(error, { scope = "search" } = {}) {
    if (!error) {
        return null;
    }

    const isDetailScope = scope === "detail";

    if (error?.code === "REPOSITORY_NETWORK_ERROR") {
        return isDetailScope
            ? "Network issue loading compound details. Check your connection and try again."
            : "Network issue while searching compounds. Check your connection and try again.";
    }

    if (error?.code === "REPOSITORY_API_ERROR") {
        if (error.status === 404) {
            return isDetailScope
                ? "This compound's details were not found."
                : "Compound data was not found from the provider.";
        }

        if (typeof error.status === "number" && error.status >= 500) {
            return "Compound data service is temporarily unavailable. Please try again.";
        }

        return "Compound provider returned an unexpected response.";
    }

    if (error?.code === "REPOSITORY_INVALID_RESPONSE") {
        return "Compound provider returned malformed data.";
    }

    return isDetailScope
        ? "Unable to load compound details right now."
        : "Unable to search compounds right now.";
}

export { getRepositoryErrorMessage };