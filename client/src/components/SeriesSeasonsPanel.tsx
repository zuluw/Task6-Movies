import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { Season } from "../types/movie";

interface SeriesSeasonsPanelProps {
    seasons: Season[];
}

export function SeriesSeasonsPanel({ seasons }: SeriesSeasonsPanelProps) {
    const [openSeasonNumber, setOpenSeasonNumber] = useState<number | null>(seasons[0]?.number ?? null);
    if (seasons.length === 0) {
        return null;
    }
    const handleToggle = (seasonNumber: number) => {
        setOpenSeasonNumber((currentNumber) => (currentNumber === seasonNumber ? null : seasonNumber));
    };
    return (
        <div className="pt-3 border-t border-zinc-200 space-y-2">
            <h4 className="text-[13px] font-semibold text-zinc-900 tabular-nums">
                Seasons ({seasons.length})
            </h4>
            <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-lg bg-white overflow-hidden">
                {seasons.map((season) => {
                    const isOpen = openSeasonNumber === season.number;
                    return (
                        <div key={season.number}>
                            <button
                                type="button"
                                aria-expanded={isOpen}
                                onClick={() => handleToggle(season.number)}
                                className="w-full px-3 py-2 flex items-center justify-between text-[13px] font-medium text-zinc-900 hover:bg-zinc-50 cursor-pointer transition-colors duration-150 tabular-nums"
                            >
                                <span className="inline-flex items-center gap-1.5">
                                    {isOpen ? <ChevronDown className="w-4 h-4 text-zinc-500" /> : <ChevronRight className="w-4 h-4 text-zinc-500" />}
                                    <span>Season {season.number}</span>
                                </span>
                                <span className="text-zinc-600 font-normal">
                                    {season.episodes.length} episodes
                                </span>
                            </button>
                            {isOpen && (
                                <ul className="px-3 pb-2.5 pt-1 bg-zinc-50 divide-y divide-zinc-200/80 text-[13px] tabular-nums">
                                    {season.episodes.map((episode) => (
                                        <li key={episode.number} className="py-1.5 flex items-center justify-between gap-3">
                                            <span className="text-zinc-800 truncate">
                                                <span className="text-zinc-500 mr-1.5">E{episode.number}</span>
                                                {episode.title}
                                            </span>
                                            <span className="text-zinc-600 shrink-0">{episode.durationMinutes} min</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
