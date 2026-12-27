import { useEffect } from "react";
import { Film } from "lucide-react";
import { MovieGallery } from "./components/MovieGallery";
import { MovieTable } from "./components/MovieTable";
import { Pagination } from "./components/Pagination";
import { Toolbar } from "./components/Toolbar";
import { useMovies } from "./hooks/useMovies";

export default function App() {
    const state = useMovies();

    useEffect(() => {
        if (state.viewMode === "gallery") {
            window.scrollTo({ top: 0 });
        }
    }, [state.resetVersion, state.viewMode]);

    return (
        <div className="min-h-screen bg-zinc-50 text-zinc-900">
            <header className="bg-white border-b border-zinc-200 px-4 sm:px-8 py-3">
                <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 whitespace-nowrap">
                        <Film className="w-5 h-5 text-zinc-900" />
                        <span className="text-lg font-semibold tracking-tight text-zinc-900">
                            Movies
                        </span>
                    </div>
                    {state.viewMode === "gallery" && (
                        <span className="text-[13px] text-zinc-600 tabular-nums hidden sm:inline">
                            {state.movies.length} loaded
                        </span>
                    )}
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-4 sm:px-8 py-6 space-y-4">
                <Toolbar
                    locales={state.locales}
                    locale={state.locale}
                    seed={state.seed}
                    likes={state.likes}
                    reviews={state.reviews}
                    viewMode={state.viewMode}
                    validationError={state.validationError}
                    onLocaleChange={state.setLocale}
                    onSeedChange={state.setSeed}
                    onRandomizeSeed={state.randomizeSeed}
                    onLikesChange={state.setLikes}
                    onReviewsChange={state.setReviews}
                    onViewModeChange={state.setViewMode}
                />

                {state.error && (
                    <div
                        role="alert"
                        className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-[13px] font-medium text-rose-800"
                    >
                        {state.error}
                    </div>
                )}

                {state.viewMode === "table" ? (
                    <>
                        <MovieTable
                            movies={state.movies}
                            loading={state.loading}
                            page={state.page}
                            resetVersion={state.resetVersion}
                        />
                        <Pagination currentPage={state.page} onPageChange={state.setPage} />
                    </>
                ) : (
                    <MovieGallery
                        movies={state.movies}
                        loading={state.loading}
                        loadingMore={state.loadingMore}
                        onLoadMore={state.loadNextPage}
                    />
                )}
            </main>
        </div>
    );
}
