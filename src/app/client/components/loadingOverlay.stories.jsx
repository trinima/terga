import { LoadingOverlay } from './loadingOverlay';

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

export const Default = {};
