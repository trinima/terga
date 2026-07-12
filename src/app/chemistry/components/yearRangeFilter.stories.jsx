import { useState } from 'react';
import { expect } from 'storybook/test';

import { YearRangeFilter } from './yearRangeFilter';

function StatefulYearRangeFilter({ initialFrom = '', initialTo = '' }) {
    const [yearFrom, setYearFrom] = useState(initialFrom);
    const [yearTo, setYearTo] = useState(initialTo);

    return <YearRangeFilter
        yearFrom={yearFrom}
        yearTo={yearTo}
        onYearFromChange={setYearFrom}
        onYearToChange={setYearTo}
    />;
}

/** @type { import('@storybook/nextjs-vite').Meta } */
const meta = {
    title: 'Chemistry/Components/YearRangeFilter',
    component: YearRangeFilter,
    tags: ['ai-generated'],
    decorators: [
        (Story) => <div className="max-w-xl"><Story /></div>,
    ],
};

export default meta;

export const EmptyOptional = {
    render: () => <StatefulYearRangeFilter initialFrom="" initialTo="" />,
    play: async ({ canvas }) => {
        await expect(canvas.getByLabelText(/from year/i)).toHaveValue(null);
        await expect(canvas.getByLabelText(/to year/i)).toHaveValue(null);
        await expect(canvas.queryByRole('alert')).toBeNull();
    },
};

export const ValidRange = {
    render: () => <StatefulYearRangeFilter initialFrom="1800" initialTo="1900" />,
    play: async ({ canvas }) => {
        await expect(canvas.getByLabelText(/from year/i)).toHaveValue(1800);
        await expect(canvas.getByLabelText(/to year/i)).toHaveValue(1900);
        await expect(canvas.queryByRole('alert')).toBeNull();
    },
};

export const InvertedRangeError = {
    render: () => <StatefulYearRangeFilter initialFrom="2020" initialTo="1900" />,
    play: async ({ canvas }) => {
        await expect(canvas.getByRole('alert')).toHaveTextContent(/from year must be less than or equal to to year/i);
    },
};
