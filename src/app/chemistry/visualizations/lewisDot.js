'use client';

import { useMemo } from 'react';
import {
    buildAtomCoordinates,
    buildBonds,
    calculateLonePairs,
    getValenceElectrons,
    isSupportedLewisStructure,
} from './compoundVisualizationData';

const SVG_WIDTH = 320;
const SVG_HEIGHT = 256;
const PADDING = 28;
const ATOM_LABEL_RADIUS = 14;

function angleDistanceDegrees(first, second) {
    const diff = Math.abs(first - second) % 360;
    return diff > 180 ? 360 - diff : diff;
}

function normalizeAtomsForSvg(atoms) {
    const xs = atoms.map((atom) => atom.x);
    const ys = atoms.map((atom) => atom.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const spanX = Math.max(maxX - minX, 0.1);
    const spanY = Math.max(maxY - minY, 0.1);
    const scale = Math.min((SVG_WIDTH - (PADDING * 2)) / spanX, (SVG_HEIGHT - (PADDING * 2)) / spanY);

    return atoms.map((atom) => ({
        ...atom,
        sx: ((atom.x - minX) * scale) + PADDING,
        sy: ((maxY - atom.y) * scale) + PADDING,
    }));
}

function buildAdjacency(atoms, bonds) {
    const adjacency = new Map();
    atoms.forEach((atom) => {
        adjacency.set(atom.atomId, []);
    });

    bonds.forEach((bond) => {
        adjacency.get(bond.from)?.push({ atomId: bond.to, order: bond.order });
        adjacency.get(bond.to)?.push({ atomId: bond.from, order: bond.order });
    });

    return adjacency;
}

function createBondLines(fromAtom, toAtom, order) {
    const dx = toAtom.sx - fromAtom.sx;
    const dy = toAtom.sy - fromAtom.sy;
    const length = Math.sqrt((dx ** 2) + (dy ** 2));

    if (length < 0.001) {
        return [];
    }

    const unitX = dx / length;
    const unitY = dy / length;
    const perpendicular = { x: -unitY, y: unitX };

    const fromEdge = {
        x: fromAtom.sx + (unitX * ATOM_LABEL_RADIUS),
        y: fromAtom.sy + (unitY * ATOM_LABEL_RADIUS),
    };
    const toEdge = {
        x: toAtom.sx - (unitX * ATOM_LABEL_RADIUS),
        y: toAtom.sy - (unitY * ATOM_LABEL_RADIUS),
    };

    const safeOrder = Math.max(1, Math.min(order, 3));
    if (safeOrder === 1) {
        return [{ from: fromEdge, to: toEdge }];
    }

    if (safeOrder === 2) {
        return [
            {
                from: { x: fromEdge.x + (perpendicular.x * 2.5), y: fromEdge.y + (perpendicular.y * 2.5) },
                to: { x: toEdge.x + (perpendicular.x * 2.5), y: toEdge.y + (perpendicular.y * 2.5) },
            },
            {
                from: { x: fromEdge.x - (perpendicular.x * 2.5), y: fromEdge.y - (perpendicular.y * 2.5) },
                to: { x: toEdge.x - (perpendicular.x * 2.5), y: toEdge.y - (perpendicular.y * 2.5) },
            },
        ];
    }

    return [
        { from: fromEdge, to: toEdge },
        {
            from: { x: fromEdge.x + (perpendicular.x * 3.5), y: fromEdge.y + (perpendicular.y * 3.5) },
            to: { x: toEdge.x + (perpendicular.x * 3.5), y: toEdge.y + (perpendicular.y * 3.5) },
        },
        {
            from: { x: fromEdge.x - (perpendicular.x * 3.5), y: fromEdge.y - (perpendicular.y * 3.5) },
            to: { x: toEdge.x - (perpendicular.x * 3.5), y: toEdge.y - (perpendicular.y * 3.5) },
        },
    ];
}

function getLonePairPositions(atom, neighbors, lonePairs) {
    if (lonePairs < 1) {
        return [];
    }

    const bondedAngles = neighbors.map((neighbor) => {
        const radians = Math.atan2(neighbor.sy - atom.sy, neighbor.sx - atom.sx);
        return (radians * 180) / Math.PI;
    });

    const candidateAngles = [0, 60, 120, 180, 240, 300];
    const scoredAngles = candidateAngles.map((angle) => {
        const nearestBond = bondedAngles.length === 0
            ? 180
            : Math.min(...bondedAngles.map((bondAngle) => angleDistanceDegrees(angle, bondAngle)));
        return { angle, score: nearestBond };
    });

    scoredAngles.sort((first, second) => second.score - first.score);
    const selected = scoredAngles.slice(0, lonePairs);

    return selected.map(({ angle }) => {
        const radians = (angle * Math.PI) / 180;
        const baseX = atom.sx + (Math.cos(radians) * 18);
        const baseY = atom.sy + (Math.sin(radians) * 18);
        const spreadX = Math.cos(radians + (Math.PI / 2)) * 3.5;
        const spreadY = Math.sin(radians + (Math.PI / 2)) * 3.5;

        return [
            { x: baseX - spreadX, y: baseY - spreadY },
            { x: baseX + spreadX, y: baseY + spreadY },
        ];
    });
}

function LewisDotVisualization({ compound }) {
    const atoms = useMemo(() => buildAtomCoordinates(compound), [compound]);
    const bonds = useMemo(() => buildBonds(compound), [compound]);

    if (atoms.length === 0 || bonds.length === 0) {
        return <div className="flex h-64 items-center justify-center rounded-md border border-dashed border-gray-300 bg-gray-50 text-sm text-gray-400">
            Lewis Dot view is unavailable for this compound.
        </div>;
    }

    if (!isSupportedLewisStructure(atoms, bonds)) {
        return <div className="flex h-64 items-center justify-center rounded-md border border-amber-200 bg-amber-50 px-4 text-center text-sm text-amber-800">
            Structure too complex to display.
        </div>;
    }

    const normalizedAtoms = normalizeAtomsForSvg(atoms);
    const atomById = new Map(normalizedAtoms.map((atom) => [atom.atomId, atom]));
    const adjacency = buildAdjacency(normalizedAtoms, bonds);

    const renderedLines = [];
    bonds.forEach((bond, index) => {
        const fromAtom = atomById.get(bond.from);
        const toAtom = atomById.get(bond.to);
        if (!fromAtom || !toAtom) {
            return;
        }

        const segments = createBondLines(fromAtom, toAtom, bond.order);
        segments.forEach((segment, segmentIndex) => {
            renderedLines.push({
                key: `${index}-${segmentIndex}`,
                ...segment,
            });
        });
    });

    const lonePairDots = [];
    normalizedAtoms.forEach((atom) => {
        const neighbors = (adjacency.get(atom.atomId) ?? [])
            .map((neighbor) => atomById.get(neighbor.atomId))
            .filter((neighbor) => Boolean(neighbor));
        const totalBondOrder = (adjacency.get(atom.atomId) ?? [])
            .reduce((sum, neighbor) => sum + neighbor.order, 0);
        const valence = getValenceElectrons(atom.symbol);
        const lonePairs = calculateLonePairs(valence, totalBondOrder);
        const positions = getLonePairPositions(atom, neighbors, lonePairs);

        positions.forEach((pair) => {
            lonePairDots.push(pair);
        });
    });

    return <div className="h-64 w-full rounded-md border border-gray-200 bg-white p-1">
        <svg viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`} className="h-full w-full" role="img" aria-label="Lewis Dot structure">
            {renderedLines.map((line) => (
                <line
                    key={line.key}
                    x1={line.from.x}
                    y1={line.from.y}
                    x2={line.to.x}
                    y2={line.to.y}
                    stroke="#1F2937"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                />
            ))}

            {normalizedAtoms.map((atom) => (
                <text
                    key={`atom-${atom.atomId}`}
                    x={atom.sx}
                    y={atom.sy}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="14"
                    fontWeight="600"
                    fill="#111827"
                >
                    {atom.symbol}
                </text>
            ))}

            {lonePairDots.flat().map((dot, index) => (
                <circle key={`dot-${index}`} cx={dot.x} cy={dot.y} r="1.5" fill="#111827" />
            ))}
        </svg>
    </div>;
}

export { LewisDotVisualization };