'use client';

import { useEffect, useRef } from "react";
import { getRepositoryErrorMessage } from "../utils/repositoryErrorMessage";
import { BallAndStickVisualization } from "../visualizations/ballAndStick";
import { CpkVisualization } from "../visualizations/cpk";
import { LewisDotVisualization } from "../visualizations/lewisDot";

/**
 * @param {{
 *   compound: import('../models/compound').Compound | null,
 *   isLoading: boolean,
 *   error: import('../repositories/errors/repositoryError').RepositoryError | null,
 *   onClose: () => void,
 *   BallAndStickComponent?: React.ComponentType<{ compound: import('../models/compound').Compound | null }>,
 *   CpkComponent?: React.ComponentType<{ compound: import('../models/compound').Compound | null }>,
 *   LewisDotComponent?: React.ComponentType<{ compound: import('../models/compound').Compound | null }>,
 * }} props
 */
function CompoundDetailPanel({
    compound,
    isLoading,
    error,
    onClose,
    BallAndStickComponent = BallAndStickVisualization,
    CpkComponent = CpkVisualization,
    LewisDotComponent = LewisDotVisualization,
}) {
    const closeButtonRef = useRef(null);

    useEffect(() => {
        closeButtonRef.current?.focus();
    }, []);

    useEffect(() => {
        function handleKeyDown(event) {
            if (event.key === "Escape" && typeof onClose === "function") {
                onClose();
            }
        }

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    const elements = Array.isArray(compound?.elements) ? compound.elements : [];
    const discoveryYear = Number.isInteger(compound?.discoveryYear)
        ? compound.discoveryYear
        : "Unknown";
    const errorMessage = getRepositoryErrorMessage(error, { scope: "detail" });
    const shouldShowLoadingState = !errorMessage && isLoading;
    const shouldShowErrorState = Boolean(errorMessage);

    return <section aria-labelledby="compound-detail-heading" className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <button
            ref={closeButtonRef}
            type="button"
            className="text-sm font-medium text-blue-700 hover:text-blue-800"
            onClick={onClose}
            aria-label="Close compound detail"
        >
            Back to results
        </button>

        <div className="mt-4 border-b border-gray-200 pb-3">
            <h2 id="compound-detail-heading" className="text-2xl font-semibold text-gray-900">{compound?.name ?? "Compound details"}</h2>
            <p className="mt-2 text-sm text-gray-600">Formula: {compound?.molecularFormula ?? "Unknown"}</p>
            <p className="text-sm text-gray-600">Discovery Year: {discoveryYear}</p>
            <p className="mt-1 text-sm text-gray-600">
                Elements: {elements.length > 0
                    ? elements.map((element) => `${element.name} (${element.symbol})`).join(", ")
                    : "Unknown"}
            </p>
        </div>

        <div className="mt-4" aria-live="polite">
            {shouldShowErrorState && <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {errorMessage}
            </div>}

            {shouldShowLoadingState && <div className="space-y-3 rounded-md border border-gray-200 bg-gray-50 p-4" role="status" aria-label="Loading compound details">
                <div className="h-4 w-48 animate-pulse rounded bg-gray-200" />
                <div className="h-3 w-36 animate-pulse rounded bg-gray-200" />
                <div className="h-3 w-52 animate-pulse rounded bg-gray-200" />
            </div>}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <section>
                <h3 className="mb-2 text-sm font-semibold text-gray-700">3D Ball-and-Stick</h3>
                {shouldShowLoadingState && <div className="flex h-64 items-center justify-center rounded-md border border-gray-200 bg-gray-50 text-sm text-gray-500">
                    Loading 3D Ball-and-Stick...
                </div>}
                {shouldShowErrorState && <div className="flex h-64 items-center justify-center rounded-md border border-gray-200 bg-gray-50 text-sm text-gray-500">
                    3D Ball-and-Stick unavailable.
                </div>}
                {!shouldShowLoadingState && !shouldShowErrorState && <BallAndStickComponent compound={compound} />}
            </section>

            <section>
                <h3 className="mb-2 text-sm font-semibold text-gray-700">CPK (space-fill)</h3>
                {shouldShowLoadingState && <div className="flex h-64 items-center justify-center rounded-md border border-gray-200 bg-gray-50 text-sm text-gray-500">
                    Loading CPK view...
                </div>}
                {shouldShowErrorState && <div className="flex h-64 items-center justify-center rounded-md border border-gray-200 bg-gray-50 text-sm text-gray-500">
                    CPK view unavailable.
                </div>}
                {!shouldShowLoadingState && !shouldShowErrorState && <CpkComponent compound={compound} />}
            </section>

            <section>
                <h3 className="mb-2 text-sm font-semibold text-gray-700">Lewis Dot</h3>
                {shouldShowLoadingState && <div className="flex h-64 items-center justify-center rounded-md border border-gray-200 bg-gray-50 text-sm text-gray-500">
                    Loading Lewis Dot view...
                </div>}
                {shouldShowErrorState && <div className="flex h-64 items-center justify-center rounded-md border border-gray-200 bg-gray-50 text-sm text-gray-500">
                    Lewis Dot view unavailable.
                </div>}
                {!shouldShowLoadingState && !shouldShowErrorState && <LewisDotComponent compound={compound} />}
            </section>
        </div>
    </section>;
}

export { CompoundDetailPanel };