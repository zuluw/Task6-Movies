import { useEffect, useRef, useState } from "react";
import { Download, X } from "lucide-react";
import type { Movie } from "../types/movie";
import { exportTrailersToZip } from "../utils/trailerExporter";
import { MovieTableRow } from "./MovieTableRow";

interface MovieTableProps {
    movies: Movie[];
    loading: boolean;
    page: number;
    resetVersion: number;
}

export function MovieTable({ movies, loading, page, resetVersion }: MovieTableProps) {
    const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
    const [exporting, setExporting] = useState(false);
    const [exportProgress, setExportProgress] = useState({ completed: 0, total: 0 });
    const [exportError, setExportError] = useState("");
    const exportAbortRef = useRef<AbortController | null>(null);

    useEffect(() => {
        setExpandedIndex(null);
        exportAbortRef.current?.abort();
    }, [page, resetVersion]);

    useEffect(() => {
        return () => {
            exportAbortRef.current?.abort();
        };
    }, []);

    const handleToggle = (index: number) => {
        setExpandedIndex((currentIndex) => (currentIndex === index ? null : index));
    };

    const handleCancelExport = () => {
        exportAbortRef.current?.abort();
    };

    const handleExport = async () => {
        if (exporting || movies.length === 0) {
            return;
        }
        const controller = new AbortController();
        exportAbortRef.current = controller;
        setExporting(true);
        setExportError("");
        setExportProgress({ completed: 0, total: movies.length });
        try {
            await exportTrailersToZip(
                movies,
                page,
                (completed, total) => {
                    setExportProgress({ completed, total });
                },
                controller.signal
            );
        } catch (error: unknown) {
            const isAbort = error instanceof DOMException && error.name === "AbortError";
            if (!isAbort) {
                setExportError(error instanceof Error ? error.message : "Failed to export trailers.");
            }
        } finally {
            exportAbortRef.current = null;
            setExporting(false);
        }
    };

    return (
        <section className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 border-b border-zinc-200 bg-white flex flex-wrap items-center justify-between gap-3">
                <span className="text-[13px] text-zinc-600 tabular-nums">
                    Page {page} · {movies.length} items
                </span>

                <div className="flex items-center gap-2">
                    {exporting ? (
                        <>
                            <span className="text-[13px] text-zinc-700 tabular-nums">
                                Exporting {exportProgress.completed} / {exportProgress.total}...
                            </span>
                            <button
                                type="button"
                                onClick={handleCancelExport}
                                className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 text-[13px] font-medium text-zinc-900 cursor-pointer transition-colors duration-150"
                            >
                                <X className="w-3.5 h-3.5" />
                                <span>Cancel</span>
                            </button>
                        </>
                    ) : (
                        <button
                            type="button"
                            disabled={loading || movies.length === 0}
                            onClick={handleExport}
                            title="Export trailers on this page as ZIP"
                            className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed text-[13px] font-medium text-zinc-900 cursor-pointer transition-colors duration-150"
                        >
                            <Download className="w-3.5 h-3.5" />
                            <span>Export ZIP</span>
                        </button>
                    )}
                </div>
            </div>

            {exportError && (
                <p role="alert" className="px-4 py-2 border-b border-rose-200 bg-rose-50 text-[13px] font-medium text-rose-800">
                    {exportError}
                </p>
            )}

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-zinc-200 bg-zinc-50 text-[13px] font-semibold text-zinc-700">
                            <th className="w-10 pl-4 pr-1 py-3" aria-label="Expand" />
                            <th className="w-16 px-3 py-3 whitespace-nowrap">#</th>
                            <th className="px-3 py-3 whitespace-nowrap">Genre</th>
                            <th className="px-3 py-3 whitespace-nowrap">Title</th>
                            <th className="px-3 py-3 whitespace-nowrap">Cast</th>
                            <th className="w-20 px-4 py-3 text-right whitespace-nowrap">Year</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200">
                        {movies.map((movie) => (
                            <MovieTableRow
                                key={movie.index}
                                movie={movie}
                                expanded={expandedIndex === movie.index}
                                onToggle={handleToggle}
                            />
                        ))}
                    </tbody>
                </table>
            </div>

            {loading && movies.length === 0 && (
                <p className="px-4 py-10 text-center text-[13px] text-zinc-600">
                    Loading movies...
                </p>
            )}

            {!loading && movies.length === 0 && (
                <p className="px-4 py-10 text-center text-[13px] text-zinc-600">
                    No movies to display.
                </p>
            )}
        </section>
    );
}
