import { useCallback, useEffect, useState } from "react";
import { fetchLocales, fetchMovies } from "../api/moviesApi";
import type { LocaleOption, Movie, MoviesQuery, ViewMode } from "../types/movie";

const DefaultLocale = "en-US";
const DefaultSeed = "58933423";
const DefaultLikes = 2.3;
const DefaultReviews = 2.0;
const FirstPage = 1;
const MinimumScore = 0;
const MaximumScore = 10;
const MaximumSeedValue = 9223372036854775807n;
const RequestDebounceMilliseconds = 150;
const HighWordMask = 0x3fffffff;
const HighWordShift = 32n;
const DigitPattern = /^\d+$/;

function createRandomSeed(): string {
    const values = new Uint32Array(2);
    crypto.getRandomValues(values);
    const highBits = BigInt(values[0] & HighWordMask);
    const lowBits = BigInt(values[1]);
    return ((highBits << HighWordShift) | lowBits).toString();
}

function validateSeed(seedText: string): string {
    const trimmed = seedText.trim();
    if (!trimmed) {
        return "Seed is required.";
    }
    if (!DigitPattern.test(trimmed)) {
        return "Seed must contain only digits.";
    }
    const numericSeed = BigInt(trimmed);
    if (numericSeed > MaximumSeedValue) {
        return "Seed exceeds the maximum allowed 64-bit value.";
    }
    return "";
}

function clampAverage(value: number): number {
    if (Number.isNaN(value)) {
        return MinimumScore;
    }
    return Math.min(MaximumScore, Math.max(MinimumScore, Math.round(value * 10) / 10));
}

function isAbortError(error: unknown): boolean {
    return error instanceof DOMException && error.name === "AbortError";
}

export function useMovies() {
    const [locales, setLocales] = useState<LocaleOption[]>([]);
    const [locale, setLocaleState] = useState(DefaultLocale);
    const [seed, setSeedState] = useState(DefaultSeed);
    const [likes, setLikesState] = useState(DefaultLikes);
    const [reviews, setReviewsState] = useState(DefaultReviews);
    const [page, setPageState] = useState(FirstPage);
    const [viewMode, setViewModeState] = useState<ViewMode>("table");
    const [movies, setMovies] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState("");
    const [validationError, setValidationError] = useState("");
    const [resetVersion, setResetVersion] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        fetchLocales(controller.signal)
            .then((items) => {
                setLocales(items);
            })
            .catch((fetchError: unknown) => {
                if (!isAbortError(fetchError)) {
                    setError(fetchError instanceof Error ? fetchError.message : "Failed to load locales.");
                }
            });
        return () => {
            controller.abort();
        };
    }, []);

    useEffect(() => {
        const seedError = validateSeed(seed);
        setValidationError(seedError);
        if (seedError) {
            setLoading(false);
            setLoadingMore(false);
            return;
        }
        const controller = new AbortController();
        const isAppending = viewMode === "gallery" && page > FirstPage;
        const timerId = window.setTimeout(() => {
            if (isAppending) {
                setLoadingMore(true);
            } else {
                setLoading(true);
            }
            setError("");
            const query: MoviesQuery = {
                locale,
                seed: seed.trim(),
                page,
                likes,
                reviews
            };
            fetchMovies(query, controller.signal)
                .then((result) => {
                    setMovies((previousMovies) => (isAppending ? [...previousMovies, ...result.movies] : result.movies));
                })
                .catch((fetchError: unknown) => {
                    if (!isAbortError(fetchError)) {
                        setError(fetchError instanceof Error ? fetchError.message : "Failed to load movies.");
                    }
                })
                .finally(() => {
                    if (!controller.signal.aborted) {
                        setLoading(false);
                        setLoadingMore(false);
                    }
                });
        }, RequestDebounceMilliseconds);
        return () => {
            window.clearTimeout(timerId);
            controller.abort();
        };
    }, [locale, seed, page, likes, reviews, viewMode]);

    const resetToFirstPage = useCallback(() => {
        setPageState(FirstPage);
        setResetVersion((previousVersion) => previousVersion + 1);
    }, []);

    const setLocale = useCallback((nextLocale: string) => {
        setLocaleState(nextLocale);
        resetToFirstPage();
    }, [resetToFirstPage]);

    const setSeed = useCallback((nextSeed: string) => {
        setSeedState(nextSeed);
        resetToFirstPage();
    }, [resetToFirstPage]);

    const randomizeSeed = useCallback(() => {
        setSeedState(createRandomSeed());
        resetToFirstPage();
    }, [resetToFirstPage]);

    const setLikes = useCallback((nextLikes: number) => {
        setLikesState(clampAverage(nextLikes));
        resetToFirstPage();
    }, [resetToFirstPage]);

    const setReviews = useCallback((nextReviews: number) => {
        setReviewsState(clampAverage(nextReviews));
        resetToFirstPage();
    }, [resetToFirstPage]);

    const setViewMode = useCallback((nextMode: ViewMode) => {
        if (nextMode === viewMode) {
            return;
        }
        setMovies([]);
        setViewModeState(nextMode);
        resetToFirstPage();
    }, [viewMode, resetToFirstPage]);

    const setPage = useCallback((nextPage: number) => {
        if (nextPage < FirstPage) {
            return;
        }
        setPageState(nextPage);
    }, []);

    const loadNextPage = useCallback(() => {
        if (loading || loadingMore || validationError) {
            return;
        }
        setPageState((previousPage) => previousPage + 1);
    }, [loading, loadingMore, validationError]);

    return {
        locales,
        locale,
        seed,
        likes,
        reviews,
        page,
        viewMode,
        movies,
        loading,
        loadingMore,
        error,
        validationError,
        resetVersion,
        setLocale,
        setSeed,
        randomizeSeed,
        setLikes,
        setReviews,
        setViewMode,
        setPage,
        loadNextPage
    };
}
