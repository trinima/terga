'use client';

function digitsOnly(value) {
    return /^\d*$/.test(value);
}

function normalizeYear(value) {
    if (value === "") {
        return null;
    }

    const parsed = Number(value);
    if (!Number.isInteger(parsed)) {
        return null;
    }

    return parsed;
}

function blockInvalidNumberKeys(event) {
    if (["e", "E", "+", "-", "."].includes(event.key)) {
        event.preventDefault();
    }
}

function YearRangeFilter({
    yearFrom = "",
    yearTo = "",
    onYearFromChange,
    onYearToChange,
}) {
    const normalizedFrom = normalizeYear(yearFrom);
    const normalizedTo = normalizeYear(yearTo);
    const hasRangeError =
        normalizedFrom !== null &&
        normalizedTo !== null &&
        normalizedFrom > normalizedTo;

    function handleFromChange(event) {
        const nextValue = event.target.value;
        if (!digitsOnly(nextValue)) {
            return;
        }

        onYearFromChange(nextValue);
    }

    function handleToChange(event) {
        const nextValue = event.target.value;
        if (!digitsOnly(nextValue)) {
            return;
        }

        onYearToChange(nextValue);
    }

    return <div className="space-y-2">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
                <label htmlFor="compound-year-from" className="text-sm font-medium text-gray-700">From Year</label>
                <input
                    id="compound-year-from"
                    className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                    type="number"
                    inputMode="numeric"
                    placeholder="e.g. 1900"
                    value={yearFrom}
                    onChange={handleFromChange}
                    onKeyDown={blockInvalidNumberKeys}
                    aria-invalid={hasRangeError}
                />
            </div>
            <div className="flex flex-col gap-2">
                <label htmlFor="compound-year-to" className="text-sm font-medium text-gray-700">To Year</label>
                <input
                    id="compound-year-to"
                    className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                    type="number"
                    inputMode="numeric"
                    placeholder="e.g. 2026"
                    value={yearTo}
                    onChange={handleToChange}
                    onKeyDown={blockInvalidNumberKeys}
                    aria-invalid={hasRangeError}
                />
            </div>
        </div>

        {hasRangeError && (
            <p className="text-xs text-red-600" role="alert">
                From Year must be less than or equal to To Year.
            </p>
        )}
    </div>;
}

export { YearRangeFilter };
