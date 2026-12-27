import { ChevronDown, ChevronRight } from "lucide-react";
import type { Movie } from "../types/movie";
import { MovieExpandedPanel } from "./MovieExpandedPanel";

const TableColumnCount = 6;

interface MovieTableRowProps {
    movie: Movie;
    expanded: boolean;
    onToggle: (index: number) => void;
}

export function MovieTableRow({ movie, expanded, onToggle }: MovieTableRowProps) {
    return (
        <>
            <tr
                onClick={() => onToggle(movie.index)}
                className={`cursor-pointer transition-colors duration-150 ${expanded ? "bg-zinc-100/80" : "bg-white hover:bg-zinc-50"
                    }`}
            >
                <td className="w-10 pl-4 pr-1 py-3 text-zinc-500">
                    <button
                        type="button"
                        aria-expanded={expanded}
                        aria-label={expanded ? "Collapse details" : "Expand details"}
                        onClick={(event) => {
                            event.stopPropagation();
                            onToggle(movie.index);
                        }}
                        className="p-0.5 rounded hover:bg-zinc-200/70 text-zinc-600 cursor-pointer"
                    >
                        {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                </td>
                <td className="w-16 px-3 py-3 text-sm font-medium text-zinc-700 tabular-nums whitespace-nowrap">
                    {movie.index}
                </td>
                <td className="px-3 py-3 text-sm text-zinc-700 whitespace-nowrap">
                    {movie.genre}
                </td>
                <td className="px-3 py-3 text-sm font-medium text-zinc-900">
                    {movie.title}
                    {movie.isSeries && (
                        <span className="ml-2 text-[13px] font-normal text-zinc-500">
                            Series
                        </span>
                    )}
                </td>
                <td className="px-3 py-3 text-sm text-zinc-700 max-w-md truncate">
                    {movie.actors.join(", ")}
                </td>
                <td className="w-20 px-4 py-3 text-sm text-zinc-700 text-right tabular-nums whitespace-nowrap">
                    {movie.year}
                </td>
            </tr>
            {expanded && (
                <tr>
                    <td colSpan={TableColumnCount} className="p-0">
                        <MovieExpandedPanel movie={movie} />
                    </td>
                </tr>
            )}
        </>
    );
}
