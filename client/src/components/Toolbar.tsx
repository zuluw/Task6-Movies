import { LayoutGrid, Shuffle, Table2 } from "lucide-react";
import type { LocaleOption, ViewMode } from "../types/movie";

interface ToolbarProps {
    locales: LocaleOption[];
    locale: string;
    seed: string;
    likes: number;
    reviews: number;
    viewMode: ViewMode;
    validationError: string;
    onLocaleChange: (locale: string) => void;
    onSeedChange: (seed: string) => void;
    onRandomizeSeed: () => void;
    onLikesChange: (likes: number) => void;
    onReviewsChange: (reviews: number) => void;
    onViewModeChange: (mode: ViewMode) => void;
}

export function Toolbar({
    locales,
    locale,
    seed,
    likes,
    reviews,
    viewMode,
    validationError,
    onLocaleChange,
    onSeedChange,
    onRandomizeSeed,
    onLikesChange,
    onReviewsChange,
    onViewModeChange
}: ToolbarProps) {
    const activeTabClasses = "bg-zinc-900 text-white";
    const inactiveTabClasses = "bg-white text-zinc-700 hover:bg-zinc-100";
    return (
        <section className="bg-white border border-zinc-200 rounded-xl px-4 py-3">
            <div className="flex flex-wrap lg:flex-nowrap items-end gap-4">
                <div className="flex flex-col gap-1 min-w-[155px] flex-1 lg:flex-none">
                    <label htmlFor="localeSelect" className="text-[13px] font-medium text-zinc-700">
                        Language
                    </label>
                    <select
                        id="localeSelect"
                        value={locale}
                        onChange={(event) => onLocaleChange(event.target.value)}
                        className="h-9 bg-white border border-zinc-300 rounded-lg px-2.5 text-[13px] text-zinc-900 focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                    >
                        {locales.length === 0 ? (
                            <option value={locale}>{locale}</option>
                        ) : (
                            locales.map((option) => (
                                <option key={option.code} value={option.code}>
                                    {option.displayName}
                                </option>
                            ))
                        )}
                    </select>
                </div>

                <div className="flex flex-col gap-1 min-w-[190px] flex-1 lg:flex-none lg:w-56">
                    <label htmlFor="seedInput" className="text-[13px] font-medium text-zinc-700">
                        Seed
                    </label>
                    <div className="flex items-center">
                        <input
                            id="seedInput"
                            type="text"
                            inputMode="numeric"
                            value={seed}
                            onChange={(event) => onSeedChange(event.target.value)}
                            className="h-9 w-full bg-white border border-zinc-300 rounded-l-lg px-2.5 text-[13px] text-zinc-900 tabular-nums focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                        />
                        <button
                            type="button"
                            onClick={onRandomizeSeed}
                            title="Generate random seed"
                            aria-label="Generate random seed"
                            className="h-9 px-2.5 bg-zinc-50 hover:bg-zinc-100 border border-l-0 border-zinc-300 rounded-r-lg text-zinc-700 hover:text-zinc-900 cursor-pointer transition-colors duration-150"
                        >
                            <Shuffle className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                <div className="flex flex-col gap-1 min-w-[170px] flex-1">
                    <div className="flex items-center justify-between text-[13px]">
                        <label htmlFor="likesRange" className="font-medium text-zinc-700">
                            Likes
                        </label>
                        <span className="font-medium text-zinc-900 tabular-nums">{likes.toFixed(1)}</span>
                    </div>
                    <div className="h-9 flex items-center">
                        <input
                            id="likesRange"
                            type="range"
                            min={0}
                            max={10}
                            step={0.1}
                            value={likes}
                            onChange={(event) => onLikesChange(Number(event.target.value))}
                            className="w-full accent-zinc-900 cursor-pointer"
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-1 w-28">
                    <label htmlFor="reviewsInput" className="text-[13px] font-medium text-zinc-700">
                        Reviews
                    </label>
                    <input
                        id="reviewsInput"
                        type="number"
                        min={0}
                        max={10}
                        step={0.1}
                        value={reviews}
                        onChange={(event) => onReviewsChange(Number(event.target.value))}
                        className="h-9 w-full bg-white border border-zinc-300 rounded-lg px-2.5 text-[13px] text-zinc-900 tabular-nums focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                    />
                </div>

                <div
                    role="tablist"
                    aria-label="View mode"
                    className="inline-flex h-9 rounded-lg border border-zinc-300 overflow-hidden shrink-0 lg:ml-auto"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={viewMode === "table"}
                        title="Table view"
                        aria-label="Table view"
                        onClick={() => onViewModeChange("table")}
                        className={`px-3 inline-flex items-center gap-1.5 text-[13px] font-medium cursor-pointer transition-colors duration-150 ${viewMode === "table" ? activeTabClasses : inactiveTabClasses
                            }`}
                    >
                        <Table2 className="w-4 h-4" />
                        <span>Table</span>
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={viewMode === "gallery"}
                        title="Gallery view"
                        aria-label="Gallery view"
                        onClick={() => onViewModeChange("gallery")}
                        className={`px-3 border-l border-zinc-300 inline-flex items-center gap-1.5 text-[13px] font-medium cursor-pointer transition-colors duration-150 ${viewMode === "gallery" ? activeTabClasses : inactiveTabClasses
                            }`}
                    >
                        <LayoutGrid className="w-4 h-4" />
                        <span>Gallery</span>
                    </button>
                </div>
            </div>

            {validationError && (
                <p role="alert" className="mt-2.5 text-[13px] text-rose-700 font-medium">
                    {validationError}
                </p>
            )}
        </section>
    );
}
