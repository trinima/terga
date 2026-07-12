const ATOMIC_NUMBER_TO_SYMBOL = {
    1: 'H',
    5: 'B',
    6: 'C',
    7: 'N',
    8: 'O',
    9: 'F',
    14: 'Si',
    15: 'P',
    16: 'S',
    17: 'Cl',
    35: 'Br',
    53: 'I',
};

const CPK_STYLE_BY_SYMBOL = {
    H: { color: '#FFFFFF', radius: 1.2 },
    C: { color: '#303030', radius: 1.7 },
    N: { color: '#3050F8', radius: 1.55 },
    O: { color: '#FF0D0D', radius: 1.52 },
    F: { color: '#90E050', radius: 1.47 },
    P: { color: '#FF8000', radius: 1.8 },
    S: { color: '#FFFF30', radius: 1.8 },
    Cl: { color: '#1FF01F', radius: 1.75 },
    Br: { color: '#A62929', radius: 1.85 },
    I: { color: '#940094', radius: 1.98 },
};

const DEFAULT_CPK_STYLE = { color: '#9CA3AF', radius: 1.7 };

function parseFormulaSymbols(formula) {
    if (typeof formula !== 'string' || formula.trim() === '') {
        return [];
    }

    const symbols = [];
    const pattern = /([A-Z][a-z]?)(\d*)/g;
    let match = pattern.exec(formula);

    while (match) {
        const symbol = match[1];
        const count = Number.parseInt(match[2] || '1', 10);
        const safeCount = Number.isInteger(count) && count > 0 ? count : 1;

        for (let i = 0; i < safeCount; i += 1) {
            symbols.push(symbol);
        }

        match = pattern.exec(formula);
    }

    return symbols;
}

function normalizeSymbol(value) {
    if (typeof value !== 'string' || value.trim() === '') {
        return null;
    }

    const trimmed = value.trim();
    return `${trimmed[0].toUpperCase()}${trimmed.slice(1).toLowerCase()}`;
}

function inferSymbol(coordinate, fallbackSymbol) {
    const fromStringFields = [coordinate?.symbol, coordinate?.elementSymbol, coordinate?.element]
        .map((value) => normalizeSymbol(value))
        .find((value) => Boolean(value));

    if (fromStringFields) {
        return fromStringFields;
    }

    const numericValue = coordinate?.atomicNumber ?? coordinate?.element;
    if (Number.isInteger(numericValue) && ATOMIC_NUMBER_TO_SYMBOL[numericValue]) {
        return ATOMIC_NUMBER_TO_SYMBOL[numericValue];
    }

    return fallbackSymbol ?? 'C';
}

function buildAtomCoordinates(compound) {
    const coordinates = Array.isArray(compound?.coordinates) ? compound.coordinates : [];
    const formulaSymbols = parseFormulaSymbols(compound?.molecularFormula);

    return coordinates.map((coordinate, index) => {
        const x = Number.isFinite(coordinate?.x) ? coordinate.x : 0;
        const y = Number.isFinite(coordinate?.y) ? coordinate.y : 0;
        const z = Number.isFinite(coordinate?.z) ? coordinate.z : 0;
        const atomId = coordinate?.atomId ?? (index + 1);

        return {
            atomId,
            x,
            y,
            z,
            symbol: inferSymbol(coordinate, formulaSymbols[index]),
        };
    });
}

function buildBonds(compound) {
    const bonds = Array.isArray(compound?.bonds) ? compound.bonds : [];

    return bonds
        .map((bond) => ({
            from: bond?.from,
            to: bond?.to,
            order: Number.isInteger(bond?.order) && bond.order > 0 ? bond.order : 1,
        }))
        .filter((bond) => bond.from !== undefined && bond.to !== undefined);
}

function centerAtoms(atoms) {
    if (!Array.isArray(atoms) || atoms.length === 0) {
        return [];
    }

    const bounds = atoms.reduce((accumulator, atom) => ({
        minX: Math.min(accumulator.minX, atom.x),
        maxX: Math.max(accumulator.maxX, atom.x),
        minY: Math.min(accumulator.minY, atom.y),
        maxY: Math.max(accumulator.maxY, atom.y),
        minZ: Math.min(accumulator.minZ, atom.z),
        maxZ: Math.max(accumulator.maxZ, atom.z),
    }), {
        minX: Number.POSITIVE_INFINITY,
        maxX: Number.NEGATIVE_INFINITY,
        minY: Number.POSITIVE_INFINITY,
        maxY: Number.NEGATIVE_INFINITY,
        minZ: Number.POSITIVE_INFINITY,
        maxZ: Number.NEGATIVE_INFINITY,
    });

    const centerPoint = {
        x: (bounds.minX + bounds.maxX) / 2,
        y: (bounds.minY + bounds.maxY) / 2,
        z: (bounds.minZ + bounds.maxZ) / 2,
    };

    return atoms.map((atom) => ({
        ...atom,
        x: atom.x - centerPoint.x,
        y: atom.y - centerPoint.y,
        z: atom.z - centerPoint.z,
    }));
}

function calculateFitScale(atoms, targetRadius = 2.3) {
    if (!Array.isArray(atoms) || atoms.length === 0) {
        return 1;
    }

    const maxDistance = atoms.reduce((maxValue, atom) => {
        const distance = Math.sqrt((atom.x ** 2) + (atom.y ** 2) + (atom.z ** 2));
        return Math.max(maxValue, distance);
    }, 0);

    if (maxDistance <= 0.0001) {
        return 1;
    }

    return targetRadius / maxDistance;
}

function getCpkStyle(symbol) {
    return CPK_STYLE_BY_SYMBOL[symbol] ?? DEFAULT_CPK_STYLE;
}

function getValenceElectrons(symbol) {
    const lookup = {
        H: 1,
        B: 3,
        C: 4,
        N: 5,
        O: 6,
        F: 7,
        P: 5,
        S: 6,
        Cl: 7,
        Br: 7,
        I: 7,
    };

    return lookup[symbol] ?? 4;
}

function isSupportedLewisStructure(atoms, bonds) {
    if (!Array.isArray(atoms) || atoms.length === 0) {
        return false;
    }

    if (atoms.length > 14) {
        return false;
    }

    if (!Array.isArray(bonds) || bonds.length === 0) {
        return false;
    }

    if (bonds.length >= atoms.length) {
        return false;
    }

    const degreeByAtomId = new Map();
    for (const atom of atoms) {
        degreeByAtomId.set(atom.atomId, 0);
    }

    for (const bond of bonds) {
        if (!degreeByAtomId.has(bond.from) || !degreeByAtomId.has(bond.to)) {
            return false;
        }

        degreeByAtomId.set(bond.from, degreeByAtomId.get(bond.from) + 1);
        degreeByAtomId.set(bond.to, degreeByAtomId.get(bond.to) + 1);
    }

    const hasDisconnectedAtoms = [...degreeByAtomId.values()].some((degree) => degree === 0);
    if (hasDisconnectedAtoms) {
        return false;
    }

    const hasOvercoordinatedAtom = [...degreeByAtomId.values()].some((degree) => degree > 4);
    return !hasOvercoordinatedAtom;
}

export {
    buildAtomCoordinates,
    buildBonds,
    calculateFitScale,
    centerAtoms,
    CPK_STYLE_BY_SYMBOL,
    getCpkStyle,
    getValenceElectrons,
    isSupportedLewisStructure,
};