import { expect } from 'storybook/test';
import { Create } from './create';
import { CommentContext } from '../client/provider';

const mockContextValue = {
  comments: [],
  isLoading: false,
  refresh: () => {},
  create: async () => {},
};

/** @type { import('@storybook/nextjs-vite').Meta } */
const meta = {
  component: Create,
  tags: ['ai-generated'],
  decorators: [
    (Story) => (
      <CommentContext.Provider value={mockContextValue}>
        <Story />
      </CommentContext.Provider>
    ),
  ],
};

export default meta;

export const Empty = {};

export const FilledIn = {
  play: async ({ canvas, userEvent }) => {
    const [authorInput, contentInput] = canvas.getAllByRole('textbox');
    await userEvent.type(authorInput, 'Alice');
    await userEvent.type(contentInput, 'Hello world');
    await expect(canvas.getByRole('button', { name: /post/i })).toBeVisible();
  },
};

/** Verifies Tailwind CSS (bg-blue-500 → oklch in Tailwind v4) is loaded in the Storybook preview. */
export const CssCheck = {
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: /post/i });
    await expect(getComputedStyle(button).backgroundColor).toBe('oklch(0.623 0.214 259.815)');
  },
};
