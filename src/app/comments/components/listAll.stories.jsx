import { expect } from 'storybook/test';
import { ListAll } from './listAll';
import { CommentContext } from '../client/provider';

const withContext = (value) => (Story) => (
  <CommentContext.Provider value={value}>
    <Story />
  </CommentContext.Provider>
);

/** @type { import('@storybook/nextjs-vite').Meta } */
const meta = {
  component: ListAll,
  tags: ['ai-generated'],
};

export default meta;

export const WithComments = {
  decorators: [
    withContext({
      comments: [
        { id: '1', author: 'Alice', content: 'Hello world' },
        { id: '2', author: 'Bob', content: 'Looks great!' },
        { id: '3', author: '', content: 'Anonymous post here' },
      ],
      isLoading: false,
    }),
  ],
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Alice')).toBeVisible();
    await expect(canvas.getByText('Hello world')).toBeVisible();
  },
};

export const Empty = {
  decorators: [withContext({ comments: [], isLoading: false })],
};

export const Loading = {
  decorators: [withContext({ comments: [], isLoading: true })],
};

export const AnonymousAuthor = {
  decorators: [
    withContext({
      comments: [{ id: '1', author: '', content: 'No name provided' }],
      isLoading: false,
    }),
  ],
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Anonymous')).toBeVisible();
  },
};
