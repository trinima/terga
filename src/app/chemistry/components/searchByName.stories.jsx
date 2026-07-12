import { useMemo } from 'react';
import { expect } from 'storybook/test';

import { SearchByName } from './searchByName';

/** @type { import('@storybook/nextjs-vite').Meta } */
const meta = {
    title: 'Chemistry/Components/SearchByName',
    component: SearchByName,
    tags: ['ai-generated'],
    args: {
        value: '',
        onChange: () => {},
        onClear: () => {},
        isLoading: false,
        hasNoMatch: false,
        hasResults: false,
    },
};

export default meta;

function StatefulStory(args) {
    const handlers = useMemo(() => ({
        onChange: (nextValue) => {
            args.onChange(nextValue);
        },
        onClear: () => {
            args.onClear();
        },
    }), [args]);

    return <SearchByName {...args} {...handlers} />;
}

export const Empty = {
    render: StatefulStory,
    play: async ({ canvas }) => {
        await expect(canvas.getByLabelText(/name/i)).toHaveValue('');
        await expect(canvas.getByRole('button', { name: /clear/i })).toBeDisabled();
    },
};

export const Loading = {
    render: StatefulStory,
    args: {
        value: 'water',
        isLoading: true,
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/searching/i)).toBeVisible();
    },
};

export const NoMatch = {
    render: StatefulStory,
    args: {
        value: 'compound-that-does-not-exist',
        hasNoMatch: true,
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/no compounds found/i)).toBeVisible();
    },
};

export const Populated = {
    render: StatefulStory,
    args: {
        value: 'water',
        hasResults: true,
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/compounds found/i)).toBeVisible();
        await expect(canvas.getByRole('button', { name: /clear/i })).toBeEnabled();
    },
};
