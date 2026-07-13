import { expect, waitFor, within } from 'storybook/test';

import { createCompound } from '../models/compound';
import { CpkVisualization } from './cpk';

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

const ethanolCompound = createPubChemCompound({
    id: '702',
    name: 'Ethanol',
    molecularFormula: 'C2H6O',
    elements: ['C', 'H', 'O'],
    coordinates: createCoordinates(
        [1, 2, 3, 4, 5, 6, 7, 8, 9],
        [8, 6, 6, 1, 1, 1, 1, 1, 1],
        [-1.1712, -0.0463, 1.2175, -0.0958, -0.0952, 2.105, 1.2426, 1.2616, -1.1291],
        [0.2997, -0.5665, 0.2668, -1.212, -1.1938, -0.372, 0.9307, 0.9052, 0.8364],
        [0, 0, 0, 0.8819, -0.8946, -0.0177, -0.8704, 0.8886, 0.8099]
    ),
    bonds: createBonds(
        [1, 1, 2, 2, 2, 3, 3, 3],
        [2, 9, 3, 4, 5, 6, 7, 8],
        [1, 1, 1, 1, 1, 1, 1, 1]
    ),
});

const benzeneCompound = createPubChemCompound({
    id: '241',
    name: 'Benzene',
    molecularFormula: 'C6H6',
    elements: ['C', 'H'],
    coordinates: createCoordinates(
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        [6, 6, 6, 6, 6, 6, 1, 1, 1, 1, 1, 1],
        [-1.2131, -1.2028, -0.0103, 0.0104, 1.2028, 1.2131, -2.1577, -2.1393, -0.0184, 0.0184, 2.1394, 2.1577],
        [-0.6884, 0.7064, -1.3948, 1.3948, -0.7063, 0.6884, -1.2244, 1.2564, -2.4809, 2.4808, -1.2563, 1.2245],
        [0, 0.0001, 0, -0.0001, 0, 0, 0, 0.0001, -0.0001, 0, 0.0001, 0]
    ),
    bonds: createBonds(
        [1, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6],
        [2, 3, 7, 4, 8, 5, 9, 6, 10, 6, 11, 12],
        [2, 1, 1, 1, 1, 2, 1, 2, 1, 1, 1, 1]
    ),
});

async function expectCanvasToRender(canvasElement) {
    const canvas = within(canvasElement);

    await waitFor(() => {
        expect(canvasElement.querySelector('canvas')).not.toBeNull();
    });

    await expect(canvas.queryByText(/3d coordinates are unavailable for this compound\./i)).toBeNull();
}

/** @type { import('@storybook/nextjs-vite').Meta } */
const meta = {
    title: 'Chemistry/Visualizations/CpkVisualization',
    component: CpkVisualization,
    tags: ['ai-generated'],
    args: {
        compound: waterCompound,
    },
    decorators: [
        (Story) => <div className="max-w-xl"><Story /></div>,
    ],
};

export default meta;

export const Water_RendersWithoutError = {
    args: {
        compound: waterCompound,
    },
    play: async ({ args, canvasElement }) => {
        await expect(args.compound.name).toBe('Water');
        await expect(args.compound.coordinates).toHaveLength(3);
        await expectCanvasToRender(canvasElement);
    },
};

export const Ethanol_RendersWithoutError = {
    args: {
        compound: ethanolCompound,
    },
    play: async ({ args, canvasElement }) => {
        await expect(args.compound.name).toBe('Ethanol');
        await expect(args.compound.coordinates).toHaveLength(9);
        await expectCanvasToRender(canvasElement);
    },
};

export const Benzene_RendersWithoutError = {
    args: {
        compound: benzeneCompound,
    },
    play: async ({ args, canvasElement }) => {
        await expect(args.compound.name).toBe('Benzene');
        await expect(args.compound.coordinates).toHaveLength(12);
        await expectCanvasToRender(canvasElement);
    },
};

export const NullCompound_ShowsFallback = {
    args: {
        compound: null,
    },
    play: async ({ canvasElement }) => {
        await expect(canvasElement.querySelector('canvas')).toBeNull();
    },
};

export const EmptyCoordinates_ShowsFallback = {
    args: {
        compound: createPubChemCompound({
            id: '0',
            name: 'Empty',
            molecularFormula: 'C',
            elements: [],
            coordinates: [],
            bonds: [],
        }),
    },
    play: async ({ canvasElement }) => {
        await expect(canvasElement.querySelector('canvas')).toBeNull();
    },
};
