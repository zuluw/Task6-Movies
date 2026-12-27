import JSZip from "jszip";
import type { Movie } from "../types/movie";
import { startTrailerAudio } from "./trailerAudio";
import { startTrailerPlayback } from "./trailerRenderer";

const ExportCanvasWidth = 640;
const ExportCanvasHeight = 360;
const CaptureFramesPerSecond = 30;
const ParallelRecordLimit = 2;
const VideoExtension = "webm";

const PreferredMimeTypes = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm"
];

function selectSupportedMimeType(): string {
    for (const mimeType of PreferredMimeTypes) {
        if (MediaRecorder.isTypeSupported(mimeType)) {
            return mimeType;
        }
    }
    return "";
}

function sanitizeFileName(rawTitle: string, movieIndex: number): string {
    const cleaned = rawTitle
        .replace(/[<>:"/\\|?*]+/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .replace(/\.+$/, "");
    return cleaned || `movie-${movieIndex}`;
}

function createUniqueFileName(rawTitle: string, movieIndex: number, usedNames: Set<string>): string {
    const baseName = sanitizeFileName(rawTitle, movieIndex);
    let candidate = `${baseName}.${VideoExtension}`;
    let suffix = 2;
    while (usedNames.has(candidate.toLowerCase())) {
        candidate = `${baseName} (${suffix}).${VideoExtension}`;
        suffix++;
    }
    usedNames.add(candidate.toLowerCase());
    return candidate;
}

function createAbortError(): DOMException {
    return new DOMException("Export cancelled.", "AbortError");
}

function recordTrailerBlob(movie: Movie, mimeType: string, signal: AbortSignal): Promise<Blob> {
    return new Promise((resolve, reject) => {
        if (signal.aborted) {
            reject(createAbortError());
            return;
        }
        const canvas = document.createElement("canvas");
        canvas.width = ExportCanvasWidth;
        canvas.height = ExportCanvasHeight;
        let videoStream: MediaStream;
        try {
            videoStream = canvas.captureStream(CaptureFramesPerSecond);
        } catch {
            reject(new Error("Browser blocked canvas recording due to video CORS restrictions."));
            return;
        }
        const audioHandle = startTrailerAudio(movie.trailer, false);
        const tracks = [...videoStream.getVideoTracks()];
        if (audioHandle.stream) {
            tracks.push(...audioHandle.stream.getAudioTracks());
        }
        const combinedStream = new MediaStream(tracks);
        const recorder = mimeType ? new MediaRecorder(combinedStream, { mimeType }) : new MediaRecorder(combinedStream);
        const chunks: BlobPart[] = [];
        let playbackStop: (() => void) | null = null;
        let settled = false;
        const cleanup = () => {
            signal.removeEventListener("abort", handleAbort);
            playbackStop?.();
            audioHandle.stop();
            for (const track of combinedStream.getTracks()) {
                track.stop();
            }
        };
        const handleAbort = () => {
            if (settled) {
                return;
            }
            settled = true;
            if (recorder.state !== "inactive") {
                recorder.stop();
            }
            cleanup();
            reject(createAbortError());
        };
        signal.addEventListener("abort", handleAbort, { once: true });
        recorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                chunks.push(event.data);
            }
        };
        recorder.onerror = () => {
            if (settled) {
                return;
            }
            settled = true;
            cleanup();
            reject(new Error(`Failed to record trailer for "${movie.title}".`));
        };
        recorder.onstop = () => {
            if (settled) {
                return;
            }
            settled = true;
            cleanup();
            resolve(new Blob(chunks, { type: mimeType || "video/webm" }));
        };
        recorder.start();
        const playbackHandle = startTrailerPlayback(
            canvas,
            movie.trailer,
            () => { },
            () => {
                if (recorder.state !== "inactive") {
                    recorder.stop();
                }
            }
        );
        playbackStop = playbackHandle.stop;
    });
}

function triggerDownload(blob: Blob, fileName: string): void {
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
}

export async function exportTrailersToZip(
    movies: Movie[],
    pageNumber: number,
    onProgress: (completed: number, total: number) => void,
    signal: AbortSignal
): Promise<void> {
    if (typeof MediaRecorder === "undefined") {
        throw new Error("Video recording is not supported in this browser.");
    }
    if (movies.length === 0) {
        return;
    }
    const mimeType = selectSupportedMimeType();
    const zip = new JSZip();
    const usedNames = new Set<string>();
    const total = movies.length;
    let nextIndex = 0;
    let completed = 0;
    onProgress(0, total);
    const runWorker = async (): Promise<void> => {
        while (nextIndex < total) {
            if (signal.aborted) {
                throw createAbortError();
            }
            const currentIndex = nextIndex;
            nextIndex++;
            const movie = movies[currentIndex];
            const fileName = createUniqueFileName(movie.title, movie.index, usedNames);
            const videoBlob = await recordTrailerBlob(movie, mimeType, signal);
            zip.file(fileName, videoBlob);
            completed++;
            onProgress(completed, total);
        }
    };
    const workerCount = Math.min(ParallelRecordLimit, total);
    const workers = Array.from({ length: workerCount }, () => runWorker());
    await Promise.all(workers);
    if (signal.aborted) {
        throw createAbortError();
    }
    const zipBlob = await zip.generateAsync({ type: "blob" });
    triggerDownload(zipBlob, `movies-page-${pageNumber}.zip`);
}
