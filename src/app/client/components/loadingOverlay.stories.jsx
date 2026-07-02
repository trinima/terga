import { LoadingOverlay } from './loadingOverlay';
import { expect } from 'storybook/test';

/** @type { import('@storybook/nextjs-vite').Meta } */
const meta = {
  component: LoadingOverlay,
  tags: ['ai-generated'],
  decorators: [
    (Story) => (
      <div className="relative h-64 w-96 bg-white">
        <Story />
      </div>
    ),
  ],
};

export default meta;

export const Default = {
  play: async ({ canvas }) => {
    const loader = canvas.getByRole('img', { name: /loading/i });
    await expect(loader).toBeVisible();
    await expect(loader).toHaveAttribute('src', '/loader.gif');
    await expect(loader).toHaveAttribute('width', '150');
    await expect(loader).toHaveAttribute('height', '50');
  },
};
