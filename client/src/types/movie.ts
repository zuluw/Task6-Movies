export interface LocaleOption {
    code: string;
    displayName: string;
}

export interface Review {
    author: string;
    organization: string;
    text: string;
}

export interface TrailerScene {
    videoUrl: string;
    startTimeSeconds: number;
    durationSeconds: number;
    playbackRate: number;
    zoomStart: number;
    zoomEnd: number;
    colorFilter: string;
    transitionType: string;
}

export interface TrailerTitleCard {
    text: string;
    startTimeSeconds: number;
    durationSeconds: number;
    animationStyle: string;
    textStyle: string;
}

export interface TrailerScript {
    totalDurationSeconds: number;
    audioMood: string;
    tempoBeatsPerMinute: number;
    baseFrequencyHertz: number;
    colorAccentHex: string;
    scenes: TrailerScene[];
    titleCards: TrailerTitleCard[];
}

export interface Movie {
    index: number;
    title: string;
    genre: string;
    actors: string[];
    director: string;
    year: number;
    durationMinutes: number;
    ageRating: string;
    rating: number;
    badge: string;
    synopsis: string;
    likes: number;
    reviews: Review[];
    trailer: TrailerScript;
    isSeries: boolean;
    seasons: Season[];
}

export interface MoviePage {
    locale: string;
    seed: string;
    page: number;
    pageSize: number;
    movies: Movie[];
}

export interface MoviesQuery {
    locale: string;
    seed: string;
    page: number;
    likes: number;
    reviews: number;
}

export interface Episode {
    number: number;
    title: string;
    durationMinutes: number;
}

export interface Season {
    number: number;
    episodes: Episode[];
}

export type ViewMode = "table" | "gallery";
