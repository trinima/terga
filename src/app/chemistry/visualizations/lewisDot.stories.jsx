import { expect } from 'storybook/test';

import { createCompound } from '../models/compound';
import { LewisDotVisualization } from './lewisDot';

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

function createBigCompound(atomCount) {
    const atomIds = Array.from({ length: atomCount }, (_, index) => index + 1);

    return createPubChemCompound({
        id: 'big-compound',
        name: 'Big Compound',
        molecularFormula: `H${atomCount}`,
        elements: ['H'],
        coordinates: createCoordinates(
            atomIds,
            atomIds.map(() => 1),
            atomIds.map((_, index) => index),
            atomIds.map(() => 0),
            atomIds.map(() => 0)
        ),
        bonds: createBonds(
            atomIds.slice(0, -1),
            atomIds.slice(1),
            atomIds.slice(0, -1).map(() => 1)
        ),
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

// Formaldehyde (CH2O) — PubChem CID 712, acyclic: 1 C=O double bond + 2 C-H single bonds.
// Note: benzene (a ring) is deliberately excluded by `isSupportedLewisStructure`
// (bonds.length >= atoms.length disqualifies cyclic structures), so it cannot be used here.
const formaldehydeCompound = createPubChemCompound({
    id: '712',
    name: 'Formaldehyde',
    molecularFormula: 'CH2O',
    elements: ['C', 'O', 'H'],
    coordinates: createCoordinates(
        [1, 2, 3, 4],
        [6, 8, 1, 1],
        [0, 0, 0.94, -0.94],
        [0, 1.2, -0.54, -0.54],
        [0, 0, 0, 0]
    ),
    bonds: createBonds([1, 1, 1], [2, 3, 4], [2, 1, 1]),
});

const doubleBondPairCompound = createPubChemCompound({
    id: 'double-bond-pair',
    name: 'Double Bond Pair',
    molecularFormula: 'C2',
    elements: ['C'],
    coordinates: createCoordinates(
        [1, 2],
        [6, 6],
        [0, 1],
        [0, 0],
        [0, 0]
    ),
    bonds: createBonds([1], [2], [2]),
});

function getLabelTexts(canvasElement, expectedText) {
    return [...canvasElement.querySelectorAll('text')]
        .filter((textElement) => textElement.textContent === expectedText);
}

/** @type { import('@storybook/nextjs-vite').Meta } */
const meta = {
    title: 'Chemistry/Visualizations/LewisDotVisualization',
    component: LewisDotVisualization,
    tags: ['ai-generated'],
    args: {
        compound: waterCompound,
    },
    decorators: [
        (Story) => <div className="max-w-xl"><Story /></div>,
    ],
};

export default meta;

export const Water_RendersSvgWithCorrectLineCircleAndLabelCounts = {
    args: {
        compound: waterCompound,
    },
    play: async ({ canvasElement }) => {
        await expect(canvasElement.querySelector('svg')).not.toBeNull();
        await expect(canvasElement.querySelectorAll('line')).toHaveLength(2);
        await expect(canvasElement.querySelectorAll('circle')).toHaveLength(4);
        await expect(getLabelTexts(canvasElement, 'O')).toHaveLength(1);
        await expect(getLabelTexts(canvasElement, 'H')).toHaveLength(2);
    },
};

export const Ammonia_RendersSvgWithCorrectLineCircleAndLabelCounts = {
    args: {
        compound: ammoniaCompound,
    },
    play: async ({ canvasElement }) => {
        await expect(canvasElement.querySelector('svg')).not.toBeNull();
        await expect(canvasElement.querySelectorAll('line')).toHaveLength(3);
        await expect(canvasElement.querySelectorAll('circle')).toHaveLength(2);
        await expect(getLabelTexts(canvasElement, 'N')).toHaveLength(1);
        await expect(getLabelTexts(canvasElement, 'H')).toHaveLength(3);
    },
};

export const Methane_RendersSvgWithCorrectLineCountAndNoCircles = {
    args: {
        compound: methaneCompound,
    },
    play: async ({ canvasElement }) => {
        await expect(canvasElement.querySelector('svg')).not.toBeNull();
        await expect(canvasElement.querySelectorAll('line')).toHaveLength(4);
        await expect(canvasElement.querySelectorAll('circle')).toHaveLength(0);
        await expect(getLabelTexts(canvasElement, 'C')).toHaveLength(1);
        await expect(getLabelTexts(canvasElement, 'H')).toHaveLength(4);
    },
};

export const NullCompound_ShowsUnavailableFallback = {
    args: {
        compound: null,
    },
    play: async ({ canvas, canvasElement }) => {
        await expect(canvas.getByText(/Lewis Dot view is unavailable for this compound\./i)).toBeVisible();
        await expect(canvasElement.querySelector('svg')).toBeNull();
    },
};

export const EmptyCoordinatesAndBonds_ShowsUnavailableFallback = {
    args: {
        compound: { coordinates: [], bonds: [] },
    },
    play: async ({ canvas, canvasElement }) => {
        await expect(canvas.getByText(/Lewis Dot view is unavailable for this compound\./i)).toBeVisible();
        await expect(canvasElement.querySelector('svg')).toBeNull();
    },
};

export const TooManyAtoms_ShowsComplexFallback = {
    args: {
        compound: createBigCompound(15),
    },
    play: async ({ canvas, canvasElement }) => {
        await expect(canvas.getByText(/Structure too complex to display\./i)).toBeVisible();
        await expect(canvasElement.querySelector('svg')).toBeNull();
    },
};

export const Formaldehyde_DoubleAndSingleBonds_RendersCorrectTotalLineSegmentCount = {
    args: {
        compound: formaldehydeCompound,
    },
    play: async ({ canvasElement }) => {
        await expect(canvasElement.querySelector('svg')).not.toBeNull();
        // 1 double-bond edge (2 segments) + 2 single-bond edges (1 segment each) = 4
        await expect(canvasElement.querySelectorAll('line')).toHaveLength(4);
    },
};

export const DoubleBond_SingleEdge_RendersTwoParallelLines = {
    args: {
        compound: doubleBondPairCompound,
    },
    play: async ({ canvasElement }) => {
        await expect(canvasElement.querySelector('svg')).not.toBeNull();
        await expect(canvasElement.querySelectorAll('line')).toHaveLength(2);
    },
};

export const Svg_HasRoleImgAndAriaLabel = {
    args: {
        compound: waterCompound,
    },
    play: async ({ canvasElement }) => {
        const svg = canvasElement.querySelector('svg');
        await expect(svg.getAttribute('role')).toBe('img');
        await expect(svg.getAttribute('aria-label')).toBe('Lewis Dot structure');
    },
};
