import { expect } from 'storybook/test';

import { createElement } from './element.js';

const validInput = {
    atomicNumber: 8,
    name: 'Oxygen',
    symbol: 'O',
    cpkColor: '#FF0000',
    vanDerWaalsRadius: 152,
};

const meta = {
    title: 'Chemistry/Models/Element',
    tags: ['ai-generated'],
    render: () => null,
};

export default meta;

export const createElement_AllRequiredFields_ReturnsElementWithAllProperties = {
    play: async () => {
        const result = createElement(validInput);

        await expect(result.atomicNumber).toBe(8);
        await expect(result.name).toBe('Oxygen');
        await expect(result.symbol).toBe('O');
        await expect(result.cpkColor).toBe('#FF0000');
        await expect(result.vanDerWaalsRadius).toBe(152);
    },
};

export const createElement_MissingAtomicNumber_ThrowsWithFieldName = {
    play: async () => {
        const { atomicNumber, ...input } = validInput;

        await expect(atomicNumber).toBe(8);
        await expect(() => createElement(input)).toThrow(/atomicNumber/);
    },
};

export const createElement_NullAtomicNumber_ThrowsWithFieldName = {
    play: async () => {
        const input = { ...validInput, atomicNumber: null };
        await expect(() => createElement(input)).toThrow(/atomicNumber/);
    },
};

export const createElement_MissingName_ThrowsWithFieldName = {
    play: async () => {
        const { name, ...input } = validInput;

        await expect(name).toBe('Oxygen');
        await expect(() => createElement(input)).toThrow(/name/);
    },
};

export const createElement_EmptyStringName_ThrowsWithFieldName = {
    play: async () => {
        const input = { ...validInput, name: '' };
        await expect(() => createElement(input)).toThrow(/name/);
    },
};

export const createElement_MissingSymbol_ThrowsWithFieldName = {
    play: async () => {
        const { symbol, ...input } = validInput;

        await expect(symbol).toBe('O');
        await expect(() => createElement(input)).toThrow(/symbol/);
    },
};

export const createElement_EmptyStringSymbol_ThrowsWithFieldName = {
    play: async () => {
        const input = { ...validInput, symbol: '' };
        await expect(() => createElement(input)).toThrow(/symbol/);
    },
};

export const createElement_MissingCpkColor_ThrowsWithFieldName = {
    play: async () => {
        const { cpkColor, ...input } = validInput;

        await expect(cpkColor).toBe('#FF0000');
        await expect(() => createElement(input)).toThrow(/cpkColor/);
    },
};

export const createElement_EmptyStringCpkColor_ThrowsWithFieldName = {
    play: async () => {
        const input = { ...validInput, cpkColor: '' };
        await expect(() => createElement(input)).toThrow(/cpkColor/);
    },
};

export const createElement_MissingVanDerWaalsRadius_ThrowsWithFieldName = {
    play: async () => {
        const { vanDerWaalsRadius, ...input } = validInput;

        await expect(vanDerWaalsRadius).toBe(152);
        await expect(() => createElement(input)).toThrow(/vanDerWaalsRadius/);
    },
};

export const createElement_NullVanDerWaalsRadius_ThrowsWithFieldName = {
    play: async () => {
        const input = { ...validInput, vanDerWaalsRadius: null };
        await expect(() => createElement(input)).toThrow(/vanDerWaalsRadius/);
    },
};

export const createElement_AtomicNumberZero_DoesNotThrow = {
    play: async () => {
        const input = { ...validInput, atomicNumber: 0 };
        const result = createElement(input);

        await expect(result.atomicNumber).toBe(0);
    },
};