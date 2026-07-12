function requireField(value, fieldName) {
    if (value === undefined || value === null || value === '') {
        throw new Error(`Compound requires a valid "${fieldName}" value.`);
    }
}

function normalizeArray(value, fieldName) {
    if (value === undefined || value === null) {
        return [];
    }

    if (!Array.isArray(value)) {
        throw new Error(`Compound "${fieldName}" must be an array.`);
    }

    return value;
}

function createCompound({
    id,
    name,
    molecularFormula,
    elements,
    discoveryYear,
    coordinates,
    bonds,
}) {
    requireField(id, 'id');
    requireField(name, 'name');
    requireField(molecularFormula, 'molecularFormula');

    return {
        id,
        name,
        molecularFormula,
        elements: normalizeArray(elements, 'elements'),
        discoveryYear: discoveryYear ?? null,
        coordinates: normalizeArray(coordinates, 'coordinates'),
        bonds: normalizeArray(bonds, 'bonds'),
    };
}

export { createCompound };