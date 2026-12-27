import { ChevronLeft, ChevronRight } from "lucide-react";

const WindowRadius = 2;

interface PaginationProps {
    currentPage: number;
    onPageChange: (page: number) => void;
}

function buildPageNumbers(currentPage: number): number[] {
    const startPage = Math.max(1, currentPage - WindowRadius);
    const endPage = startPage + WindowRadius * 2;
    const pages: number[] = [];
    for (let page = startPage; page <= endPage; page++) {
        pages.push(page);
    }
    return pages;
}

export function Pagination({ currentPage, onPageChange }: PaginationProps) {
    const pageNumbers = buildPageNumbers(currentPage);
    return (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-1 py-4 tabular-nums">
            <button
                type="button"
                disabled={currentPage <= 1}
                aria-label="Previous page"
                onClick={() => onPageChange(currentPage - 1)}
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors duration-150"
            >
                <ChevronLeft className="w-4 h-4" />
            </button>

            {pageNumbers.map((pageNumber) => {
                const isActive = pageNumber === currentPage;
                return (
                    <button
                        key={pageNumber}
                        type="button"
                        aria-current={isActive ? "page" : undefined}
                        onClick={() => onPageChange(pageNumber)}
                        className={`h-9 min-w-9 px-2.5 inline-flex items-center justify-center rounded-lg border text-[13px] font-medium cursor-pointer transition-colors duration-150 ${isActive
                                ? "border-zinc-900 bg-zinc-900 text-white"
                                : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100"
                            }`}
                    >
                        {pageNumber}
                    </button>
                );
            })}

            <button
                type="button"
                aria-label="Next page"
                onClick={() => onPageChange(currentPage + 1)}
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 cursor-pointer transition-colors duration-150"
            >
                <ChevronRight className="w-4 h-4" />
            </button>
        </nav>
    );
}
