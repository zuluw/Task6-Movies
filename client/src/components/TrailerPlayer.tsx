import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Square } from "lucide-react";
import type { TrailerScript } from "../types/movie";
import { startTrailerAudio, type TrailerAudioHandle } from "../utils/trailerAudio";
import { renderPosterFrame, startTrailerPlayback, type TrailerPlaybackHandle } from "../utils/trailerRenderer";

const CanvasWidth = 640;
const CanvasHeight = 360;

interface TrailerPlayerProps {
    script: TrailerScript;
    title: string;
}

export function TrailerPlayer({ script, title }: TrailerPlayerProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const playbackRef = useRef<TrailerPlaybackHandle | null>(null);
    const audioRef = useRef<TrailerAudioHandle | null>(null);
    const [playing, setPlaying] = useState(false);
    const [progress, setProgress] = useState(0);

    const stopPlayback = useCallback(() => {
        playbackRef.current?.stop();
        playbackRef.current = null;
        audioRef.current?.stop();
        audioRef.current = null;
        setPlaying(false);
        setProgress(0);
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || playing) {
            return;
        }
        return renderPosterFrame(canvas, script, title);
    }, [script, title, playing]);

    useEffect(() => {
        return () => {
            stopPlayback();
        };
    }, [stopPlayback, script, title]);

    const handlePlay = () => {
        const canvas = canvasRef.current;
        if (!canvas) {
            return;
        }
        stopPlayback();
        setPlaying(true);
        setProgress(0);
        audioRef.current = startTrailerAudio(script);
        playbackRef.current = startTrailerPlayback(
            canvas,
            script,
            (nextProgress) => {
                setProgress(nextProgress);
            },
            () => {
                stopPlayback();
            }
        );
    };

    return (
        <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-zinc-950 border border-zinc-200">
            <canvas
                ref={canvasRef}
                width={CanvasWidth}
                height={CanvasHeight}
                className="w-full h-full block"
            />

            {!playing ? (
                <button
                    type="button"
                    onClick={handlePlay}
                    aria-label="Play trailer"
                    title="Play trailer"
                    className="absolute inset-0 flex items-center justify-center bg-black/10 hover:bg-black/20 cursor-pointer transition-colors duration-150"
                >
                    <span className="w-12 h-12 rounded-full bg-white/95 hover:bg-white text-zinc-900 flex items-center justify-center">
                        <Play className="w-5 h-5 ml-0.5 fill-current" />
                    </span>
                </button>
            ) : (
                <>
                    <button
                        type="button"
                        onClick={stopPlayback}
                        aria-label="Stop trailer"
                        title="Stop trailer"
                        className="absolute top-2.5 right-2.5 h-8 w-8 rounded-lg bg-zinc-950/80 hover:bg-zinc-950 text-white flex items-center justify-center cursor-pointer transition-colors duration-150"
                    >
                        <Square className="w-3.5 h-3.5 fill-current" />
                    </button>
                    <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
                        <div
                            className="h-full bg-white"
                            style={{ width: `${Math.min(100, Math.round(progress * 100))}%` }}
                        />
                    </div>
                </>
            )}
        </div>
    );
}
