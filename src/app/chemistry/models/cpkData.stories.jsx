import { expect } from 'storybook/test';

import { getCpkStyle, DEFAULT_CPK_STYLE } from './cpkData.js';

const meta = {
    title: 'Chemistry/Models/CpkData',
    tags: ['ai-generated'],
    render: () => null,
};

export default meta;

export const getCpkStyle_Hydrogen_ReturnsWhiteAndRadius120 = {
    play: async () => {
        const result = getCpkStyle('H');
        await expect(result.color).toBe('#FFFFFF');
        await expect(result.radius).toBe(1.2);
    },
};

export const getCpkStyle_Carbon_ReturnsDarkGrayAndRadius170 = {
    play: async () => {
        const result = getCpkStyle('C');
        await expect(result.color).toBe('#303030');
        await expect(result.radius).toBe(1.7);
    },
};

export const getCpkStyle_Nitrogen_ReturnsBlueAndRadius155 = {
    play: async () => {
        const result = getCpkStyle('N');
        await expect(result.color).toBe('#3050F8');
        await expect(result.radius).toBe(1.55);
    },
};

export const getCpkStyle_Oxygen_ReturnsRedAndRadius152 = {
    play: async () => {
        const result = getCpkStyle('O');
        await expect(result.color).toBe('#FF0D0D');
        await expect(result.radius).toBe(1.52);
    },
};

export const getCpkStyle_Sulfur_ReturnsYellowAndRadius180 = {
    play: async () => {
        const result = getCpkStyle('S');
        await expect(result.color).toBe('#FFFF30');
        await expect(result.radius).toBe(1.8);
    },
};

export const getCpkStyle_UnknownElement_ReturnsDefaultGray = {
    play: async () => {
        const result = getCpkStyle('Xe');
        await expect(result.color).toBe(DEFAULT_CPK_STYLE.color);
        await expect(result.radius).toBe(DEFAULT_CPK_STYLE.radius);
    },
};

export const getCpkStyle_EmptyString_ReturnsDefault = {
    play: async () => {
        const result = getCpkStyle('');
        await expect(result.color).toBe(DEFAULT_CPK_STYLE.color);
        await expect(result.radius).toBe(DEFAULT_CPK_STYLE.radius);
    },
};

export const getCpkStyle_Null_ReturnsDefault = {
    play: async () => {
        const result = getCpkStyle(null);
        await expect(result.color).toBe(DEFAULT_CPK_STYLE.color);
        await expect(result.radius).toBe(DEFAULT_CPK_STYLE.radius);
    },
};
