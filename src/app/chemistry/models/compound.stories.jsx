import { expect } from 'storybook/test';

import { createCompound } from './compound.js';

const requiredOnly = {
    id: 'CID-962',
    name: 'Water',
    molecularFormula: 'H2O',
};

const fullInput = {
    id: 'CID-962',
    name: 'Water',
    molecularFormula: 'H2O',
    elements: ['H', 'O'],
    discoveryYear: 1783,
    coordinates: [{ x: 0, y: 0, z: 0 }],
    bonds: [{ from: 0, to: 1 }],
};

const meta = {
    title: 'Chemistry/Models/Compound',
    tags: ['ai-generated'],
    render: () => null,
};

export default meta;

export const createCompound_AllFieldsProvided_ReturnsCompoundWithAllProperties = {
    play: async () => {
        const result = createCompound(fullInput);

        await expect(result.id).toBe('CID-962');
        await expect(result.name).toBe('Water');
        await expect(result.molecularFormula).toBe('H2O');
        await expect(result.elements).toEqual(['H', 'O']);
        await expect(result.discoveryYear).toBe(1783);
        await expect(result.coordinates).toEqual([{ x: 0, y: 0, z: 0 }]);
        await expect(result.bonds).toEqual([{ from: 0, to: 1 }]);
    },
};

export const createCompound_RequiredFieldsOnly_DefaultsOptionalFieldsCorrectly = {
    play: async () => {
        const result = createCompound(requiredOnly);

        await expect(result.id).toBe('CID-962');
        await expect(result.name).toBe('Water');
        await expect(result.molecularFormula).toBe('H2O');
        await expect(result.elements).toEqual([]);
        await expect(result.discoveryYear).toBeNull();
        await expect(result.coordinates).toEqual([]);
        await expect(result.bonds).toEqual([]);
    },
};

export const createCompound_DiscoveryYearNull_DefaultsToNull = {
    play: async () => {
        const input = { ...requiredOnly, discoveryYear: null };
        const result = createCompound(input);

        await expect(result.discoveryYear).toBeNull();
    },
};

export const createCompound_DiscoveryYearZero_StoredAsZero = {
    play: async () => {
        const input = { ...requiredOnly, discoveryYear: 0 };
        const result = createCompound(input);

        await expect(result.discoveryYear).toBe(0);
    },
};

export const createCompound_ElementsNull_DefaultsToEmptyArray = {
    play: async () => {
        const input = { ...requiredOnly, elements: null };
        const result = createCompound(input);

        await expect(result.elements).toEqual([]);
    },
};

export const createCompound_CoordinatesNull_DefaultsToEmptyArray = {
    play: async () => {
        const input = { ...requiredOnly, coordinates: null };
        const result = createCompound(input);

        await expect(result.coordinates).toEqual([]);
    },
};

export const createCompound_BondsNull_DefaultsToEmptyArray = {
    play: async () => {
        const input = { ...requiredOnly, bonds: null };
        const result = createCompound(input);

        await expect(result.bonds).toEqual([]);
    },
};

export const createCompound_ElementsNotArray_ThrowsWithFieldName = {
    play: async () => {
        const input = { ...requiredOnly, elements: 'H,O' };
        await expect(() => createCompound(input)).toThrow(/elements/);
    },
};

export const createCompound_CoordinatesNotArray_ThrowsWithFieldName = {
    play: async () => {
        const input = { ...requiredOnly, coordinates: { x: 0, y: 0, z: 0 } };
        await expect(() => createCompound(input)).toThrow(/coordinates/);
    },
};

export const createCompound_BondsNotArray_ThrowsWithFieldName = {
    play: async () => {
        const input = { ...requiredOnly, bonds: 42 };
        await expect(() => createCompound(input)).toThrow(/bonds/);
    },
};

export const createCompound_MissingId_ThrowsWithFieldName = {
    play: async () => {
        const { id, ...input } = requiredOnly;

        await expect(id).toBe('CID-962');
        await expect(() => createCompound(input)).toThrow(/id/);
    },
};

export const createCompound_NullId_ThrowsWithFieldName = {
    play: async () => {
        const input = { ...requiredOnly, id: null };
        await expect(() => createCompound(input)).toThrow(/id/);
    },
};

export const createCompound_EmptyStringId_ThrowsWithFieldName = {
    play: async () => {
        const input = { ...requiredOnly, id: '' };
        await expect(() => createCompound(input)).toThrow(/id/);
    },
};

export const createCompound_MissingName_ThrowsWithFieldName = {
    play: async () => {
        const { name, ...input } = requiredOnly;

        await expect(name).toBe('Water');
        await expect(() => createCompound(input)).toThrow(/name/);
    },
};

export const createCompound_MissingMolecularFormula_ThrowsWithFieldName = {
    play: async () => {
        const { molecularFormula, ...input } = requiredOnly;

        await expect(molecularFormula).toBe('H2O');
        await expect(() => createCompound(input)).toThrow(/molecularFormula/);
    },
};