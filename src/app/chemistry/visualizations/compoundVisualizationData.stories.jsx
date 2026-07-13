import { expect } from 'storybook/test';

import { createCompound } from '../models/compound';
import {
    buildAtomCoordinates,
    buildBonds,
    calculateLonePairs,
    getValenceElectrons,
    isSupportedLewisStructure,
} from './compoundVisualizationData';

function createCoordinates(atomIds, elements, xs, ys, zs) {
    return atomIds.map((atomId, index) => ({
        atomId,
        element: elements[index],
        x: xs[index],
        y: ys[index],
        z: zs[index],
    }));
}

function createBonds(fromIds, toIds, orders) {
    return fromIds.map((from, index) => ({
        from,
        to: toIds[index],
        order: orders[index],
    }));
}

function createPubChemCompound({ id, name, molecularFormula, elements, coordinates, bonds }) {
    return createCompound({
        id,
        name,
        molecularFormula,
        elements,
        coordinates,
        bonds,
    });
}

function getTotalBondOrder(atomId, bonds) {
    return bonds
        .filter((bond) => bond.from === atomId || bond.to === atomId)
        .reduce((sum, bond) => sum + bond.order, 0);
}

const waterCompound = createPubChemCompound({
    id: '962',
    name: 'Water',
    molecularFormula: 'H2O',
    elements: ['H', 'O'],
    coordinates: createCoordinates(
        [1, 2, 3],
        [8, 1, 1],
        [0, 0.2774, 0.6068],
        [0, 0.8929, -0.2383],
        [0, 0.2544, -0.7169]
    ),
    bonds: createBonds([1, 1], [2, 3], [1, 1]),
});

const ammoniaCompound = createPubChemCompound({
    id: '222',
    name: 'Ammonia',
    molecularFormula: 'NH3',
    elements: ['N', 'H'],
    coordinates: createCoordinates(
        [1, 2, 3, 4],
        [7, 1, 1, 1],
        [0, 0.4747, -0.9421, -0.5261],
        [0, 0.7876, 0.4143, -0.8264],
        [0.2, -0.1, -0.1, -0.1]
    ),
    bonds: createBonds([1, 1, 1], [2, 3, 4], [1, 1, 1]),
});

const methaneCompound = createPubChemCompound({
    id: '297',
    name: 'Methane',
    molecularFormula: 'CH4',
    elements: ['C', 'H'],
    coordinates: createCoordinates(
        [1, 2, 3, 4, 5],
        [6, 1, 1, 1, 1],
        [0, 0.6276, -0.6276, 0.6276, -0.6276],
        [0, 0.6276, 0.6276, -0.6276, -0.6276],
        [0, 0.6276, -0.6276, -0.6276, 0.6276]
    ),
    bonds: createBonds([1, 1, 1, 1], [2, 3, 4, 5], [1, 1, 1, 1]),
});

const waterAtoms = buildAtomCoordinates(waterCompound);
const waterBonds = buildBonds(waterCompound);
const ammoniaAtoms = buildAtomCoordinates(ammoniaCompound);
const ammoniaBonds = buildBonds(ammoniaCompound);
const methaneAtoms = buildAtomCoordinates(methaneCompound);
const methaneBonds = buildBonds(methaneCompound);

const meta = {
    title: 'Chemistry/Visualizations/CompoundVisualizationData',
    tags: ['ai-generated'],
    render: () => null,
};

export default meta;

export const getValenceElectrons_Hydrogen_Returns1 = {
    play: async () => {
        await expect(getValenceElectrons('H')).toBe(1);
    },
};

export const getValenceElectrons_Carbon_Returns4 = {
    play: async () => {
        await expect(getValenceElectrons('C')).toBe(4);
    },
};

export const getValenceElectrons_Nitrogen_Returns5 = {
    play: async () => {
        await expect(getValenceElectrons('N')).toBe(5);
    },
};

export const getValenceElectrons_Oxygen_Returns6 = {
    play: async () => {
        await expect(getValenceElectrons('O')).toBe(6);
    },
};

export const getValenceElectrons_UnknownSymbol_ReturnsDefault4 = {
    play: async () => {
        await expect(getValenceElectrons('Xx')).toBe(4);
    },
};

