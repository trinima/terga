function requireField(value, fieldName) {
    if (value === undefined || value === null || value === '') {
        throw new Error(`Element requires a valid "${fieldName}" value.`);
    }
}

function createElement({ atomicNumber, name, symbol, cpkColor, vanDerWaalsRadius }) {
    requireField(atomicNumber, 'atomicNumber');
    requireField(name, 'name');
    requireField(symbol, 'symbol');
    requireField(cpkColor, 'cpkColor');
    requireField(vanDerWaalsRadius, 'vanDerWaalsRadius');

    return {
        atomicNumber,
        name,
        symbol,
        cpkColor,
        vanDerWaalsRadius,
    };
}

export { createElement };