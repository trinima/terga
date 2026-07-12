import { expect, fn } from 'storybook/test';

import { RepositoryError } from '../repositories/errors/repositoryError';
import { CompoundResultsList } from './compoundResultsList';

const compoundsFixture = [
    {
        id: '962',
        name: 'Water',
        molecularFormula: 'H2O',
        elements: ['H', 'O'],
        discoveryYear: 1783,
    },
    {
        id: '280',
        name: 'Carbon Dioxide',
        molecularFormula: 'CO2',
        elements: ['C', 'O'],
        discoveryYear: 1754,
    },
];

/** @type { import('@storybook/nextjs-vite').Meta } */
const meta = {
    title: 'Chemistry/Components/CompoundResultsList',
    component: CompoundResultsList,
    tags: ['ai-generated'],
    args: {
        results: [],
        isLoading: false,
        error: null,
        hasNoActiveFilter: false,
        hasOnlyYearFilter: false,
        onSelectCompound: fn(),
    },
    decorators: [
        (Story) => <div className="max-w-2xl"><Story /></div>,
    ],
};

export default meta;

export const PromptNoActiveFilter = {
    args: {
        hasNoActiveFilter: true,
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/enter a name or element to search compounds/i)).toBeVisible();
    },
};

export const PromptYearOnly = {
    args: {
        hasNoActiveFilter: true,
        hasOnlyYearFilter: true,
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/year range is set/i)).toBeVisible();
    },
};

export const Loading = {
    args: {
        isLoading: true,
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/searching compounds/i)).toBeVisible();
    },
};

export const Empty = {
    args: {
        hasNoActiveFilter: false,
        results: [],
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/no compounds found/i)).toBeVisible();
    },
};

export const ErrorState = {
    args: {
        error: new RepositoryError('network error', { code: 'REPOSITORY_NETWORK_ERROR' }),
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/network issue while searching compounds/i)).toBeVisible();
    },
};

export const Populated = {
    args: {
        results: compoundsFixture,
    },
    play: async ({ canvas, userEvent, args }) => {
        await expect(canvas.getByText(/water/i)).toBeVisible();
        await expect(canvas.getByText(/formula: h2o/i)).toBeVisible();
        await userEvent.click(canvas.getByRole('button', { name: /water/i }));
        await expect(args.onSelectCompound).toHaveBeenCalledWith('962');
    },
};
