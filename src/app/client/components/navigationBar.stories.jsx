import { expect } from 'storybook/test';
import { NavigationBar } from './navigationBar';

/** @type { import('@storybook/nextjs-vite').Meta } */
const meta = {
  component: NavigationBar,
  tags: ['ai-generated'],
  parameters: { layout: 'fullscreen' },
};

export default meta;

export const Desktop = {};

export const MobileMenuClosed = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};

export const MobileMenuOpen = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  play: async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole('button', { name: /open menu/i });
    await userEvent.click(toggle);
    await expect(canvas.getByRole('button', { name: /close menu/i })).toBeVisible();
  },
};
