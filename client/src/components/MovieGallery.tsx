import { useEffect, useRef } from "react";
import type { Movie } from "../types/movie";
import { MovieCard } from "./MovieCard";

const IntersectionRootMargin = "240px";

interface MovieGalleryProps {
    movies: Movie[];
    loading: boolean;
    loadingMore: boolean;
    onLoadMore: () => void;
}

export function MovieGallery({ movies, loading, loadingMore, onLoadMore }: MovieGalleryProps) {
    const sentinelRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const sentinel = sentinelRef.current;
        if (!sentinel) {
            return;
        }
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    onLoadMore();
                }
            },
            { rootMargin: IntersectionRootMargin }
        );
        observer.observe(sentinel);
        return () => {
            observer.disconnect();
        };
    }, [onLoadMore]);

    if (loading && movies.length === 0) {
        return (
            <p className="py-12 text-center text-[13px] text-zinc-600">
                Loading movies...
            </p>
        );
    }

    if (!loading && movies.length === 0) {
        return (
            <p className="py-12 text-center text-[13px] text-zinc-600">
                No movies to display.
            </p>
        );
    }

    return (
        <section className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {movies.map((movie) => (
                    <MovieCard key={movie.index} movie={movie} />
                ))}
            </div>

            <div ref={sentinelRef} className="py-4 text-center text-[13px] text-zinc-600">
                {loadingMore ? "Loading more movies..." : ""}
            </div>
        </section>
    );
}
