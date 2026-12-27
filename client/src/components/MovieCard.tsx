import { useState } from "react";
import { ChevronDown, ChevronUp, Star, ThumbsUp } from "lucide-react";
import type { Movie } from "../types/movie";
import { TrailerPlayer } from "./TrailerPlayer";
import { SeriesSeasonsPanel } from "./SeriesSeasonsPanel";

interface MovieCardProps {
    movie: Movie;
}

export function MovieCard({ movie }: MovieCardProps) {
    const [expanded, setExpanded] = useState(false);
    return (
        <article className="bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col">
            <div className="p-3 pb-0">
                <TrailerPlayer script={movie.trailer} title={movie.title} />
            </div>

            <div className="p-4 flex flex-col gap-2.5 flex-1">
                <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-semibold text-zinc-900 leading-snug">
                        {movie.title}
                    </h3>
                    <span className="text-[13px] text-zinc-600 tabular-nums shrink-0">
                        #{movie.index}
                    </span>
                </div>

                <p className="text-[13px] text-zinc-600 tabular-nums">
                    {[
                        movie.isSeries ? `Series · ${movie.seasons.length}S` : "",
                        movie.genre,
                        String(movie.year),
                        `${movie.durationMinutes} min`,
                        movie.ageRating
                    ].filter(Boolean).join(" · ")}
                </p>

                <p className="text-sm text-zinc-700 line-clamp-2">
                    {movie.actors.join(", ")}
                </p>

                <div className="mt-auto pt-2">
                    <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={() => setExpanded((previousState) => !previousState)}
                        className="inline-flex items-center gap-1 text-[13px] font-medium text-zinc-900 hover:text-zinc-700 cursor-pointer transition-colors duration-150"
                    >
                        <span>{expanded ? "Hide details" : "Show details"}</span>
                        {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                </div>

                {expanded && (
                    <div className="pt-3 mt-1 border-t border-zinc-200 space-y-3">
                        <div className="flex items-center gap-4 text-[13px] font-medium text-zinc-900 tabular-nums">
                            <span className="inline-flex items-center gap-1.5">
                                <ThumbsUp className="w-4 h-4 text-zinc-600" />
                                <span>{movie.likes}</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <Star className="w-4 h-4 text-zinc-600" />
                                <span>{movie.rating.toFixed(1)}</span>
                            </span>
                        </div>

                        <p className="text-sm text-zinc-700">
                            <span className="font-medium text-zinc-900">Director: </span>
                            {movie.director}
                        </p>

                        <p className="text-sm text-zinc-700 leading-relaxed">
                            {movie.synopsis}
                        </p>

                        {movie.isSeries && <SeriesSeasonsPanel seasons={movie.seasons} />}

                        <div className="pt-2 border-t border-zinc-200 space-y-2">
                            <h4 className="text-[13px] font-semibold text-zinc-900 tabular-nums">
                                Reviews ({movie.reviews.length})
                            </h4>
                            {movie.reviews.length === 0 ? (
                                <p className="text-[13px] text-zinc-600">No reviews.</p>
                            ) : (
                                <ul className="divide-y divide-zinc-200">
                                    {movie.reviews.map((review, index) => (
                                        <li key={`${movie.index}-${index}`} className="py-2 first:pt-0 last:pb-0 space-y-0.5">
                                            <p className="text-sm text-zinc-800">{review.text}</p>
                                            <p className="text-[13px] text-zinc-600">
                                                {review.author}, {review.organization}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </article>
    );
}
