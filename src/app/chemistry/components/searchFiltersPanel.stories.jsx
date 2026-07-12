import { useState } from 'react';
import { expect } from 'storybook/test';

import { SearchFiltersPanel } from './searchFiltersPanel';

function StatefulPanel({
    initialName = '',
    initialElements = [],
    initialYearFrom = '',
    initialYearTo = '',
    isLoading = false,
    hasNoMatch = false,
    hasResults = false,
}) {
    const [name, setName] = useState(initialName);
    const [elements, setElements] = useState(initialElements);
    const [yearFrom, setYearFrom] = useState(initialYearFrom);
    const [yearTo, setYearTo] = useState(initialYearTo);

    return <SearchFiltersPanel
        name={name}
        onNameChange={setName}
        onNameClear={() => setName('')}
        elements={elements}
        onElementsChange={setElements}
        yearFrom={yearFrom}
        yearTo={yearTo}
        onYearFromChange={setYearFrom}
        onYearToChange={setYearTo}
        isLoading={isLoading}
        hasNoMatch={hasNoMatch}
        hasResults={hasResults}
    />;
}

/** @type { import('@storybook/nextjs-vite').Meta } */
const meta = {
    title: 'Chemistry/Components/SearchFiltersPanel',
    component: SearchFiltersPanel,
    tags: ['ai-generated'],
    decorators: [
        (Story) => <div className="max-w-xl"><Story /></div>,
    ],
};

export default meta;

export const Initial = {
    render: () => <StatefulPanel />,
    play: async ({ canvas }) => {
        await expect(canvas.getByRole('heading', { name: /search & filters/i })).toBeVisible();
        await expect(canvas.getByLabelText(/elements/i)).toBeVisible();
        await expect(canvas.getByLabelText(/from year/i)).toBeVisible();
        await expect(canvas.getByLabelText(/to year/i)).toBeVisible();
    },
};

export const LoadingOnNameSearch = {
    render: () => <StatefulPanel initialName="water" isLoading />,
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/searching/i)).toBeVisible();
    },
};

export const NoMatchState = {
    render: () => <StatefulPanel initialName="no-such-compound" hasNoMatch />,
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/no compounds found/i)).toBeVisible();
    },
};

export const PopulatedFilterSelections = {
    render: () => <StatefulPanel
        initialName="water"
        initialElements={['H', 'O']}
        initialYearFrom="1700"
        initialYearTo="1900"
        hasResults
    />,
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/compounds found/i)).toBeVisible();
        await expect(canvas.getByText('H')).toBeVisible();
        await expect(canvas.getByText('O')).toBeVisible();
    },
};
