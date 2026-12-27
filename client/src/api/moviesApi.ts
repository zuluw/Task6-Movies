import type { LocaleOption, MoviePage, MoviesQuery } from "../types/movie";

const LocalesEndpoint = "/api/locales";
const MoviesEndpoint = "/api/movies";

interface ErrorPayload {
    message?: string;
    errors?: Record<string, string[]>;
}

async function readErrorMessage(response: Response): Promise<string> {
    try {
        const payload = (await response.json()) as ErrorPayload;
        if (payload.message) {
            return payload.message;
        }
        if (payload.errors) {
            const messages = Object.values(payload.errors).flat();
            if (messages.length > 0) {
                return messages[0];
            }
        }
    } catch {
        return `Request failed with status ${response.status}.`;
    }
    return `Request failed with status ${response.status}.`;
}

export async function fetchLocales(signal?: AbortSignal): Promise<LocaleOption[]> {
    const response = await fetch(LocalesEndpoint, { signal });
    if (!response.ok) {
        throw new Error(await readErrorMessage(response));
    }
    return (await response.json()) as LocaleOption[];
}

export async function fetchMovies(query: MoviesQuery, signal?: AbortSignal): Promise<MoviePage> {
    const parameters = new URLSearchParams({
        locale: query.locale,
        seed: query.seed,
        page: String(query.page),
        likes: String(query.likes),
        reviews: String(query.reviews)
    });
    const response = await fetch(`${MoviesEndpoint}?${parameters.toString()}`, { signal });
    if (!response.ok) {
        throw new Error(await readErrorMessage(response));
    }
    return (await response.json()) as MoviePage;
}
