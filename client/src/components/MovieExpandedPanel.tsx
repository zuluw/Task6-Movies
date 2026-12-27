import { Star, ThumbsUp } from "lucide-react";
import type { Movie } from "../types/movie";
import { TrailerPlayer } from "./TrailerPlayer";
import { SeriesSeasonsPanel } from "./SeriesSeasonsPanel";

interface MovieExpandedPanelProps {
    movie: Movie;
}

export function MovieExpandedPanel({ movie }: MovieExpandedPanelProps) {
    return (
        <div className="bg-zinc-50 px-4 sm:px-6 py-5 border-t border-zinc-200">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-3">
                    <TrailerPlayer script={movie.trailer} title={movie.title} />
                    <div className="flex items-center gap-5 text-[13px] text-zinc-700 tabular-nums">
                        <span className="inline-flex items-center gap-1.5 font-medium text-zinc-900">
                            <ThumbsUp className="w-4 h-4 text-zinc-600" />
                            <span>{movie.likes}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-medium text-zinc-900">
                            <Star className="w-4 h-4 text-zinc-600" />
                            <span>{movie.rating.toFixed(1)}</span>
                        </span>
                        <span className="text-zinc-600">{movie.durationMinutes} min</span>
                        <span className="text-zinc-600">{movie.ageRating}</span>
                    </div>
                </div>

                <div className="lg:col-span-7 space-y-4">
                    <div className="space-y-1">
                        <h3 className="text-base font-semibold text-zinc-900">
                            {movie.title}
                        </h3>
                        <p className="text-[13px] text-zinc-600 tabular-nums">
                            {[
                                movie.isSeries ? `Series (${movie.seasons.length} seasons)` : "Movie",
                                movie.badge,
                                String(movie.year),
                                movie.genre
                            ].filter(Boolean).join(" · ")}
                        </p>
                    </div>

                    <div className="space-y-1 text-sm text-zinc-700">
                        <p>
                            <span className="font-medium text-zinc-900">Cast: </span>
                            {movie.actors.join(", ")}
                        </p>
                        <p>
                            <span className="font-medium text-zinc-900">Director: </span>
                            {movie.director}
                        </p>
                    </div>

                    <p className="text-sm text-zinc-700 leading-relaxed max-w-[65ch]">
                        {movie.synopsis}
                    </p>

                    {movie.isSeries && <SeriesSeasonsPanel seasons={movie.seasons} />}

                    <div className="pt-3 border-t border-zinc-200 space-y-3">
                        <h4 className="text-[13px] font-semibold text-zinc-900 tabular-nums">
                            Reviews ({movie.reviews.length})
                        </h4>
                        {movie.reviews.length === 0 ? (
                            <p className="text-[13px] text-zinc-600">No reviews.</p>
                        ) : (
                            <ul className="divide-y divide-zinc-200">
                                {movie.reviews.map((review, index) => (
                                    <li key={`${movie.index}-${index}`} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                                        <p className="text-sm text-zinc-800 max-w-[65ch]">{review.text}</p>
                                        <p className="text-[13px] text-zinc-600">
                                            {review.author}, {review.organization}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
