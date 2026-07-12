import { expect, fn } from 'storybook/test';

import { RepositoryError } from '../repositories/errors/repositoryError';
import { CompoundDetailPanel } from './compoundDetailPanel';

const compoundFixture = {
    id: '962',
    name: 'Water',
    molecularFormula: 'H2O',
    discoveryYear: 1783,
    elements: [
        { name: 'Hydrogen', symbol: 'H' },
        { name: 'Oxygen', symbol: 'O' },
    ],
    coordinates: [
        { atomId: 1, x: 0, y: 0, z: 0, symbol: 'O' },
        { atomId: 2, x: 0.95, y: 0.7, z: 0, symbol: 'H' },
        { atomId: 3, x: -0.95, y: 0.7, z: 0, symbol: 'H' },
    ],
    bonds: [
        { from: 1, to: 2, order: 1 },
        { from: 1, to: 3, order: 1 },
    ],
};

const compoundFixtureNoYear = {
    ...compoundFixture,
    discoveryYear: null,
};

const compoundFixtureNoElements = {
    ...compoundFixture,
    elements: [],
};

function StubBallAndStick() {
    return <div data-testid="viz-ball-and-stick" />;
}

function StubCpk() {
    return <div data-testid="viz-cpk" />;
}

function StubLewisDot() {
    return <div data-testid="viz-lewis-dot" />;
}

/** @type { import('@storybook/nextjs-vite').Meta } */
const meta = {
    title: 'Chemistry/Components/CompoundDetailPanel',
    component: CompoundDetailPanel,
    tags: ['ai-generated'],
    args: {
        compound: compoundFixture,
        isLoading: false,
        error: null,
        onClose: fn(),
        BallAndStickComponent: StubBallAndStick,
        CpkComponent: StubCpk,
        LewisDotComponent: StubLewisDot,
    },
    decorators: [
        (Story) => <div className="max-w-4xl"><Story /></div>,
    ],
};

export default meta;

export const Loaded_RendersCompoundName = {
    play: async ({ canvas }) => {
        await expect(canvas.getByRole('heading', { name: 'Water' })).toBeVisible();
    },
};

export const Loaded_RendersFormula = {
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/formula: h2o/i)).toBeVisible();
    },
};

export const Loaded_RendersDiscoveryYear = {
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/discovery year: 1783/i)).toBeVisible();
    },
};

export const Loaded_RendersElementList = {
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/hydrogen \(h\), oxygen \(o\)/i)).toBeVisible();
    },
};

export const Loaded_NullDiscoveryYear_ShowsUnknown = {
    args: {
        compound: compoundFixtureNoYear,
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/discovery year: unknown/i)).toBeVisible();
    },
};

export const Loaded_EmptyElements_ShowsUnknown = {
    args: {
        compound: compoundFixtureNoElements,
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/elements: unknown/i)).toBeVisible();
    },
};

export const Loaded_RendersAllThreeVisualizationSectionHeadings = {
    play: async ({ canvas }) => {
        await expect(canvas.getByRole('heading', { name: /3d ball-and-stick/i })).toBeVisible();
        await expect(canvas.getByRole('heading', { name: /cpk \(space-fill\)/i })).toBeVisible();
        await expect(canvas.getByRole('heading', { name: /lewis dot/i })).toBeVisible();
    },
};

export const Loaded_RendersVisualizationComponents = {
    play: async ({ canvas }) => {
        await expect(canvas.getByTestId('viz-ball-and-stick')).toBeInTheDocument();
        await expect(canvas.getByTestId('viz-cpk')).toBeInTheDocument();
        await expect(canvas.getByTestId('viz-lewis-dot')).toBeInTheDocument();
    },
};

export const CloseButton_IsPresent = {
    play: async ({ canvas }) => {
        await expect(canvas.getByRole('button', { name: /close compound detail/i })).toBeVisible();
    },
};

export const CloseButton_WhenClicked_CallsOnClose = {
    args: {
        onClose: fn(),
    },
    play: async ({ canvas, userEvent, args }) => {
        await userEvent.click(canvas.getByRole('button', { name: /close compound detail/i }));
        await expect(args.onClose).toHaveBeenCalledOnce();
    },
};

export const EscapeKey_WhenPressed_CallsOnClose = {
    args: {
        onClose: fn(),
    },
    play: async ({ userEvent, args }) => {
        await userEvent.keyboard('{Escape}');
        await expect(args.onClose).toHaveBeenCalledOnce();
    },
};