export const calculateLonePairs_WaterOxygen_Returns2 = {
    play: async () => {
        const oxygen = waterAtoms.find((atom) => atom.symbol === 'O');
        const totalBondOrder = getTotalBondOrder(oxygen.atomId, waterBonds);
        const valence = getValenceElectrons(oxygen.symbol);

        await expect(calculateLonePairs(valence, totalBondOrder)).toBe(2);
    },
};

export const calculateLonePairs_WaterHydrogen_Returns0 = {
    play: async () => {
        const hydrogen = waterAtoms.find((atom) => atom.symbol === 'H');
        const totalBondOrder = getTotalBondOrder(hydrogen.atomId, waterBonds);
        const valence = getValenceElectrons(hydrogen.symbol);

        await expect(calculateLonePairs(valence, totalBondOrder)).toBe(0);
    },
};

export const calculateLonePairs_AmmoniaNitrogen_Returns1 = {
    play: async () => {
        const nitrogen = ammoniaAtoms.find((atom) => atom.symbol === 'N');
        const totalBondOrder = getTotalBondOrder(nitrogen.atomId, ammoniaBonds);
        const valence = getValenceElectrons(nitrogen.symbol);

        await expect(calculateLonePairs(valence, totalBondOrder)).toBe(1);
    },
};

export const calculateLonePairs_MethaneCarbon_Returns0 = {
    play: async () => {
        const carbon = methaneAtoms.find((atom) => atom.symbol === 'C');
        const totalBondOrder = getTotalBondOrder(carbon.atomId, methaneBonds);
        const valence = getValenceElectrons(carbon.symbol);

        await expect(calculateLonePairs(valence, totalBondOrder)).toBe(0);
    },
};

export const isSupportedLewisStructure_Water_ReturnsTrue = {
    play: async () => {
        await expect(isSupportedLewisStructure(waterAtoms, waterBonds)).toBe(true);
    },
};

export const isSupportedLewisStructure_Ammonia_ReturnsTrue = {
    play: async () => {
        await expect(isSupportedLewisStructure(ammoniaAtoms, ammoniaBonds)).toBe(true);
    },
};

export const isSupportedLewisStructure_Methane_ReturnsTrue = {
    play: async () => {
        await expect(isSupportedLewisStructure(methaneAtoms, methaneBonds)).toBe(true);
    },
};

export const isSupportedLewisStructure_TooManyAtoms_ReturnsFalse = {
    play: async () => {
        const atoms = Array.from({ length: 15 }, (_, index) => ({
            atomId: index + 1,
            symbol: 'C',
            x: index,
            y: 0,
            z: 0,
        }));
        const bonds = Array.from({ length: 14 }, (_, index) => ({
            from: index + 1,
            to: index + 2,
            order: 1,
        }));

        await expect(isSupportedLewisStructure(atoms, bonds)).toBe(false);
    },
};

export const isSupportedLewisStructure_DisconnectedAtom_ReturnsFalse = {
    play: async () => {
        const atoms = [
            { atomId: 1, symbol: 'C', x: 0, y: 0, z: 0 },
            { atomId: 2, symbol: 'H', x: 1, y: 0, z: 0 },
            { atomId: 3, symbol: 'H', x: -1, y: 0, z: 0 },
        ];
        const bonds = [{ from: 1, to: 2, order: 1 }];

        await expect(isSupportedLewisStructure(atoms, bonds)).toBe(false);
    },
};

export const isSupportedLewisStructure_OvercoordinatedAtom_ReturnsFalse = {
    play: async () => {
        const atoms = [
            { atomId: 1, symbol: 'C', x: 0, y: 0, z: 0 },
            { atomId: 2, symbol: 'H', x: 1, y: 0, z: 0 },
            { atomId: 3, symbol: 'H', x: -1, y: 0, z: 0 },
            { atomId: 4, symbol: 'H', x: 0, y: 1, z: 0 },
            { atomId: 5, symbol: 'H', x: 0, y: -1, z: 0 },
            { atomId: 6, symbol: 'H', x: 0, y: 0, z: 1 },
        ];
        const bonds = [
            { from: 1, to: 2, order: 1 },
            { from: 1, to: 3, order: 1 },
            { from: 1, to: 4, order: 1 },
            { from: 1, to: 5, order: 1 },
            { from: 1, to: 6, order: 1 },
        ];

        await expect(isSupportedLewisStructure(atoms, bonds)).toBe(false);
    },
};
