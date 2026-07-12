'use client';

import { useMemo, useState } from "react";

const ELEMENT_SYMBOLS = [
    "H", "He", "Li", "Be", "B", "C", "N", "O", "F", "Ne",
    "Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar", "K", "Ca",
    "Sc", "Ti", "V", "Cr", "Mn", "Fe", "Co", "Ni", "Cu", "Zn",
    "Ga", "Ge", "As", "Se", "Br", "Kr", "Rb", "Sr", "Y", "Zr",
    "Nb", "Mo", "Tc", "Ru", "Rh", "Pd", "Ag", "Cd", "In", "Sn",
    "Sb", "Te", "I", "Xe", "Cs", "Ba", "La", "Ce", "Pr", "Nd",
    "Pm", "Sm", "Eu", "Gd", "Tb", "Dy", "Ho", "Er", "Tm", "Yb",
    "Lu", "Hf", "Ta", "W", "Re", "Os", "Ir", "Pt", "Au", "Hg",
    "Tl", "Pb", "Bi", "Po", "At", "Rn", "Fr", "Ra", "Ac", "Th",
    "Pa", "U", "Np", "Pu", "Am", "Cm", "Bk", "Cf", "Es", "Fm",
    "Md", "No", "Lr", "Rf", "Db", "Sg", "Bh", "Hs", "Mt", "Ds",
    "Rg", "Cn", "Nh", "Fl", "Mc", "Lv", "Ts", "Og"
];

function normalizeSymbol(rawValue) {
    if (typeof rawValue !== "string") {
        return "";
    }

    const trimmed = rawValue.trim();
    if (trimmed === "") {
        return "";
    }

    return trimmed[0].toUpperCase() + trimmed.slice(1).toLowerCase();
}

function ElementPicker({ value = [], onChange }) {
    const [query, setQuery] = useState("");

    const selectedElements = Array.isArray(value) ? value : [];

    const visibleOptions = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();

        return ELEMENT_SYMBOLS
            .filter((symbol) => !selectedElements.includes(symbol))
            .filter((symbol) => {
                if (normalizedQuery === "") {
                    return true;
                }

                return symbol.toLowerCase().includes(normalizedQuery);
            })
            .slice(0, 10);
    }, [query, selectedElements]);

    function addElement(rawValue) {
        const normalized = normalizeSymbol(rawValue);
        if (normalized === "") {
            return;
        }

        if (!ELEMENT_SYMBOLS.includes(normalized)) {
            return;
        }

        if (selectedElements.includes(normalized)) {
            setQuery("");
            return;
        }

        onChange([...selectedElements, normalized]);
        setQuery("");
    }

    function removeElement(symbol) {
        onChange(selectedElements.filter((current) => current !== symbol));
    }

    function clearAll() {
        onChange([]);
    }

    function onInputKeyDown(event) {
        if (event.key === "Enter" || event.key === ",") {
            event.preventDefault();
            addElement(query);
        }
    }

    return <div className="flex flex-col gap-2">
        <label htmlFor="compound-element-filter" className="text-sm font-medium text-gray-700">Elements</label>

        <div className="flex items-center gap-2">
            <input
                id="compound-element-filter"
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                type="text"
                placeholder="Type an element symbol (e.g. O)"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onInputKeyDown}
                list="compound-element-options"
            />
            <button
                type="button"
                className="rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-700"
                onClick={() => addElement(query)}
            >
                Add
            </button>
            <button
                type="button"
                className="rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-700 disabled:opacity-60"
                onClick={clearAll}
                disabled={selectedElements.length === 0}
            >
                Clear
            </button>
        </div>

        <datalist id="compound-element-options">
            {visibleOptions.map((symbol) => (
                <option key={symbol} value={symbol}>{symbol}</option>
            ))}
        </datalist>

        {selectedElements.length === 0 && (
            <p className="text-xs text-gray-500">No elements selected.</p>
        )}

        {selectedElements.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="Selected elements">
                {selectedElements.map((symbol) => (
                    <li key={symbol} className="flex items-center gap-1 rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-800">
                        <span>{symbol}</span>
                        <button
                            type="button"
                            className="rounded px-1 text-blue-700 hover:bg-blue-200"
                            onClick={() => removeElement(symbol)}
                            aria-label={`Remove ${symbol}`}
                        >
                            x
                        </button>
                    </li>
                ))}
            </ul>
        )}
    </div>;
}

export { ELEMENT_SYMBOLS, ElementPicker };
