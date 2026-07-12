import { useState } from 'react';
import { expect } from 'storybook/test';

import { ElementPicker } from './elementPicker';

function StatefulElementPicker({ initialValue = [] }) {
    const [elements, setElements] = useState(initialValue);

    return <ElementPicker value={elements} onChange={setElements} />;
}

/** @type { import('@storybook/nextjs-vite').Meta } */
const meta = {
    title: 'Chemistry/Components/ElementPicker',
    component: ElementPicker,
    tags: ['ai-generated'],
    decorators: [
        (Story) => <div className="max-w-xl"><Story /></div>,
    ],
};

export default meta;

export const NoSelection = {
    render: () => <StatefulElementPicker initialValue={[]} />,
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/no elements selected/i)).toBeVisible();
    },
};

export const SingleSelection = {
    render: () => <StatefulElementPicker initialValue={['O']} />,
    play: async ({ canvas }) => {
        await expect(canvas.getByText('O')).toBeVisible();
    },
};

export const MultipleSelection = {
    render: () => <StatefulElementPicker initialValue={['C', 'H', 'O']} />,
    play: async ({ canvas }) => {
        await expect(canvas.getByText('C')).toBeVisible();
        await expect(canvas.getByText('H')).toBeVisible();
        await expect(canvas.getByText('O')).toBeVisible();
    },
};

export const AddAndRemoveSelection = {
    render: () => <StatefulElementPicker initialValue={['Na']} />,
    play: async ({ canvas, userEvent }) => {
        await userEvent.type(canvas.getByRole('combobox', { name: /^elements$/i }), 'cl{enter}');
        await expect(canvas.getByText('Cl')).toBeVisible();
        await userEvent.click(canvas.getByRole('button', { name: /remove na/i }));
        await expect(canvas.queryByText(/^Na$/)).toBeNull();
    },
};