export const OtherKey_WhenPressed_DoesNotCallOnClose = {
    args: {
        onClose: fn(),
    },
    play: async ({ userEvent, args }) => {
        await userEvent.keyboard('{a}');
        await expect(args.onClose).not.toHaveBeenCalled();
    },
};

export const OnMount_FocusesCloseButton = {
    play: async ({ canvas }) => {
        await expect(canvas.getByRole('button', { name: /close compound detail/i })).toHaveFocus();
    },
};

export const Loading_ShowsLoadingSkeletonRegion = {
    args: {
        isLoading: true,
        error: null,
        compound: null,
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole('status', { name: /loading compound details/i })).toBeVisible();
    },
};

export const Loading_ShowsLoadingTextInVisualizationSlots = {
    args: {
        isLoading: true,
        error: null,
        compound: null,
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/loading 3d ball-and-stick/i)).toBeVisible();
        await expect(canvas.getByText(/loading cpk view/i)).toBeVisible();
        await expect(canvas.getByText(/loading lewis dot view/i)).toBeVisible();
    },
};

export const Loading_DoesNotRenderVisualizationComponents = {
    args: {
        isLoading: true,
        error: null,
        compound: null,
    },
    play: async ({ canvas }) => {
        await expect(canvas.queryByTestId('viz-ball-and-stick')).toBeNull();
        await expect(canvas.queryByTestId('viz-cpk')).toBeNull();
        await expect(canvas.queryByTestId('viz-lewis-dot')).toBeNull();
    },
};

export const NetworkError_ShowsNetworkErrorMessage = {
    args: {
        isLoading: false,
        compound: null,
        error: new RepositoryError('network error', { code: 'REPOSITORY_NETWORK_ERROR' }),
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/network issue loading compound details/i)).toBeVisible();
    },
};

export const ApiError404_ShowsNotFoundMessage = {
    args: {
        isLoading: false,
        compound: null,
        error: new RepositoryError('not found', { code: 'REPOSITORY_API_ERROR', status: 404 }),
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/this compound's details were not found/i)).toBeVisible();
    },
};

export const ApiError5xx_ShowsServiceUnavailableMessage = {
    args: {
        isLoading: false,
        compound: null,
        error: new RepositoryError('server error', { code: 'REPOSITORY_API_ERROR', status: 503 }),
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/compound data service is temporarily unavailable/i)).toBeVisible();
    },
};

export const InvalidResponseError_ShowsMalformedDataMessage = {
    args: {
        isLoading: false,
        compound: null,
        error: new RepositoryError('invalid response', { code: 'REPOSITORY_INVALID_RESPONSE' }),
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/compound provider returned malformed data/i)).toBeVisible();
    },
};

export const UnknownError_ShowsFallbackMessage = {
    args: {
        isLoading: false,
        compound: null,
        error: new RepositoryError('unexpected', { code: 'REPOSITORY_ERROR' }),
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/unable to load compound details right now/i)).toBeVisible();
    },
};

export const Error_ShowsUnavailableInVisualizationSlots = {
    args: {
        isLoading: false,
        compound: null,
        error: new RepositoryError('network error', { code: 'REPOSITORY_NETWORK_ERROR' }),
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByText(/3d ball-and-stick unavailable\./i)).toBeVisible();
        await expect(canvas.getByText(/cpk view unavailable\./i)).toBeVisible();
        await expect(canvas.getByText(/lewis dot view unavailable\./i)).toBeVisible();
        await expect(canvas.queryByTestId('viz-ball-and-stick')).toBeNull();
        await expect(canvas.queryByTestId('viz-cpk')).toBeNull();
        await expect(canvas.queryByTestId('viz-lewis-dot')).toBeNull();
    },
};

export const Error_DoesNotShowLoadingSkeleton = {
    args: {
        isLoading: true,
        compound: null,
        error: new RepositoryError('network error', { code: 'REPOSITORY_NETWORK_ERROR' }),
    },
    play: async ({ canvas }) => {
        await expect(canvas.queryByRole('status', { name: /loading compound details/i })).toBeNull();
    },
};

export const NullCompound_Loaded_ShowsFallbackHeading = {
    args: {
        isLoading: false,
        compound: null,
        error: null,
    },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole('heading', { name: /compound details/i })).toBeVisible();
    },
};
