

import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type { import('@storybook/nextjs-vite').StorybookConfig } */
const config = {
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "@storybook/addon-mcp"
  ],
  "framework": "@storybook/nextjs-vite",
  "staticDirs": [
    "..\\public"
  ],
  viteFinal: async (config) => {
    // Resolve the Next.js "@" path alias used in the codebase
    config.resolve = config.resolve ?? {};
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': path.resolve(__dirname, '../src'),
      // Stub out mongodb so Node.js built-ins don't crash in the browser bundle
      'mongodb': path.resolve(__dirname, 'mongodb-stub.js'),
    };
    // Treat .js files as JSX (Next.js allows JSX in .js files)
    config.optimizeDeps = config.optimizeDeps ?? {};
    config.optimizeDeps.esbuildOptions = {
      ...config.optimizeDeps.esbuildOptions,
      loader: { '.js': 'jsx' },
    };
    return config;
  },
};
export default config;